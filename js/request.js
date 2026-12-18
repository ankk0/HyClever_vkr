// Заявка

requireAuth();
showHeader();

const user = getUser();
const tbody = document.getElementById("items");
const msg = document.getElementById("message");

// данные заявителя берем из профиля
document.getElementById("u-fio").textContent = user.fio || "—";
document.getElementById("u-company").textContent = user.company || "—";
document.getElementById("u-phone").textContent = user.phone || "—";
document.getElementById("u-email").textContent = user.email || "—";

function drawTable() {
  const items = getRequest();
  tbody.innerHTML = "";

  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">Заявка пуста</td></tr>';
    return;
  }

  for (let i = 0; i < items.length; i++) {
    const tr = document.createElement("tr");
    tr.innerHTML =
      "<td>" + items[i].article + "</td>" +
      "<td>" + items[i].name + "</td>" +
      "<td>" + items[i].node + "</td>" +
      '<td><button class="btn-gray" data-i="' + i + '">Удалить</button></td>';
    tbody.appendChild(tr);
  }

  const buttons = tbody.querySelectorAll("button");
  for (let j = 0; j < buttons.length; j++) {
    buttons[j].onclick = function () {
      const all = getRequest();
      all.splice(Number(this.dataset.i), 1);
      saveRequest(all);
      drawTable();
      showHeader();
    };
  }
}

document.getElementById("send").onclick = function () {
  const items = getRequest();
  const comment = document.getElementById("comment").value.trim();

  if (items.length === 0) {
    msg.className = "error";
    msg.textContent = "Добавьте деталь";
    return;
  }
  if (comment === "") {
    msg.className = "error";
    msg.textContent = "Напишите комментарий";
    return;
  }

  // заглушка: здесь будет fetch() на сервер,
  // сообщение об успехе - только после ответа сервера
  console.log("Заявка:", { user: user, items: items, comment: comment });
  saveRequest([]);
  drawTable();
  showHeader();
  document.getElementById("comment").value = "";
  msg.className = "ok";
  msg.textContent = "Заявка отправлена";
};

drawTable();
