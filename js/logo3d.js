/* 3D version of the church logo mark (cross, ring, hill and wave).
   Uses three.js (vendor/three.min.js) and the traced outline in js/mark.js.
   Falls back to the flat image if WebGL is not available. Renders only while the header is on screen. */
(function () {
  'use strict';
  var box = document.getElementById('logo3d');
  if (!box || !window.THREE || !window.MARK) return;
  var THREE = window.THREE;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch (e) { return; }
  if (!renderer.getContext()) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  box.appendChild(renderer.domElement);
  box.classList.add('is-3d');

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 5.2);

  /* ---- build the extruded mark ---- */
  function toShape(pts) {
    var s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    return s;
  }
  var shapes = window.MARK.shapes.map(function (sh) {
    var s = toShape(sh.o);
    sh.h.forEach(function (h) { s.holes.push(new THREE.Path(h.map(function (p) { return new THREE.Vector2(p[0], p[1]); }))); });
    return s;
  });
  var geo = new THREE.ExtrudeGeometry(shapes, {
    depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 3, curveSegments: 4
  });
  geo.center();

  // vertical colour gradient, like the logo: bright blue on top, deep navy at the bottom
  var pos = geo.attributes.position, colors = new Float32Array(pos.count * 3);
  geo.computeBoundingBox();
  var y0 = geo.boundingBox.min.y, y1 = geo.boundingBox.max.y;
  var top = new THREE.Color('#2f80c2'), bot = new THREE.Color('#0f3459'), c = new THREE.Color();
  for (var i = 0; i < pos.count; i++) {
    var t = (pos.getY(i) - y0) / (y1 - y0);
    c.copy(bot).lerp(top, Math.pow(t, 0.8));
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  var face = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.32 });
  var side = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x7d8fb5, metalness: 0.5, roughness: 0.4 });
  var mark = new THREE.Mesh(geo, [face, side]);
  var group = new THREE.Group();
  group.add(mark);
  scene.add(group);

  /* ---- light ---- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  var key = new THREE.DirectionalLight(0xffffff, 0.75); key.position.set(-2, 3, 4); scene.add(key);
  var rim = new THREE.DirectionalLight(0x9a7cff, 0.9); rim.position.set(3, -1, -3); scene.add(rim);
  var glint = new THREE.PointLight(0xffe2a6, 1.3, 9); glint.position.set(1.5, 1, 2.4); scene.add(glint);

  /* ---- size ---- */
  function resize() {
    var w = renderer.domElement.clientWidth || box.clientWidth, h = renderer.domElement.clientHeight || box.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    var fit = Math.min(1, camera.aspect / 1.35); // keep the whole mark in frame on narrow boxes
    group.scale.setScalar(0.92 * fit + 0.08);
    draw(performance.now());
  }

  /* ---- interaction: tilt toward pointer / finger, spin away on scroll ---- */
  var px = 0, py = 0, tx = 0, ty = 0, scrollP = 0;
  function aim(cx, cy) {
    var r = box.getBoundingClientRect();
    tx = Math.max(-1, Math.min(1, (cx - (r.left + r.width / 2)) / (window.innerWidth / 2)));
    ty = Math.max(-1, Math.min(1, (cy - (r.top + r.height / 2)) / (window.innerHeight / 2)));
  }
  window.addEventListener('pointermove', function (e) { aim(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchmove', function (e) { if (e.touches[0]) aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  window.addEventListener('scroll', function () {
    var hero = document.getElementById('home');
    scrollP = Math.max(0, Math.min(1, window.pageYOffset / (hero.offsetHeight || 1)));
    if (!running) draw(performance.now());
  }, { passive: true });

  function draw(now) {
    var t = now / 1000;
    px += (tx - px) * 0.06; py += (ty - py) * 0.06;
    var idle = reduce ? 0 : Math.sin(t * 0.5) * 0.28;
    group.rotation.y = idle + px * 0.55 + scrollP * Math.PI * 1.1;
    group.rotation.x = -0.12 + py * 0.35 + scrollP * 0.4;
    group.rotation.z = reduce ? 0 : Math.sin(t * 0.35) * 0.03;
    group.position.y = reduce ? 0 : Math.sin(t * 0.9) * 0.05;
    group.position.z = -scrollP * 2.2;
    glint.position.x = Math.sin(t * 0.7) * 2.2 + px * 1.5;
    glint.position.y = Math.cos(t * 0.5) * 1.2 - py * 1.2;
    renderer.render(scene, camera);
  }

  var running = false, visible = true, raf = 0, last = 0;
  function loop(now) {
    raf = 0;
    if (!running) return;
    if (now - last > 30) { last = now; draw(now); } // ~30fps is plenty and keeps phones cool
    raf = requestAnimationFrame(loop);
  }
  function setRun(on) {
    on = on && !reduce && !document.hidden;
    if (on === running) return;
    running = on;
    if (on && !raf) raf = requestAnimationFrame(loop);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; setRun(visible); }).observe(box);
  }
  document.addEventListener('visibilitychange', function () { setRun(visible); });
  window.addEventListener('resize', resize);
  resize();
  setRun(true);
})();
