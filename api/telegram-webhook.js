export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const update = req.body;

  if (update.message) {
    const chatId = update.message.chat.id;
    const text = update.message.text || "";

    if (text === "/start") {
      await fetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            text: "🚀 WEBCRAFT CONTROL\n\nПанель управления вашей студией.\n\nВыберите раздел:",
            reply_markup: {
              keyboard: [
                [{ text: "📥 Заказы" }, { text: "📊 Статистика" }],
                [{ text: "👥 Команда" }, { text: "🌐 Проекты" }]
              ],
              resize_keyboard: true
            }
          })
        }
      );
    }
  }

  return res.status(200).json({ ok: true });
}
