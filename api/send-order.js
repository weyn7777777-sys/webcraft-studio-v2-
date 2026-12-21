export default async function handler(req, res) {
  // Разрешаем только POST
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

    // Проверка обязательных полей
    if (
      typeof name !== "string" ||
      typeof contact !== "string"
    ) {
      return res.status(400).json({
        success: false,
        error: "Заполните имя и контакт"
      });
    }

    const clientName = name.trim();
    const clientContact = contact.trim();

    const clientService =
      typeof service === "string" ? service.trim() : "";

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

    // Ограничение длины данных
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

    // Настройки Telegram
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_GROUP_ID;

    if (!token || !chatId) {
      console.error("Telegram configuration missing");

      return res.status(500).json({
        success: false,
        error: "Сервис временно недоступен"
      });
    }

    // Экранирование HTML
    const escapeHTML = (value) =>
      value.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]);

    // Номер заказа
    const orderId =
      "WC-" + Date.now().toString().slice(-8);

    const date = new Date().toLocaleString("ru-RU", {
      timeZone: "Europe/Moscow"
    });

    // Формирование заявки
    const text = [
      "🚀 <b>WEBCRAFT.STUDIO</b>",
      "━━━━━━━━━━━━━━━━",
      "🆕 <b>НОВАЯ ЗАЯВКА</b>",
      "",
      `🔖 Заказ: <code>${orderId}</code>`,
      `👤 Клиент: ${escapeHTML(clientName)}`,
      `📞 Контакт: ${escapeHTML(clientContact)}`,
      `💼 Услуга: ${escapeHTML(clientService || "Не указана")}`,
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

    // Отправка сообщения в Telegram
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: "HTML"
        })
      }
    );

    const telegramResult = await telegramResponse.json();

    if (!telegramResponse.ok || !telegramResult.ok) {
      console.error(
        "Telegram error:",
        telegramResult.description
      );

      return res.status(502).json({
        success: false,
        error: "Не удалось отправить заявку"
      });
    }

    // Успешная отправка
    return res.status(200).json({
      success: true,
      orderId,
      message: "Заявка успешно отправлена"
    });

  } catch (error) {
    console.error("ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      error: "Внутренняя ошибка сервера"
    });
  }
}
