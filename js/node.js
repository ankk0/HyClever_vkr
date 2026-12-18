// Схема узла + карточка детали

requireAuth();
showHeader();

const params = new URLSearchParams(location.search);
const nodeId = params.get("id");

let node = null;
for (let i = 0; i < CATALOG.nodes.length; i++) {
  if (CATALOG.nodes[i].id === nodeId) {
    node = CATALOG.nodes[i];
  }
}

const title = document.getElementById("title");
const scheme = document.getElementById("scheme");
const modalBg = document.getElementById("modal-bg");
let currentPart = null;

if (node === null) {
  title.textContent = "Узел не найден";
} else {
  title.textContent = node.name;

  for (let i = 0; i < node.parts.length; i++) {
    const part = node.parts[i];
    const btn = document.createElement("button");
    btn.className = "marker";
    btn.textContent = i + 1;
    btn.title = part.name;
    btn.style.left = part.x + "%";
    btn.style.top = part.y + "%";
    btn.onclick = function () {
      openModal(part);
    };
    scheme.appendChild(btn);
  }
}

function openModal(part) {
  currentPart = part;
  document.getElementById("m-name").textContent = part.name;
  document.getElementById("m-article").textContent = part.article;
  document.getElementById("m-desc").textContent = part.description;
  document.getElementById("m-msg").textContent = "";
  modalBg.style.display = "block";
}

function closeModal() {
  modalBg.style.display = "none";
}

document.getElementById("m-close").onclick = closeModal;

document.getElementById("m-add").onclick = function () {
  const m = document.getElementById("m-msg");
  if (addToRequest(currentPart, node.name)) {
    m.className = "ok";
    m.textContent = "Добавлено в заявку";
    showHeader();
  } else {
    m.className = "error";
    m.textContent = "Эта деталь уже в заявке";
  }
};
