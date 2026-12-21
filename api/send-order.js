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
      message,
      budget,
      deadline
    } = req.body || {};

    const clientName = typeof name === "string" ? name.trim() : "";
    const clientContact = typeof contact === "string" ? contact.trim() : "";
    const clientService = typeof service === "string" ? service.trim() : "";
    const clientDescription =
      typeof description === "string"
        ? description.trim()
        : typeof message === "string"
          ? message.trim()
          : "";

    const clientBudget =
      typeof budget === "string" ? budget.trim() : "Не указан";

    const clientDeadline =
      typeof deadline === "string" ? deadline.trim() : "Не указаны";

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

    // SUPABASE
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error("Missing Supabase server configuration");

      return res.status(500).json({
        success: false,
        error: "Не настроено подключение к базе данных"
      });
    }

    // Проверка авторизации
    let userId = null;

    const authorization = req.headers.authorization || "";

    if (authorization) {
      const match = authorization.match(/^Bearer\s+(.+)$/i);

      if (!match || !publishableKey) {
        return res.status(401).json({
          success: false,
          error: "Не удалось проверить авторизацию"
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

    // СОХРАНЕНИЕ ЗАЯВКИ
    // ВАЖНО: используем русское название колонки "статус"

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
          "сообщение": clientDescription,
          "статус": "Новая заявка",
          user_id: userId,
          service: clientService,
          budget: clientBudget,
          deadline: clientDeadline
        })
      }
    );

    const leadText = await leadResponse.text();

    let leadResult;

    try {
      leadResult = JSON.parse(leadText);
    } catch {
      leadResult = leadText;
    }

    if (!leadResponse.ok || !Array.isArray(leadResult) || !leadResult[0]?.id) {
      console.error("SUPABASE INSERT ERROR:", {
        status: leadResponse.status,
        response: leadResult
      });

      return res.status(500).json({
        success: false,
        error: "Не удалось сохранить заявку",
        details:
          typeof leadResult === "object"
            ? leadResult.message || leadResult.hint || leadResult.details
            : undefined
      });
    }

    const orderId =
      "WC-" + String(leadResult[0].id).padStart(6, "0");

    // TELEGRAM
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_GROUP_ID;

    let telegramSent = false;

    if (token && chatId) {
      const escapeHTML = (value) =>
        String(value).replace(/[&<>"']/g, char => ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        })[char]);

      const date = new Date().toLocaleString("ru-RU", {
        timeZone: "Europe/Moscow"
      });

      const telegramText = [
        "🚀 <b>WEBCRAFT.STUDIO</b>",
        "━━━━━━━━━━━━━━━━",
        "🆕 <b>НОВАЯ ЗАЯВКА</b>",
        "",
        `🔖 Заказ: <code>${orderId}</code>`,
        `👤 Клиент: ${escapeHTML(clientName)}`,
        `📞 Контакт: ${escapeHTML(clientContact)}`,
        `💼 Услуга: ${escapeHTML(clientService || "Не указана")}`,
        `👤 Аккаунт: ${userId ? "Авторизован" : "Гость"}`,
        "",
        "📝 <b>Описание проекта:</b>",
        escapeHTML(clientDescription || "Не указано"),
        "",
        `💰 Бюджет: ${escapeHTML(clientBudget)}`,
        `⏳ Сроки: ${escapeHTML(clientDeadline)}`,
        "",
        `🕒 Дата: ${date}`,
        "━━━━━━━━━━━━━━━━",
        "⚡ <b>DIGITAL EXPERIENCE</b>"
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

        if (!telegramSent) {
          console.error("TELEGRAM ERROR:", telegramResult);
        }
      } catch (error) {
        console.error("TELEGRAM REQUEST ERROR:", error);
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
      error: "Внутренняя ошибка сервера"
    });
  }
}
