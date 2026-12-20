export async function POST(request) {
  try {
    const data = await request.json();

    const message = `
🆕 НОВАЯ ЗАЯВКА — WEBCRAFT.STUDIO

👤 Имя: ${data.name}
📞 Контакт: ${data.contact}
💼 Услуга: ${data.service}
📝 Описание: ${data.description || "Не указано"}
`;

    const response = await fetch(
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

    if (!response.ok) {
      return Response.json({ error: "Ошибка Telegram" }, { status: 500 });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: "Ошибка сервера" }, { status: 500 });
  }
}
