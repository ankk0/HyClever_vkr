// Каталог: общая схема -> узел -> деталь, все в одном окне.
// Состояние хранится в адресе: catalog.html (общий вид), catalog.html#electrolyzer (узел).
// Так работает кнопка "Назад" в браузере и можно отправить ссылку на узел.

requireAuth();
showHeader();

const canvas = document.getElementById("canvas");
const schemeText = document.getElementById("scheme-text");
const title = document.getElementById("title");
const hint = document.getElementById("hint");
const back = document.getElementById("back");
const listTitle = document.getElementById("list-title");
const nodeList = document.getElementById("node-list");
const modalBg = document.getElementById("modal-bg");

let currentNode = null; // открытый узел, null = общий вид
let currentPart = null; // деталь в карточке
let modelReady = false;

function findNode(id) {
  for (let i = 0; i < CATALOG.nodes.length; i++) {
    if (CATALOG.nodes[i].id === id) return CATALOG.nodes[i];
  }
  return null;
}

function findPart(article) {
  for (let i = 0; i < currentNode.parts.length; i++) {
    if (currentNode.parts[i].article === article) return currentNode.parts[i];
  }
  return null;
}

// список слева: узлы или детали открытого узла
function drawList() {
  nodeList.innerHTML = "";

  if (currentNode === null) {
    listTitle.textContent = "Узлы";
    for (let i = 0; i < CATALOG.nodes.length; i++) {
      const node = CATALOG.nodes[i];
      const a = document.createElement("a");
      a.href = "#" + node.id;
      a.textContent = i + 1 + ". " + node.name;
      nodeList.appendChild(a);
    }
  } else {
    listTitle.textContent = "Детали";
    for (let i = 0; i < currentNode.parts.length; i++) {
      const part = currentNode.parts[i];
      const a = document.createElement("a");
      a.href = "#";
      a.textContent = i + 1 + ". " + part.name;
      a.onclick = function (e) {
        e.preventDefault();
        openModal(part);
      };
      nodeList.appendChild(a);
    }
  }
}

// перерисовать страницу по адресу
function showPage() {
  currentNode = findNode(location.hash.slice(1));

  if (currentNode === null) {
    title.textContent = "Общая схема генератора " + CATALOG.generator;
    hint.textContent = "Выберите узел на схеме или в списке.";
    back.hidden = true;
  } else {
    title.textContent = currentNode.name;
    hint.textContent = "Выберите деталь на схеме или в списке.";
    back.hidden = false;
  }
  drawList();

  if (modelReady) {
    if (currentNode === null) {
      Viewer.showOverview();
    } else {
      Viewer.showNode(currentNode);
    }
  }
}

// клик по 3D-модели: на общем виде открывает узел, в узле - карточку детали
Viewer.setPickHandler(function (name) {
  if (currentNode === null) {
    location.hash = name;
  } else {
    openModal(findPart(name));
  }
});

// ---------- карточка детали ----------

function openModal(part) {
  currentPart = part;
  document.getElementById("m-name").textContent = part.name;
  document.getElementById("m-article").textContent = part.article;
  document.getElementById("m-desc").textContent = part.description;
  document.getElementById("m-msg").textContent = "";

  const photo = document.getElementById("m-photo");
  if (part.photo) {
    photo.textContent = "";
    const img = document.createElement("img");
    img.src = part.photo;
    img.alt = part.name;
    photo.appendChild(img);
  } else {
    photo.textContent = "Изображение детали";
  }
  modalBg.style.display = "block";
}

function closeModal() {
  modalBg.style.display = "none";
}

document.getElementById("m-close").onclick = closeModal;

document.getElementById("m-add").onclick = function () {
  const m = document.getElementById("m-msg");
  if (addToRequest(currentPart, currentNode.name)) {
    m.className = "ok";
    m.textContent = "Добавлено в заявку";
    showHeader();
  } else {
    m.className = "error";
    m.textContent = "Эта деталь уже в заявке";
  }
};

// Esc: закрыть карточку, а если она закрыта - вернуться к общей схеме
document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape") return;
  if (modalBg.style.display === "block") {
    closeModal();
  } else if (currentNode !== null) {
    location.hash = "";
  }
});

window.addEventListener("hashchange", showPage);

// ---------- запуск ----------

showPage();

if (!Viewer.init(canvas)) {
  schemeText.textContent = "Браузер не поддерживает 3D (WebGL)";
} else {
  Viewer.load(CATALOG.model, function () {
    schemeText.style.display = "none";
    modelReady = true;
    showPage();
  }, function (err) {
    console.error(err);
    schemeText.textContent = "Не удалось загрузить модель";
  });
}
