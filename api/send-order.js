export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const {
      name,
      contact,
      service,
      description,
      budget,
      deadline
    } = req.body || {};

    const clean = value =>
      typeof value === "string" ? value.trim() : "";

    const clientName = clean(name);
    const clientContact = clean(contact);
    const clientService = clean(service);
    const clientDescription = clean(description);
    const clientBudget = clean(budget) || "Не указан";
    const clientDeadline = clean(deadline) || "Не указан";

    if (!clientName || !clientContact) {
      return res.status(400).json({
        success: false,
        error: "Заполните имя и контакт"
      });
    }

    if (
      clientName.length > 80 ||
      clientContact.length > 150 ||
      clientService.length > 100 ||
      clientDescription.length > 3000 ||
      clientBudget.length > 100 ||
      clientDeadline.length > 100
    ) {
      return res.status(400).json({
        success: false,
        error: "Слишком длинные данные"
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      throw new Error("Не настроено подключение к Supabase");
    }

    let userId = null;
    const authorization = req.headers.authorization || "";

    if (authorization) {
      const match = authorization.match(/^Bearer\s+(.+)$/i);

      if (!match || !publishableKey) {
        return res.status(401).json({
          success: false,
          error: "Ошибка авторизации"
        });
      }

      const authResponse = await fetch(
        `${supabaseUrl}/auth/v1/user`,
        {
          headers: {
            apikey: publishableKey,
            Authorization: `Bearer ${match[1]}`
          }
        }
      );

      if (!authResponse.ok) {
        return res.status(401).json({
          success: false,
          error: "Сессия истекла. Войдите снова."
        });
      }

      const authUser = await authResponse.json();
      userId = authUser.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          error: "Не удалось определить пользователя"
        });
      }
    }

    const fullMessage = [
      clientDescription,
      "",
      "Услуга: " + (clientService || "Не указана"),
      "Бюджет: " + clientBudget,
      "Сроки: " + clientDeadline
    ].join("\n").trim();

    const leadResponse = await fetch(
      `${supabaseUrl}/rest/v1/leads`,
      {
        method: "POST",
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation"
        },
        body: JSON.stringify({
          "имя": clientName,
          "контакт": clientContact,
          "сообщение": fullMessage,
          "статус": "Новая заявка",
          user_id: userId
        })
      }
    );

    const leadResult = await leadResponse.json().catch(() => ({}));

    if (!leadResponse.ok || !leadResult[0]?.id) {
      console.error("SUPABASE ERROR:", leadResult);

      return res.status(500).json({
        success: false,
        error: "Не удалось сохранить заявку",
        details:
          leadResult.message ||
          leadResult.hint ||
          leadResult.details ||
          leadResult.code ||
          "Проверьте структуру таблицы leads"
      });
    }

    const orderId =
      "WC-" + String(leadResult[0].id).padStart(6, "0");

    let telegramSent = false;

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_GROUP_ID;

    if (token && chatId) {
      const escapeHTML = value =>
        String(value).replace(/[&<>"']/g, char => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        })[char]);

      const telegramText = [
        "🚀 <b>WEBCRAFT.STUDIO</b>",
        "━━━━━━━━━━━━━━━━",
        "🆕 <b>НОВАЯ ЗАЯВКА</b>",
        "",
        `🔖 Заказ: <code>${orderId}</code>`,
        `👤 Клиент: ${escapeHTML(clientName)}`,
        `📞 Контакт: ${escapeHTML(clientContact)}`,
        `💼 Услуга: ${escapeHTML(clientService || "Не указана")}`,
        `💰 Бюджет: ${escapeHTML(clientBudget)}`,
        `⏳ Сроки: ${escapeHTML(clientDeadline)}`,
        `👤 Аккаунт: ${userId ? "Авторизован" : "Гость"}`,
        "",
        "📝 <b>Описание проекта:</b>",
        escapeHTML(clientDescription || "Не указано"),
        "",
        `🕒 Дата: ${new Date().toLocaleString("ru-RU", {
          timeZone: "Europe/Moscow"
        })}`
      ].join("\n");

      try {
        const telegramResponse = await fetch(
          `https://api.telegram.org/bot${token}/sendMessage`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              chat_id: chatId,
              text: telegramText,
              parse_mode: "HTML"
            })
          }
        );

        const telegramResult = await telegramResponse.json();
        telegramSent = telegramResponse.ok && telegramResult.ok;
      } catch (error) {
        console.error("TELEGRAM ERROR:", error);
      }
    }

    return res.status(200).json({
      success: true,
      orderId,
      telegramSent,
      message: "Заявка успешно сохранена"
    });

  } catch (error) {
    console.error("ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      error: error.message || "Внутренняя ошибка сервера"
    });
  }
}
