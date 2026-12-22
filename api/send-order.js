"use strict";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      success: false,
      error: "Метод не поддерживается"
    });
  }

  try {
    const {
      name,
      contact,
      service,
      budget,
      deadline,
      description
    } = req.body || {};

    if (!name || !contact) {
      return res.status(400).json({
        success: false,
        error: "Заполните имя и контакт"
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.error("Не настроены переменные Supabase");

      return res.status(500).json({
        success: false,
        error: "Сервер базы данных не настроен"
      });
    }

    const message = [
      service ? "Услуга: " + service : "",
      budget ? "Бюджет: " + budget : "",
      deadline ? "Сроки: " + deadline : "",
      description ? "Описание: " + description : ""
    ].filter(Boolean).join("\n");

    const orderData = {
      "ИМЯ": String(name).trim(),
      "КОНТАКТ": String(contact).trim(),
      "СООБЩЕНИЕ": message
    };

    const response = await fetch(
      supabaseUrl.replace(/\/+$/, "") + "/rest/v1/leads",
      {
        method: "POST",
        headers: {
          "apikey": supabaseKey,
          "Authorization": "Bearer " + supabaseKey,
          "Content-Type": "application/json",
          "Prefer": "return=representation"
        },
        body: JSON.stringify(orderData)
      }
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("Supabase error:", result);

      return res.status(500).json({
        success: false,
        error: "Не удалось сохранить заявку в базе данных"
      });
    }

    const order = Array.isArray(result) ? result[0] : null;

    // Уведомление в Telegram, если настройки указаны
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const groupId = process.env.TELEGRAM_GROUP_ID;

    if (botToken && groupId) {
      const telegramText = [
        "НОВАЯ ЗАЯВКА WEBCRAFT.STUDIO",
        "",
        "Номер: WC-" + (order?.id || "NEW"),
        "Имя: " + String(name),
        "Контакт: " + String(contact),
        "Услуга: " + String(service || "Не указана"),
        "Бюджет: " + String(budget || "Не указан"),
        "Сроки: " + String(deadline || "Не указаны"),
        "Описание: " + String(description || "Не указано")
      ].join("\n");

      try {
        const telegramResponse = await fetch(
          "https://api.telegram.org/bot" +
          botToken +
          "/sendMessage",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              chat_id: groupId,
              text: telegramText
            })
          }
        );

        if (!telegramResponse.ok) {
          console.error("Telegram notification failed");
        }
      } catch (telegramError) {
        console.error("Telegram error:", telegramError);
      }
    }

    return res.status(200).json({
      success: true,
      message: "Заявка успешно отправлена",
      orderId: order?.id || null
    });

  } catch (error) {
    console.error("Send order error:", error);

    return res.status(500).json({
      success: false,
      error: "Внутренняя ошибка сервера"
    });
  }
}
