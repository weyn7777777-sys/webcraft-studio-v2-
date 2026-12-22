"use strict";

/* =========================
   ЗАЩИТА ОТ ЗАВИСАНИЯ
========================= */

// Сразу показываем весь контент сайта
document.documentElement.classList.remove("js-ready");

document.querySelectorAll(".reveal").forEach(element => {
  element.classList.add("visible");
});

/* =========================
   МОБИЛЬНОЕ МЕНЮ
========================= */

const menuBtn = document.getElementById("menu-btn");
const nav = document.getElementById("nav");

menuBtn?.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  menuBtn.textContent = opened ? "Закрыть" : "Меню";
  menuBtn.setAttribute("aria-expanded", String(opened));
});

nav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn?.setAttribute("aria-expanded", "false");
    if (menuBtn) menuBtn.textContent = "Меню";
  });
});

/* =========================
   АНИМАЦИИ
========================= */

try {
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll(".reveal").forEach(element => {
      observer.observe(element);
    });
  }
} catch (error) {
  console.error("Ошибка анимации:", error);
}

/* =========================
   ПОРТФОЛИО
========================= */

document.querySelectorAll(".case-toggle").forEach(button => {
  button.addEventListener("click", () => {
    const details = button.nextElementSibling;
    if (!details) return;

    const opened = details.classList.toggle("open");
    button.textContent = opened ? "Скрыть" : "Подробнее";
  });
});

/* =========================
   КАЛЬКУЛЯТОР
========================= */

const calcPrice = document.getElementById("calc-price");
const calcReset = document.getElementById("calc-reset");
const calcOrder = document.getElementById("calc-order");

function calculatePrice() {
  let total = 0;
  const selected = [];

  document.querySelectorAll(
    '#calculator input[type="radio"]:checked, #calculator input[type="checkbox"]:checked'
  ).forEach(input => {
    total += Number(input.value) || 0;
    if (input.dataset.label) selected.push(input.dataset.label);
  });

  if (calcPrice) {
    calcPrice.textContent = total.toLocaleString("ru-RU") + " ₽";
  }

  return { total, selected };
}

document.querySelectorAll(
  '#calculator input[type="radio"], #calculator input[type="checkbox"]'
).forEach(input => {
  input.addEventListener("change", calculatePrice);
});

calcReset?.addEventListener("click", () => {
  document.querySelectorAll(
    '#calculator input[type="radio"], #calculator input[type="checkbox"]'
  ).forEach(input => {
    input.checked =
      input.type === "radio" &&
      input.name === "site" &&
      input.value === "3000";
  });

  calculatePrice();
});

calcOrder?.addEventListener("click", () => {
  const result = calculatePrice();
  const service = document.getElementById("client-service");

  if (service) {
    service.value =
      "Заказ с калькулятора: " +
      result.selected.join(", ") +
      ". Стоимость: " +
      result.total.toLocaleString("ru-RU") +
      " ₽";
  }

  document.getElementById("contact")?.scrollIntoView({
    behavior: "smooth"
  });
});

calculatePrice();

/* =========================
   ОТПРАВКА ЗАЯВКИ
========================= */

const orderForm = document.getElementById("order-form");
const formMessage = document.getElementById("form-message");
const submitBtn = document.getElementById("submit-btn");

orderForm?.addEventListener("submit", async event => {
  event.preventDefault();

  if (!orderForm.reportValidity()) return;

  const formData = new FormData(orderForm);

  const data = {
    name: String(formData.get("name") || "").trim(),
    contact: String(formData.get("contact") || "").trim(),
    service: String(formData.get("service") || "").trim(),
    budget: String(formData.get("budget") || "").trim(),
    deadline: String(formData.get("deadline") || "").trim(),
    description: String(formData.get("description") || "").trim()
  };

  if (!data.name || !data.contact) {
    formMessage.textContent = "Заполните имя и контакт.";
    formMessage.className = "form-message error";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Отправляем...";
  formMessage.textContent = "";

  try {
    const response = await fetch("/api/send-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.success !== true) {
      throw new Error(result.error || "Не удалось отправить заявку");
    }

    formMessage.textContent = "✓ Заявка успешно отправлена!";
    formMessage.className = "form-message";
    orderForm.reset();

  } catch (error) {
    console.error("Ошибка отправки:", error);

    formMessage.textContent =
      "Ошибка: " + (error.message || "Попробуйте ещё раз.");

    formMessage.className = "form-message error";

  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Отправить заявку ↗";
  }
});

/* =========================
   НАВИГАЦИЯ
========================= */

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const selector = link.getAttribute("href");
    if (!selector || selector === "#") return;

    const target = document.querySelector(selector);

    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});

console.log("WEBCRAFT.STUDIO: сайт загружен.");
