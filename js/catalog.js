// Общая схема генератора

requireAuth();
showHeader();

const scheme = document.getElementById("scheme");
const nodeList = document.getElementById("node-list");

for (let i = 0; i < CATALOG.nodes.length; i++) {
  const node = CATALOG.nodes[i];

  // маркер на схеме
  const btn = document.createElement("button");
  btn.className = "marker";
  btn.textContent = i + 1;
  btn.title = node.name;
  btn.style.left = node.x + "%";
  btn.style.top = node.y + "%";
  btn.onclick = function () {
    location.href = "node.html?id=" + node.id;
  };
  scheme.appendChild(btn);

  // список узлов под схемой
  const a = document.createElement("a");
  a.href = "node.html?id=" + node.id;
  a.textContent = i + 1 + ". " + node.name;
  nodeList.appendChild(a);
}
