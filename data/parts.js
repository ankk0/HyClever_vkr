// Данные каталога.
// Договорённость: имя объекта в 3D-модели = id узла (electrolyzer)
// или артикул детали (TEST-001). По этим именам модель связывается с данными.
// Заготовку для этого файла можно получить из модели: node tools/glb-to-parts.js models/generator.glb

const CATALOG = {
  generator: "HyClever Pro-4",
  model: "models/generator.glb",
  nodes: [
    {
      id: "electrolyzer",
      name: "Электролизер",
      // spread: 1,        // насколько сильно раздвигать детали при разборке
      // axis: [1, 0, 0],  // раздвигать только вдоль оси (для стопки ячеек)
      parts: [
        { article: "TEST-001", name: "Мембрана", description: "Описание детали" },
        { article: "TEST-002", name: "Уплотнение", description: "Описание детали" }
      ]
    },
    {
      id: "separator",
      name: "Газожидкостный сепаратор",
      parts: [
        { article: "TEST-003", name: "Датчик уровня", description: "Описание детали" },
        { article: "TEST-004", name: "Клапан", description: "Описание детали" }
      ]
    },
    {
      id: "dryer",
      name: "Блок осушки",
      parts: [
        // photo: "img/parts/TEST-005.webp" - необязательно
        // shell: true - корпус: при разборке становится полупрозрачным
        { article: "TEST-005", name: "Фильтр", description: "Описание детали" }
      ]
    }
  ]
};
