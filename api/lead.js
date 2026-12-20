export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed"
    });
  }

  try {
    const { name, contact, service, details } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof contact !== "string" ||
      typeof service !== "string" ||
      typeof details !== "string" ||
      !name.trim() ||
      !contact.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Заполни обязательные поля"
      });
    }

    if (
      name.length > 100 ||
      contact.length > 150 ||
      service.length > 100 ||
      details.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Слишком длинная заявка"
      });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return res.status(500).json({
        success: false,
        message: "Server is not configured"
      });
    }

    const message = [
      "🚀 НОВАЯ ЗАЯВКА — WEBCRAFT",
      "",
      `👤 Имя: ${name.trim()}`,
      `📞 Контакт: ${contact.trim()}`,
      `💻 Услуга: ${service.trim() || "Не указана"}`,
      "",
      "📝 Описание:",
      details.trim() || "Не указано"
    ].join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      throw new Error("Telegram delivery failed");
    }

    return res.status(200).json({
      success: true,
      message: "Заявка отправлена!"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Не удалось отправить заявку"
    });
  }
}
