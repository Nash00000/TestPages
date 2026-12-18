// Escenario 3D: renderizador, cámara, luces y el grupo "head" que sigue a la cara.

import * as THREE from "three";
import { CONFIG } from "../config.js";

export function createStage({ stage, video, glCanvas }) {
  let aspect = 16 / 9;

  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true });
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CONFIG.fov, aspect, 1, 1000);

  scene.add(new THREE.AmbientLight(0xffffff, 1.4));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(0.4, 0.8, 1);
  scene.add(sun);

  // "head" sigue la matriz de MediaPipe. Espacio de la cara: centímetros, +Y arriba, +Z hacia delante.
  const head = new THREE.Group();
  head.matrixAutoUpdate = false;
  head.visible = false;
  scene.add(head);

  // Elipsoide invisible que oculta lo que queda "detrás" de la cabeza (patillas, copos…).
  const occluder = new THREE.Mesh(
    new THREE.SphereGeometry(1, 32, 24),
    new THREE.MeshBasicMaterial({ colorWrite: false })
  );
  occluder.scale.set(5.9, 9.5, 8.5);
  occluder.position.set(0, -0.5, -5.2);
  occluder.renderOrder = -10;
  head.add(occluder);

  // El escenario toma la proporción del vídeo para que el 3D encaje exactamente con la imagen.
  function layout() {
    if (video.videoWidth) aspect = video.videoWidth / video.videoHeight;
    const w = Math.min(innerWidth, innerHeight * aspect);
    const h = w / aspect;
    stage.style.width = w + "px";
    stage.style.height = h + "px";
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", layout);
  layout();

  return {
    scene,
    camera,
    head,
    renderer,
    glCanvas,
    layout,
    getAspect: () => aspect,
    setFaceMatrix(matrix) {
      if (matrix) {
        head.matrix.fromArray(matrix);
        head.matrixWorldNeedsUpdate = true;
        head.visible = true;
      } else {
        head.visible = false;
      }
    },
    render() {
      renderer.render(scene, camera);
    }
  };
}
