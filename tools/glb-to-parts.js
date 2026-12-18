// Делает заготовку data/parts.js из имен объектов в GLB-модели.
// Запуск (нужен Node.js):  node tools/glb-to-parts.js models/generator.glb > data/parts-new.js
//
// Ожидается такая структура модели:
//   верхний уровень сцены = узлы (имя = id узла), внутри них детали (имя = артикул).
// Названия и описания надо дописать вручную (или подставить из таблицы).

const fs = require("fs");

const file = process.argv[2];
if (!file) {
  console.error("Укажите файл: node tools/glb-to-parts.js models/generator.glb");
  process.exit(1);
}

// GLB: 12 байт заголовка, затем блок JSON (длина, тип, данные)
const buf = fs.readFileSync(file);
const jsonLength = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.toString("utf8", 20, 20 + jsonLength));

const nodes = gltf.nodes;
const scene = gltf.scenes[gltf.scene || 0];
const result = [];

for (let i = 0; i < scene.nodes.length; i++) {
  const root = nodes[scene.nodes[i]];
  const names = (root.children || []).map(function (c) { return nodes[c].name; });
  const parts = [];

  for (let j = 0; j < names.length; j++) {
    // TEST-001.001 - повтор детали TEST-001, в список не добавляем
    const base = names[j].replace(/\.\d{3}$/, "");
    if (base !== names[j] && names.indexOf(base) !== -1) continue;
    parts.push({ article: names[j], name: names[j], description: "" });
  }
  if (parts.length === 0) continue; // объекты без деталей (основание и т.п.) в каталог не попадают
  result.push({ id: root.name, name: root.name, parts: parts });
}

console.log("const CATALOG = " + JSON.stringify({
  generator: "HyClever Pro-4",
  model: file.replace(/\\/g, "/"),
  nodes: result
}, null, 2) + ";");
