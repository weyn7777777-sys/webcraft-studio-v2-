
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const { name, contact, message } = req.body || {};

    if (!name || !contact) {
      return res.status(400).json({
        success: false,
        error: "Заполните имя и контакт"
      });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_GROUP_ID;

    if (!token || !chatId) {
      throw new Error("Telegram environment variables missing");
    }

    const orderId =
      "WC-" +
      Date.now().toString().slice(-8);

    const date = new Date().toLocaleString("ru-RU", {
      timeZone: "Europe/Moscow"
    });

    const text = [
      "🚀 WEBCRAFT.STUDIO",
      "━━━━━━━━━━━━━━━━",
      "🆕 НОВАЯ ЗАЯВКА",
      "",
      `🔖 Заказ: ${orderId}`,
      `👤 Клиент: ${name}`,
      `📞 Контакт: ${contact}`,
      "",
      "📝 Описание:",
      message || "Не указано",
      "",
      `🕒 Дата: ${date}`,
      "━━━━━━━━━━━━━━━━",
      "⚡ DIGITAL EXPERIENCE"
    ].join("\n");

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: text
        })
      }
    );

    const telegramResult = await telegramResponse.json();

    if (!telegramResponse.ok || !telegramResult.ok) {
      throw new Error(
        telegramResult.description || "Telegram send failed"
      );
    }

    return res.status(200).json({
      success: true,
      orderId: orderId
    });

  } catch (error) {
    console.error("ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      error: "Не удалось отправить заявку"
    });
  }
}
