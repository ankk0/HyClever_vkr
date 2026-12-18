
const loginForm = document.getElementById("login-form");
const regForm = document.getElementById("reg-form");
const msg = document.getElementById("message");

if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (email === "" || password === "") {
      msg.className = "error";
      msg.textContent = "Заполните все поля";
      return;
    }

    // заглушка
    if (email === "test@test.ru" && password === "123456") {
      setUser({ email: email, fio: "Тестовый Пользователь" });
      location.href = "catalog.html";
    } else {
      msg.className = "error";
      msg.textContent = "Неверная почта или пароль";
    }
  });
}

if (regForm) {
  regForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const user = {
      fio: document.getElementById("fio").value.trim(),
      position: document.getElementById("position").value.trim(),
      company: document.getElementById("company").value.trim(),
      serial: document.getElementById("serial").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      email: document.getElementById("email").value.trim()
    };
    const password = document.getElementById("password").value;

    for (const key in user) {
      if (user[key] === "") {
        msg.className = "error";
        msg.textContent = "Заполните все поля";
        return;
      }
    }
    if (password.length < 6) {
      msg.className = "error";
      msg.textContent = "Пароль должен быть не короче 6 символов";
      return;
    }

    // заглушка, проверка серийного номера
    setUser(user);
    msg.className = "ok";
    msg.textContent = "Вы успешно авторизованы";
    setTimeout(function () {
      location.href = "catalog.html";
    }, 800);
  });
}
