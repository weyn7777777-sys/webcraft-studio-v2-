
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, contact, service, description } = req.body;

    if (!name || !contact || !service) {
      return res.status(400).json({ error: "Заполните обязательные поля" });
    }

    const message = `
🆕 НОВАЯ ЗАЯВКА — WEBCRAFT.STUDIO

👤 Имя: ${name}
📞 Контакт: ${contact}
💼 Услуга: ${service}
📝 Описание: ${description || "Не указано"}
`;

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: message
        })
      }
    );

    if (!telegramResponse.ok) {
      return res.status(500).json({ error: "Ошибка отправки в Telegram" });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: "Ошибка сервера" });
  }
}
