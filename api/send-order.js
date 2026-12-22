export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !key) {
      return res.status(500).json({
        success: false,
        error: "Не настроены переменные Supabase в Vercel"
      });
    }

    const {
      name,
      contact,
      service = "",
      budget = "",
      description = ""
    } = req.body || {};

    if (
      typeof name !== "string" ||
      typeof contact !== "string" ||
      !name.trim() ||
      !contact.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Укажите имя и контакт"
      });
    }

    const message = [
      "Услуга: " + String(service).slice(0, 100),
      "Бюджет: " + String(budget).slice(0, 100),
      "Описание: " + String(description).slice(0, 3000)
    ].join("\n");

    const databaseResponse = await fetch(
      `${url.replace(/\/$/, "")}/rest/v1/leads`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": key,
          "Authorization": `Bearer ${key}`,
          "Prefer": "return=representation"
        },
        body: JSON.stringify({
          "Имя": name.trim().slice(0, 80),
          "Контакт": contact.trim().slice(0, 150),
          "Сообщение": message,
          "Статус": "Новая заявка"
        })
      }
    );

    const responseText = await databaseResponse.text();

    if (!databaseResponse.ok) {
      console.error("Supabase error:", responseText);

      return res.status(500).json({
        success: false,
        error: "Ошибка сохранения заявки: " + responseText
      });
    }

    return res.status(200).json({
      success: true,
      message: "Заявка сохранена"
    });

  } catch (error) {
    console.error("API error:", error);

    return res.status(500).json({
      success: false,
      error: "Внутренняя ошибка сервера"
    });
  }
}
