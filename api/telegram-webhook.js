export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const update = req.body;

  if (!TOKEN) {
    return res.status(500).json({ error: "Bot token missing" });
  }

  const sendMessage = async (chatId, text, keyboard = true) => {
    return fetch(
      `https://api.telegram.org/bot${TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          reply_markup: keyboard
            ? {
                keyboard: [
                  [{ text: "📥 Заказы" }, { text: "📊 Статистика" }],
                  [{ text: "👥 Команда" }, { text: "🌐 Проекты" }]
                ],
                resize_keyboard: true,
                is_persistent: true
              }
            : undefined
        })
      }
    );
  };

  if (update.message) {
    const chatId = update.message.chat.id;
    const text = (update.message.text || "").trim();

    if (text === "/start" || text === "/menu") {
      await sendMessage(
        chatId,
        "🚀 WEBCRAFT CONTROL\n\nПанель управления вашей студией.\n\nВыберите раздел:"
      );
    }

    else if (text === "📥 Заказы") {
      await sendMessage(
        chatId,
        "📥 ЗАКАЗЫ\n\nРаздел заказов открыт!\n\nПодключение хранения и просмотра заявок — следующий этап."
      );
    }

    else if (text === "📊 Статистика") {
      await sendMessage(
        chatId,
        "📊 СТАТИСТИКА\n\nПанель статистики открыта.\n\nРеальные показатели появятся после подключения базы заказов."
      );
    }

    else if (text === "👥 Команда") {
      await sendMessage(
        chatId,
        "👥 КОМАНДА WEBCRAFT.STUDIO\n\n💻 Разработка сайтов\n🤝 Работа с клиентами\n🤖 Telegram-боты\n\nМы создаём цифровые решения!"
      );
    }

    else if (text === "🌐 Проекты") {
      await sendMessage(
        chatId,
        "🌐 ПРОЕКТЫ\n\nWEBCRAFT.STUDIO\n\nНаш сайт:\nhttps://webcraft-studio-v2.vercel.app/"
      );
    }

    else {
      await sendMessage(
        chatId,
        "Используйте кнопки меню для управления студией."
      );
    }
  }

  return res.status(200).json({ ok: true });
}
