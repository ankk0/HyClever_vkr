// Координаты маркеров (x, y) заданы в процентах от размера схемы

const CATALOG = {
  generator: "HyClever Pro-4",
  nodes: [
    {
      id: "electrolyzer",
      name: "Электролизер",
      x: 25,
      y: 40,
      parts: [
        { id: "p1", article: "TEST-001", name: "Мембрана", description: "Описание детали", x: 30, y: 30 },
        { id: "p2", article: "TEST-002", name: "Уплотнение", description: "Описание детали", x: 60, y: 55 }
      ]
    },
    {
      id: "separator",
      name: "Газожидкостный сепаратор",
      x: 55,
      y: 25,
      parts: [
        { id: "p3", article: "TEST-003", name: "Датчик уровня", description: "Описание детали", x: 40, y: 40 },
        { id: "p4", article: "TEST-004", name: "Клапан", description: "Описание детали", x: 70, y: 60 }
      ]
    },
    {
      id: "dryer",
      name: "Блок осушки",
      x: 75,
      y: 60,
      parts: [
        { id: "p5", article: "TEST-005", name: "Фильтр", description: "Описание детали", x: 50, y: 50 }
      ]
    }
  ]
};
