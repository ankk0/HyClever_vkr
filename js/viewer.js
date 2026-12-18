// 3D-сцена на Babylon.js. Логика страницы (список, адрес, карточка) - в catalog.js.
// Договорённость: имя объекта в модели = id узла или артикул детали (см. data/parts.js).
// Данные берутся из глобальной переменной CATALOG.

const Viewer = (function () {
  let engine = null;
  let scene = null;
  let camera = null;
  let overviewView = null; // положение камеры на общем виде
  let openedNode = null;   // узел из CATALOG, который сейчас открыт (null = общий вид)
  let openedParts = [];    // детали открытого узла: { obj, start, move, shell }
  let explodeK = 0;        // 0 = собрано, 1 = разобрано
  let hovered = null;
  let onPick = null;
  const running = {};      // номера текущих анимаций по каналам

  // ---------- вспомогательное ----------

  // Простая анимация: step(k) вызывается с k от 0 до 1, done - в конце.
  // Новая анимация в том же канале (name) отменяет предыдущую.
  function animate(name, ms, step, done) {
    const id = (running[name] || 0) + 1;
    running[name] = id;
    const start = performance.now();
    function frame(now) {
      if (running[name] !== id) return;
      const t = Math.min((now - start) / ms, 1);
      step(t * t * (3 - 2 * t)); // сглаживание начала и конца
      if (t < 1) {
        requestAnimationFrame(frame);
      } else if (done) {
        done();
      }
    }
    requestAnimationFrame(frame);
  }

  function lerp(a, b, k) {
    return a + (b - a) * k;
  }

  // все меши объекта (сам объект, если он меш, и все вложенные)
  function meshesOf(obj) {
    const list = obj.getChildMeshes(false);
    if (obj instanceof BABYLON.AbstractMesh) list.push(obj);
    return list;
  }

  // объект с таким именем; если их два (узел и меш внутри), берем внешний
  function findNode(name) {
    let found = null;
    const all = scene.getNodes();
    for (let i = 0; i < all.length; i++) {
      if (all[i].name === name && (!found || found.isDescendantOf(all[i]))) {
        found = all[i];
      }
    }
    return found;
  }

  // артикул по имени объекта. Повторы деталей в модели называются TEST-001.001, TEST-001.002
  function articleOf(name, articles) {
    if (articles.indexOf(name) !== -1) return name;
    const base = name.replace(/\.\d+$/, "");
    if (articles.indexOf(base) !== -1) return base;
    return null;
  }

  function boundsOf(obj) {
    const b = obj.getHierarchyBoundingVectors(true);
    return {
      center: b.min.add(b.max).scale(0.5),
      size: b.max.subtract(b.min).length() // длина диагонали
    };
  }

  // ---------- камера и прозрачность ----------

  function flyTo(view, ms, done) {
    const t0 = camera.target.clone();
    const r0 = camera.radius;
    const a0 = camera.alpha;
    const b0 = camera.beta;
    animate("camera", ms, function (k) {
      camera.setTarget(BABYLON.Vector3.Lerp(t0, view.target, k));
      camera.alpha = lerp(a0, view.alpha, k);
      camera.beta = lerp(b0, view.beta, k);
      camera.radius = lerp(r0, view.radius, k);
    }, done);
  }

  // плавно меняет прозрачность мешей; при 0 они выключаются (и не кликаются)
  function fadeMeshes(meshes, to, ms) {
    const from = meshes.map(function (m) { return m.visibility; });
    if (to > 0) {
      meshes.forEach(function (m) { m.isVisible = true; m.isPickable = true; });
    }
    animate("fade", ms, function (k) {
      for (let i = 0; i < meshes.length; i++) {
        meshes[i].visibility = lerp(from[i], to, k);
      }
    }, function () {
      if (to === 0) {
        meshes.forEach(function (m) { m.isVisible = false; m.isPickable = false; });
      }
    });
  }

  // ---------- разборка узла ----------

  // запоминаем исходные положения деталей и куда каждая сдвинется
  function collectParts(node, root) {
    const articles = node.parts.map(function (p) { return p.article; });
    const nodeCenter = boundsOf(root).center;
    const spread = node.spread || 1;
    const descendants = root.getDescendants(false);
    openedParts = [];

    for (let i = 0; i < descendants.length; i++) {
      const obj = descendants[i];
      const article = articleOf(obj.name, articles);
      if (article === null) continue;
      // если и родитель - эта же деталь, берем родителя (он уже в списке)
      if (obj.parent && articleOf(obj.parent.name, articles) === article) continue;

      // смещение от центра узла: чем дальше деталь от центра, тем дальше она уедет
      let move = boundsOf(obj).center.subtract(nodeCenter);
      if (node.axis) {
        const axis = new BABYLON.Vector3(node.axis[0], node.axis[1], node.axis[2]).normalize();
        move = axis.scale(BABYLON.Vector3.Dot(move, axis));
      }
      let shell = false;
      for (let j = 0; j < node.parts.length; j++) {
        if (node.parts[j].article === article && node.parts[j].shell) shell = true;
      }
      openedParts.push({
        obj: obj,
        start: obj.getAbsolutePosition().clone(),
        move: move.scale(spread),
        shell: shell
      });
    }
  }

  function applyExplode(k) {
    for (let i = 0; i < openedParts.length; i++) {
      const p = openedParts[i];
      p.obj.setAbsolutePosition(p.start.add(p.move.scale(k)));
      if (p.shell) {
        const v = 1 - 0.8 * k; // корпус становится почти прозрачным
        meshesOf(p.obj).forEach(function (m) { m.visibility = v; });
      }
    }
  }

  function setExplode(to, ms, done) {
    const from = explodeK;
    animate("explode", ms, function (k) {
      explodeK = lerp(from, to, k);
      applyExplode(explodeK);
    }, done);
  }

  // мгновенно вернуть все в исходное состояние
  function restoreInstant() {
    if (!openedNode) return;
    explodeK = 0;
    applyExplode(0);
    scene.meshes.forEach(function (m) {
      m.visibility = 1;
      m.isVisible = true;
      m.isPickable = true;
    });
    openedNode = null;
    openedParts = [];
  }

  // ---------- выбор мышью ----------

  // какой узел (на общем виде) или деталь (в узле) под указателем
  function resolve(mesh) {
    const nodeIds = CATALOG.nodes.map(function (n) { return n.id; });
    const articles = openedNode ? openedNode.parts.map(function (p) { return p.article; }) : [];
    let obj = mesh;
    while (obj) {
      if (openedNode) {
        const article = articleOf(obj.name, articles);
        if (article !== null) return { obj: obj, name: article };
      } else if (nodeIds.indexOf(obj.name) !== -1) {
        return { obj: obj, name: obj.name };
      }
      obj = obj.parent;
    }
    return null;
  }

  function paintOverlay(obj, on) {
    meshesOf(obj).forEach(function (m) {
      m.renderOverlay = on;
      m.overlayColor = new BABYLON.Color3(0.43, 0.62, 0.08); // зеленый, как при наведении в интерфейсе
      m.overlayAlpha = 0.4;
    });
  }

  function setHover(obj) {
    if (hovered === obj) return;
    if (hovered) paintOverlay(hovered, false);
    hovered = obj;
    if (hovered) paintOverlay(hovered, true);
    engine.getRenderingCanvas().style.cursor = obj ? "pointer" : "default";
  }

  function handlePointer(info) {
    const pick = info.pickInfo;
    const hit = pick && pick.hit ? resolve(pick.pickedMesh) : null;
    if (info.type === BABYLON.PointerEventTypes.POINTERMOVE) {
      setHover(hit ? hit.obj : null);
    } else if (info.type === BABYLON.PointerEventTypes.POINTERTAP && hit && onPick) {
      onPick(hit.name);
    }
  }

  // ---------- то, что вызывает catalog.js ----------

  function init(canvas) {
    if (!BABYLON.Engine.isSupported()) return false;
    engine = new BABYLON.Engine(canvas, true);
    scene = new BABYLON.Scene(engine);
    scene.clearColor = new BABYLON.Color4(0.91, 0.91, 0.91, 1); // как фон .scheme
    camera = new BABYLON.ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.2, 10, BABYLON.Vector3.Zero(), scene);
    camera.attachControl(canvas, false);
    camera.wheelDeltaPercentage = 0.01;
    // если детали выглядят слишком темными - добавьте свет или поменяйте материалы в модели
    new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
    scene.onPointerObservable.add(handlePointer);
    engine.runRenderLoop(function () { scene.render(); });
    window.addEventListener("resize", function () { engine.resize(); });
    return true;
  }

  function load(url, onDone, onError) {
    const slash = url.lastIndexOf("/") + 1;
    BABYLON.SceneLoader.ImportMeshAsync("", url.slice(0, slash), url.slice(slash), scene).then(function () {
      // вся модель целиком в кадре
      const b = scene.getWorldExtends();
      const size = b.max.subtract(b.min).length();
      camera.setTarget(b.min.add(b.max).scale(0.5));
      camera.alpha = -Math.PI / 2;
      camera.beta = Math.PI / 2.2;
      camera.radius = size;
      camera.lowerRadiusLimit = size * 0.02;
      camera.upperRadiusLimit = size * 3;
      camera.minZ = size * 0.01;
      overviewView = {
        target: camera.target.clone(),
        radius: camera.radius,
        alpha: camera.alpha,
        beta: camera.beta
      };
      onDone();
    }, onError);
  }

  // приблизить узел, спрятать остальное, раздвинуть детали
  function showNode(node) {
    const root = findNode(node.id);
    if (!root) {
      console.warn("В модели нет узла " + node.id);
      return;
    }
    restoreInstant();
    setHover(null);
    openedNode = node;
    collectParts(node, root);

    const b = boundsOf(root);
    const keep = meshesOf(root);
    const others = scene.meshes.filter(function (m) { return keep.indexOf(m) === -1; });
    fadeMeshes(others, 0, 600);
    flyTo({
      target: b.center,
      radius: b.size * (1.2 + (node.spread || 1)),
      alpha: camera.alpha,
      beta: camera.beta
    }, 800, function () {
      setExplode(1, 700);
    });
  }

  // собрать узел, показать все, вернуть камеру
  function showOverview() {
    if (!openedNode) return;
    setHover(null);
    setExplode(0, 500, function () {
      openedNode = null;
      openedParts = [];
      fadeMeshes(scene.meshes, 1, 600);
      flyTo(overviewView, 800);
    });
  }

  function setPickHandler(fn) {
    onPick = fn;
  }

  return {
    init: init,
    load: load,
    showNode: showNode,
    showOverview: showOverview,
    setPickHandler: setPickHandler
  };
})();
