// Общие функции для всех страниц

function getUser() {
  const s = localStorage.getItem("user");
  return s ? JSON.parse(s) : null;
}

function setUser(user) {
  localStorage.setItem("user", JSON.stringify(user));
}

function logout() {
  localStorage.removeItem("user");
  location.href = "index.html";
}

// если не авторизован, на вход
function requireAuth() {
  if (!getUser()) {
    location.href = "index.html";
  }
}

// заявка хранится в localStorage (чтобы не терялась при переходах)
function getRequest() {
  const s = localStorage.getItem("request");
  return s ? JSON.parse(s) : [];
}

function saveRequest(items) {
  localStorage.setItem("request", JSON.stringify(items));
}

function addToRequest(part, nodeName) {
  const items = getRequest();
  for (let i = 0; i < items.length; i++) {
    if (items[i].id === part.id) {
      return false; // уже есть
    }
  }
  items.push({
    id: part.id,
    article: part.article,
    name: part.name,
    node: nodeName
  });
  saveRequest(items);
  return true;
}

function showHeader() {
  const user = getUser();
  const count = getRequest().length;
  const h = document.getElementById("header");
  if (!h) return;
  h.innerHTML =
    '<span class="logo">HyClever Pro-4 — запчасти</span>' +
    "<nav>" +
    '<a href="catalog.html">Схема</a>' +
    '<a href="request.html">Заявка (' + count + ")</a>" +
    '<a href="#" id="logout">Выйти' + (user ? " (" + user.email + ")" : "") + "</a>" +
    "</nav>";
  document.getElementById("logout").onclick = function (e) {
    e.preventDefault();
    logout();
  };
}

function showFooter() {
  const f = document.getElementById("footer");
  if (!f) return;
  f.innerHTML =
    '<div class="footer-inner">' +
      '<div class="footer-col">' +
        '<p>129226, г. Москва, ул. Сельскохозяйственная, 12</p>' +
        '<p><a href="tel:+74956567998">+7 (495) 656 79 98</a></p>' +
        '<p><a href="mailto:mail@hyclever.ru">mail@hyclever.ru</a></p>' +
      '</div>' +
      '<div class="footer-col">' +
        '<p>CAREERS</p>' +
        '<p>PARTNERS</p>' +
        '<p><a href="https://hyclever.ru/privacy">Политика конфиденциальности</a></p>' +
      '</div>' +
      '<div class="footer-col">' +
        '<img src="img/HyClever_grey.png" alt="HyClever" height="24">' +
        '<a href="https://intelhim.ru"><img src="img/Logo_sktbe_grey.png" alt="СКТБЭ" height="24"></a>' +
        '<p>© АО «СКТБЭ» 2026</p>' +
      '</div>' +
    '</div>';
}
document.addEventListener("DOMContentLoaded", showFooter);
// showFooter();