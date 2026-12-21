export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, contact, service, description } = req.body || {};

    if (!name || !contact || !service) {
      return res.status(400).json({
        error: "Заполните обязательные поля"
      });
    }

    const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const GROUP_ID = process.env.TELEGRAM_GROUP_ID;

    if (!TOKEN || !GROUP_ID) {
      return res.status(500).json({
        error: "Не настроены переменные Telegram"
      });
    }

    const message = [
      "🆕 НОВАЯ ЗАЯВКА — WEBCRAFT.STUDIO",
      "",
      `👤 Имя: ${name}`,
      `📞 Контакт: ${contact}`,
      `💼 Услуга: ${service}`,
      `📝 Описание: ${description || "Не указано"}`
    ].join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: GROUP_ID,
          text: message
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      return res.status(500).json({
        error: "Telegram не принял сообщение"
      });
    }

    return res.status(200).json({ success: true });

  } catch (error) {
    return res.status(500).json({
      error: "Ошибка сервера"
    });
  }
}
