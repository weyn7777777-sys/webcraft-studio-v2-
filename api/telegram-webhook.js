
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const TOKEN = process.env.TELEGRAM_BOT_TOKEN;

  if (!TOKEN) {
    return res.status(500).json({ error: "Bot token missing" });
  }

  const update = req.body;

  const sendMessage = async (chatId, message) => {
    try {
      const response = await fetch(
        `https://api.telegram.org/bot${TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            chat_id: chatId,
            text: message,
            reply_markup: {
              keyboard: [
                [{ text: "📥 Заказы" }, { text: "📊 Статистика" }],
                [{ text: "👥 Команда" }, { text: "🌐 Проекты" }]
              ],
              resize_keyboard: true,
              is_persistent: true
            }
          }),
          signal: AbortSignal.timeout(10000)
        }
      );

      if (!response.ok) {
        console.error("Telegram API error:", response.status);
      }

      return response.ok;
    } catch (error) {
      console.error("Telegram connection error:", error);
      return false;
    }
  };

  try {
    if (update.message) {
      const chatId = update.message.chat.id;
      const text = (update.message.text || "").trim();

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
          "🌐 ПРОЕКТЫ WEBCRAFT.STUDIO\n\n" +
          "━━━━━━━━━━━━━━\n\n" +
          "💻 WEBCRAFT.STUDIO\n" +
          "Основной сайт студии:\n" +
          "https://webcraft-studio-v2.vercel.app/\n\n" +
          "━━━━━━━━━━━━━━\n\n" +
          "🚘 VÉRANO MOTORS\n" +
          "Концепт премиального автосалона:\n" +
          "https://beamish-sprite-511dd2.netlify.app/\n\n" +
          "━━━━━━━━━━━━━━\n\n" +
          "✨ Больше проектов скоро!"
        );
      }
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return res.status(200).json({ ok: true });
  }
}
