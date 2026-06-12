// Stage I — Interactive 360° panorama viewer (Three.js)
// Mirrors the gimbal.html approach: inverted sphere + drag-to-look.

import * as THREE from "three";

(() => {
  const container = document.getElementById('pano-viewer-container');
  if (!container) return;

  const hint = document.getElementById('pano-viewer-hint');
  const inputImg = document.getElementById('pano-input-img');
  const erpImg = document.getElementById('pano-erp-img');
  const thumbs = document.querySelectorAll('#pano-selector .pano-thumb');
  const panoTerminalTitle = document.getElementById('pano-terminal-title');

  let camera, scene, renderer, sphereMesh;
  let isUserInteracting = false;
  let pointerDownX = 0, pointerDownY = 0;
  let lon = 180, lat = 0;
  let savedLon = 0, savedLat = 0;

  function initViewer() {
    camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      1, 1100
    );

    scene = new THREE.Scene();

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    const material = new THREE.MeshBasicMaterial({ color: 0xffffff });
    sphereMesh = new THREE.Mesh(geometry, material);
    scene.add(sphereMesh);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    container.addEventListener('mousedown', onDown);
    container.addEventListener('mousemove', onMove);
    container.addEventListener('mouseup', onUp);
    container.addEventListener('mouseleave', onUp);
    container.addEventListener('touchstart', onDown, { passive: false });
    container.addEventListener('touchmove', onMove, { passive: false });
    container.addEventListener('touchend', onUp);

    window.addEventListener('resize', onResize);

    const firstThumb = document.querySelector('#pano-selector .pano-thumb');
    if (firstThumb) {
      loadTexture(firstThumb.dataset.pano);
    }

    animate();
  }

  function loadTexture(url) {
    const loader = new THREE.TextureLoader();
    loader.load(url, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.generateMipmaps = true;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      sphereMesh.material.map = texture;
      sphereMesh.material.needsUpdate = true;
    });
  }

  function onDown(event) {
    if (event.cancelable) event.preventDefault();
    isUserInteracting = true;
    if (hint) hint.style.opacity = '0';

    const clientX = event.clientX || event.touches[0].clientX;
    const clientY = event.clientY || event.touches[0].clientY;
    pointerDownX = clientX;
    pointerDownY = clientY;
    savedLon = lon;
    savedLat = lat;
  }

  function onMove(event) {
    if (!isUserInteracting) return;
    if (event.cancelable) event.preventDefault();

    const clientX = event.clientX || event.touches[0].clientX;
    const clientY = event.clientY || event.touches[0].clientY;
    lon = (pointerDownX - clientX) * 0.15 + savedLon;
    lat = (clientY - pointerDownY) * 0.15 + savedLat;
  }

  function onUp() {
    isUserInteracting = false;
  }

  function onResize() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  function animate() {
    requestAnimationFrame(animate);

    if (!isUserInteracting) {
      lon += 0.06;
    }

    lat = Math.max(-85, Math.min(85, lat));

    const phi = THREE.MathUtils.degToRad(90 - lat);
    const theta = THREE.MathUtils.degToRad(lon);

    camera.lookAt(
      500 * Math.sin(phi) * Math.cos(theta),
      500 * Math.cos(phi),
      500 * Math.sin(phi) * Math.sin(theta)
    );

    renderer.render(scene, camera);
  }

  // Thumbnail selector
  thumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      thumbs.forEach((t) => t.classList.remove('active'));
      thumb.classList.add('active');

      const sceneName = thumb.dataset.name;
      if (inputImg) inputImg.src = thumb.dataset.input;
      if (erpImg) erpImg.src = thumb.dataset.pano;
      loadTexture(thumb.dataset.pano);

      if (panoTerminalTitle) panoTerminalTitle.textContent = '~/panorama/' + sceneName + ' — input → 360° ERP → interactive viewer';

      lat = 0;
    });
  });

  initViewer();
})();
