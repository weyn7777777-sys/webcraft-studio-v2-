
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, contact, message } = req.body;

    if (!name || !contact) {
      return res.status(400).json({
        error: "Заполните имя и контакт"
      });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_GROUP_ID;

    const orderId =
      "WC-" +
      new Date().toISOString().slice(0, 10).replace(/-/g, "") +
      "-" +
      Math.random().toString(36).slice(2, 7).toUpperCase();

    const date = new Date().toLocaleString("ru-RU", {
      timeZone: "Europe/Moscow"
    });

    const text = `
🚀 WEBCRAFT.STUDIO
━━━━━━━━━━━━━━━━

🆕 НОВАЯ ЗАЯВКА

🔖 Номер: ${orderId}

👤 Клиент: ${name}
📞 Контакт: ${contact}

📝 Описание:
${message || "Не указано"}

🕒 Дата: ${date}

━━━━━━━━━━━━━━━━
⚡ DIGITAL EXPERIENCE
`;

    const response = await fetch(
      \`https://api.telegram.org/bot${token}/sendMessage\`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text
        })
      }
    );

    const result = await response.json();

    if (!result.ok) {
      throw new Error("Telegram error");
    }

    return res.status(200).json({
      success: true,
      orderId
    });

  } catch (error) {
    return res.status(500).json({
      error: "Ошибка отправки заявки"
    });
  }
}
