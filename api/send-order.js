export default async function handler(req, res) {
  // Только POST-запросы
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const { name, contact, message } = req.body || {};

    // Проверка данных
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
    const clientMessage =
      typeof message === "string" ? message.trim() : "";

    if (!clientName || !clientContact) {
      return res.status(400).json({
        success: false,
        error: "Заполните имя и контакт"
      });
    }

    if (
      clientName.length > 80 ||
      clientContact.length > 120 ||
      clientMessage.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        error: "Слишком длинные данные"
      });
    }

    // Переменные окружения Vercel
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_GROUP_ID;

    if (!token || !chatId) {
      console.error("Telegram configuration missing");

      return res.status(500).json({
        success: false,
        error: "Сервис временно недоступен"
      });
    }

    // Номер заказа
    const orderId =
      "WC-" + Date.now().toString().slice(-8);

    const date = new Date().toLocaleString("ru-RU", {
      timeZone: "Europe/Moscow"
    });

    // Защита HTML-разметки Telegram
    const escapeHTML = (value) =>
      value.replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[char]);

    const text = [
      "🚀 <b>WEBCRAFT.STUDIO</b>",
      "━━━━━━━━━━━━━━━━",
      "🆕 <b>НОВАЯ ЗАЯВКА</b>",
      "",
      `🔖 Заказ: <code>${orderId}</code>`,
      `👤 Клиент: ${escapeHTML(clientName)}`,
      `📞 Контакт: ${escapeHTML(clientContact)}`,
      "",
      "📝 <b>Описание:</b>",
      escapeHTML(clientMessage || "Не указано"),
      "",
      `🕒 Дата: ${date}`,
      "━━━━━━━━━━━━━━━━",
      "⚡ <b>DIGITAL EXPERIENCE</b>"
    ].join("\n");

    // Отправка в Telegram
    const response = await fetch(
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

    const result = await response.json();

    if (!response.ok || !result.ok) {
      console.error("Telegram API error:", result.description);

      return res.status(502).json({
        success: false,
        error: "Не удалось отправить заявку"
      });
    }

    // Успешный ответ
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
