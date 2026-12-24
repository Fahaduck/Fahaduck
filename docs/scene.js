/* ==========================================================================
   Live terrain map — Three.js wireframe ridge that reacts to pointer + scroll.
   Loads three from jsDelivr through the import map in index.html.
   Falls back to a CSS map (.no-webgl) when WebGL or the CDN is not available.
   ========================================================================== */
(async function () {
  "use strict";
  var canvas = document.getElementById("terrain");
  if (!canvas) return;

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fallback() { document.body.classList.add("no-webgl"); }

  var THREE;
  try {
    THREE = await import("three");
  } catch (e) {
    fallback();
    return;
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    fallback();
    return;
  }

  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070d14, 0.09);

  var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 2.3, 6.2);
  var lookAt = new THREE.Vector3(0, 0.05, 0);

  var SEG_X = 92;
  var SEG_Z = 66;
  var WIDTH = 11;
  var DEPTH = 8;
  var geometry = new THREE.PlaneGeometry(WIDTH, DEPTH, SEG_X, SEG_Z);
  geometry.rotateX(-Math.PI / 2);

  var material = new THREE.MeshBasicMaterial({
    color: 0xf6a723,
    wireframe: true,
    transparent: true,
    opacity: 0.5,
    fog: true
  });
  var mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = -0.55;
  scene.add(mesh);

  // Second, wider and fainter mesh adds depth behind the main ridge.
  var backGeo = new THREE.PlaneGeometry(WIDTH * 1.6, DEPTH * 1.5, 60, 44);
  backGeo.rotateX(-Math.PI / 2);
  var backMat = new THREE.MeshBasicMaterial({ color: 0x63c7c0, wireframe: true, transparent: true, opacity: 0.14, fog: true });
  var backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.position.set(0, -0.85, -2.4);
  scene.add(backMesh);

  var pos = geometry.attributes.position;
  var baseX = new Float32Array(pos.count);
  var baseZ = new Float32Array(pos.count);
  for (var i = 0; i < pos.count; i++) {
    baseX[i] = pos.getX(i);
    baseZ[i] = pos.getZ(i);
  }
  var backPos = backGeo.attributes.position;
  var backBaseX = new Float32Array(backPos.count);
  var backBaseZ = new Float32Array(backPos.count);
  for (var j = 0; j < backPos.count; j++) {
    backBaseX[j] = backPos.getX(j);
    backBaseZ[j] = backPos.getZ(j);
  }

  function ridge(x, z, t, gain) {
    var d = Math.sqrt(x * x * 0.55 + (z + 0.5) * (z + 0.5));
    var h = Math.sin(x * 0.85 + t * 0.55) * 0.34;
    h += Math.sin(z * 1.25 - t * 0.42) * 0.3;
    h += Math.sin((x + z) * 1.65 + t * 0.3) * 0.16;
    h += Math.exp(-d * d * 0.32) * 1.15;
    return h * gain;
  }

  function paint(time, gain) {
    for (var k = 0; k < pos.count; k++) {
      pos.setY(k, ridge(baseX[k], baseZ[k], time, gain));
    }
    pos.needsUpdate = true;
    for (var m = 0; m < backPos.count; m++) {
      backPos.setY(m, ridge(backBaseX[m] * 0.8, backBaseZ[m] * 0.8, time * 0.6 + 4, gain) * 0.9);
    }
    backPos.needsUpdate = true;
  }

  var pointer = { x: 0, y: 0 };
  var smooth = { x: 0, y: 0 };
  var frame = document.getElementById("terrain-frame");
  function setPointer(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointer.x = Math.max(-1, Math.min(1, ((clientX - rect.left) / rect.width) * 2 - 1));
    pointer.y = Math.max(-1, Math.min(1, ((clientY - rect.top) / rect.height) * 2 - 1));
  }
  window.addEventListener("pointermove", function (e) { setPointer(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener("pointerleave", function () { pointer.x = 0; pointer.y = 0; });

  var scrollNorm = 0;
  function readScroll() {
    var height = Math.max(1, window.innerHeight);
    scrollNorm = Math.max(0, Math.min(1, (window.scrollY || 0) / height));
  }
  window.addEventListener("scroll", readScroll, { passive: true });
  readScroll();

  var visible = true;
  if ("IntersectionObserver" in window && frame) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { visible = entry.isIntersecting; });
    }, { threshold: 0.02 }).observe(frame);
  }

  function resize() {
    var rect = frame ? frame.getBoundingClientRect() : canvas.getBoundingClientRect();
    var w = Math.max(1, Math.round(rect.width));
    var h = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  if ("ResizeObserver" in window && frame) new ResizeObserver(resize).observe(frame);
  else window.addEventListener("resize", resize);

  paint(0, 1);
  renderer.render(scene, camera);

  if (reduceMotion) return;

  var start = performance.now();
  function loop(now) {
    window.requestAnimationFrame(loop);
    if (!visible || document.hidden) return;

    var t = (now - start) / 1000;
    smooth.x += (pointer.x - smooth.x) * 0.06;
    smooth.y += (pointer.y - smooth.y) * 0.06;

    var gain = 1 + smooth.y * 0.28;
    paint(t, gain);

    camera.position.x = smooth.x * 1.05;
    camera.position.y = 2.3 - smooth.y * 0.45 + scrollNorm * 1.5;
    camera.position.z = 6.2 + scrollNorm * 1.6;
    camera.lookAt(lookAt);

    mesh.rotation.y = smooth.x * 0.045;
    backMesh.rotation.y = -smooth.x * 0.03;

    renderer.render(scene, camera);
  }
  window.requestAnimationFrame(loop);
})();
