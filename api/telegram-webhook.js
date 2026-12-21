export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const update = req.body;

  if (!TOKEN) {
    return res.status(500).json({
      error: "Bot token missing"
    });
  }

  const sendMessage = async (chatId, text) => {
    return fetch(
      `https://api.telegram.org/bot${TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          reply_markup: {
            keyboard: [
              [{ text: "📥 Заказы" }, { text: "📊 Статистика" }],
              [{ text: "👥 Команда" }, { text: "🌐 Проекты" }]
            ],
            resize_keyboard: true,
            is_persistent: true
          }
        })
      }
    );
  };

  if (update.message) {
    const chatId = update.message.chat.id;
    const text = (update.message.text || "").trim();

    // Игнорируем обычные сообщения
    if (
      text === "/start" ||
      text === "/menu" ||
      text === "📥 Заказы" ||
      text === "📊 Статистика" ||
      text === "👥 Команда" ||
      text === "🌐 Проекты"
    ) {
      if (text === "/start" || text === "/menu") {
        await sendMessage(
          chatId,
          "🚀 WEBCRAFT CONTROL\n\nПанель управления студией.\n\nВыберите раздел:"
        );
      }

      else if (text === "📥 Заказы") {
        await sendMessage(
          chatId,
          "📥 ЗАКАЗЫ\n\nРаздел заказов открыт!"
        );
      }

      else if (text === "📊 Статистика") {
        await sendMessage(
          chatId,
          "📊 СТАТИСТИКА\n\nСкоро здесь появятся реальные показатели."
        );
      }

      else if (text === "👥 Команда") {
        await sendMessage(
          chatId,
          "👥 КОМАНДА WEBCRAFT.STUDIO\n\n💻 Разработка сайтов\n🤝 Работа с клиентами\n🤖 Telegram-боты"
        );
      }

      else if (text === "🌐 Проекты") {
        await sendMessage(
          chatId,
          "🌐 ПРОЕКТЫ\n\nhttps://webcraft-studio-v2.vercel.app/"
        );
      }
    }
  }

  return res.status(200).json({ ok: true });
}
