"use strict";

/* =========================
   МЕНЮ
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
    if (menuBtn) {
      menuBtn.textContent = "Меню";
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });
});

/* =========================
   АНИМАЦИИ
========================= */

document.documentElement.classList.add("js-ready");

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll(".reveal").forEach(element => {
  revealObserver.observe(element);
});

/* =========================
   КЕЙСЫ
========================= */

document.querySelectorAll(".case-toggle").forEach(button => {
  button.addEventListener("click", () => {
    const details = button.nextElementSibling;
    const opened = details.classList.toggle("open");
    button.textContent = opened ? "Скрыть" : "Подробнее";
  });
});

/* =========================
   КАЛЬКУЛЯТОР
========================= */

const calcPrice = document.getElementById("calc-price");

function calculatePrice() {
  let total = 0;

  document.querySelectorAll(
    '#calculator input[type="radio"]:checked, #calculator input[type="checkbox"]:checked'
  ).forEach(input => {
    total += Number(input.value) || 0;
  });

  if (calcPrice) {
    calcPrice.textContent = total.toLocaleString("ru-RU") + " ₽";
  }

  return total;
}

document.querySelectorAll("#calculator input").forEach(input => {
  input.addEventListener("change", calculatePrice);
});

document.getElementById("calc-reset")?.addEventListener("click", () => {
  document.querySelector('input[name="site"]').checked = true;
  document.querySelector('input[name="design"]').checked = true;
  document.querySelector('input[name="animation"]').checked = true;

  document.querySelectorAll('input[name="extra"]').forEach(input => {
    input.checked = false;
  });

  calculatePrice();
});

document.getElementById("calc-order")?.addEventListener("click", () => {
  const total = calculatePrice();

  const site = document.querySelector('input[name="site"]:checked');
  const design = document.querySelector('input[name="design"]:checked');
  const animation = document.querySelector('input[name="animation"]:checked');

  const extras = [...document.querySelectorAll('input[name="extra"]:checked')]
    .map(input => input.dataset.label);

  document.getElementById("client-service").value = site.dataset.label;

  document.getElementById("client-description").value =
    "Заявка через калькулятор\n" +
    "Тип сайта: " + site.dataset.label + "\n" +
    "Дизайн: " + design.dataset.label + "\n" +
    "Анимации: " + animation.dataset.label + "\n" +
    "Дополнительно: " + (extras.join(", ") || "Не выбрано") + "\n" +
    "Примерная стоимость: " + total.toLocaleString("ru-RU") + " ₽";

  document.getElementById("contact").scrollIntoView({
    behavior: "smooth"
  });
});

calculatePrice();

/* =========================
   SUPABASE
========================= */

const supabase = window.supabaseClient;

const overlay = document.getElementById("client-auth");
const authForm = document.getElementById("auth-form");
const authName = document.getElementById("auth-name");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authTitle = document.getElementById("auth-title");
const authSubmit = document.getElementById("auth-submit");
const authMessage = document.getElementById("auth-message");
const authSwitch = document.getElementById("auth-switch");

let authMode = "login";

function openAuth() {
  overlay.classList.add("active");
}

function closeAuth() {
  overlay.classList.remove("active");
}

function setAuthMode(mode) {
  authMode = mode;
  const register = mode === "register";

  authTitle.textContent = register
    ? "Создание аккаунта"
    : "Вход в аккаунт";

  authName.style.display = register ? "block" : "none";
  authName.required = register;

  authSubmit.textContent = register
    ? "Зарегистрироваться"
    : "Войти";

  authSwitch.textContent = register
    ? "Уже есть аккаунт? Войти"
    : "Нет аккаунта? Зарегистрироваться";

  authMessage.textContent = "";
}

authSwitch?.addEventListener("click", () => {
  setAuthMode(authMode === "login" ? "register" : "login");
});

document.getElementById("auth-close")?.addEventListener("click", closeAuth);

overlay?.addEventListener("click", event => {
  if (event.target === overlay) closeAuth();
});

/* =========================
   ЛИЧНЫЙ КАБИНЕТ
========================= */

const accountNav = document.getElementById("account-nav");
const clientArea = document.getElementById("client-area");
const orderList = document.getElementById("order-list");
const ordersMessage = document.getElementById("orders-message");

async function loadOrders() {
  if (!supabase) return;

  ordersMessage.textContent = "Загружаем заявки...";
  orderList.replaceChildren();

  try {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
      ordersMessage.textContent = "Войдите в аккаунт.";
      return;
    }

    const { data, error } = await supabase
      .from("leads")
      .select('id, "имя", "контакт", "сообщение", "статус", created_at, user_id')
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    if (!data || !data.length) {
      ordersMessage.textContent = "Пока заявок нет.";
      return;
    }

    ordersMessage.textContent = "Ваших заявок: " + data.length;

    data.forEach(item => {
      const card = document.createElement("article");
      card.className = "order-item";

      const heading = document.createElement("h3");
      heading.textContent =
        "Заявка WC-" + String(item.id).padStart(6, "0");

      const status = document.createElement("span");
      status.className = "order-status";
      status.textContent = item["статус"] || "Новая заявка";

      const details = document.createElement("p");
      details.textContent = [
        "Имя: " + (item["имя"] || "Не указано"),
        "Контакт: " + (item["контакт"] || "Не указан"),
        item["сообщение"] || "Описание отсутствует",
        item.created_at
          ? new Date(item.created_at).toLocaleString("ru-RU")
          : ""
      ].filter(Boolean).join("\n");

      card.append(heading, status, details);
      orderList.appendChild(card);
    });

  } catch (error) {
    console.error("LOAD ORDERS ERROR:", error);
    ordersMessage.textContent = "Ошибка загрузки: " + error.message;
  }
}

function showSignedIn(session) {
  accountNav.textContent = "Мой кабинет";
  clientArea.style.display = "block";

  document.getElementById("client-greeting").textContent =
    "Здравствуйте" +
    (session.user.user_metadata?.full_name
      ? ", " + session.user.user_metadata.full_name
      : "") + "!";

  document.getElementById("client-email").textContent =
    session.user.email || "";

  loadOrders();
}

function showSignedOut() {
  accountNav.textContent = "Войти";
  clientArea.style.display = "none";
  orderList.replaceChildren();
}

if (supabase) {
  accountNav.addEventListener("click", async event => {
    event.preventDefault();

    const { data: { session } } = await supabase.auth.getSession();

    if (session) {
      clientArea.style.display = "block";
      clientArea.scrollIntoView({ behavior: "smooth" });
      loadOrders();
    } else {
      setAuthMode("login");
      openAuth();
    }
  });

  authForm.addEventListener("submit", async event => {
    event.preventDefault();

    authSubmit.disabled = true;
    authMessage.textContent = "Подождите...";

    try {
      let result;

      if (authMode === "register") {
        result = await supabase.auth.signUp({
          email: authEmail.value.trim(),
          password: authPassword.value,
          options: {
            data: {
              full_name: authName.value.trim()
            }
          }
        });
      } else {
        result = await supabase.auth.signInWithPassword({
          email: authEmail.value.trim(),
          password: authPassword.value
        });
      }

      if (result.error) throw result.error;

      if (authMode === "register" && !result.data.session) {
        authMessage.textContent =
          "Аккаунт создан. Подтвердите почту.";
        return;
      }

      closeAuth();
      authForm.reset();
      setAuthMode("login");

      if (result.data.session) {
        showSignedIn(result.data.session);
        clientArea.scrollIntoView({ behavior: "smooth" });
      }

    } catch (error) {
      authMessage.textContent = error.message;
    } finally {
      authSubmit.disabled = false;
    }
  });

  document.getElementById("logout-btn").addEventListener("click", async () => {
    await supabase.auth.signOut();
    showSignedOut();
  });

  document.getElementById("refresh-orders").addEventListener("click", loadOrders);

  supabase.auth.onAuthStateChange((_event, session) => {
    if (session) showSignedIn(session);
    else showSignedOut();
  });

  supabase.auth.getSession().then(({ data }) => {
    if (data.session) showSignedIn(data.session);
    else showSignedOut();
  });

} else {
  console.error("Supabase не подключён. Проверь supabase-config.js");

  accountNav.addEventListener("click", event => {
    event.preventDefault();
    alert("Не удалось подключиться к Supabase.");
  });
}

/* =========================
   ОТПРАВКА ЗАЯВКИ
========================= */

const orderForm = document.getElementById("order-form");
const formMessage = document.getElementById("form-message");
const submitBtn = document.getElementById("submit-btn");

orderForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (submitBtn.disabled) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Отправляем...";
  formMessage.textContent = "";
  formMessage.classList.remove("error");

  const data = Object.fromEntries(
    new FormData(orderForm).entries()
  );

  try {
    const headers = {
      "Content-Type": "application/json"
    };

    if (supabase) {
      const { data: { session } } =
        await supabase.auth.getSession();

      if (session?.access_token) {
        headers.Authorization =
          "Bearer " + session.access_token;
      }
    }

    const response = await fetch("/api/send-order", {
      method: "POST",
      headers,
      body: JSON.stringify(data)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.details
          ? result.error + ": " + result.details
          : result.error || "Не удалось отправить заявку"
      );
    }

    formMessage.textContent =
      "Заявка " + result.orderId + " успешно отправлена!";

    /* Поля НЕ очищаем — пользователь видит свои данные */

    if (supabase) {
      const { data: { session } } =
        await supabase.auth.getSession();

      if (session) loadOrders();
    }

  } catch (error) {
    console.error("ORDER ERROR:", error);
    formMessage.classList.add("error");
    formMessage.textContent = error.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Отправить заявку ↗";
  }
});
