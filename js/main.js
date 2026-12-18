// Punto de entrada: conecta cámara, detector, escenario, efectos e interfaz.

import { CONFIG } from "./config.js";
import { startCamera, cameraErrorMessage } from "./core/camera.js";
import { createTracker } from "./core/tracker.js";
import { createStage } from "./core/stage.js";
import { createEffectsManager } from "./core/effects-manager.js";
import { loadModel } from "./core/model-loader.js";
import { createUI, showToast } from "./core/ui.js";
import { takePhoto } from "./core/photo.js";
import { EFFECTS } from "./effects/index.js";

const $ = (id) => document.getElementById(id);
const video = $("video"), startBtn = $("startBtn"), introMsg = $("introMsg");

// Mensaje a mostrar. Se puede personazar con la URL: index.html?msg=<tu mensaje>
const message =
  (new URLSearchParams(location.search).get("msg") || "").trim().slice(0, CONFIG.maxMessageLength) ||
  CONFIG.defaultMessage;
$("greetingText").textContent = message;

startBtn.addEventListener("click", async () => {
  startBtn.disabled = true;

  // 1. Cámara
  introMsg.textContent = "Pidiendo acceso a la cámara…";
  try {
    await startCamera(video);
  } catch (e) {
    introMsg.textContent = cameraErrorMessage(e);
    startBtn.disabled = false;
    return;
  }

  // 2. Detector, escenario y efectos
  let tracker, stage, effects;
  try {
    introMsg.textContent = "Cargando el detector de caras…";
    tracker = await createTracker();
    stage = createStage({ stage: $("stage"), video, glCanvas: $("gl") });

    introMsg.textContent = "Preparando los efectos…";
    effects = await createEffectsManager(EFFECTS, {
      scene: stage.scene,
      head: stage.head,
      camera: stage.camera,
      fov: CONFIG.fov,
      getAspect: stage.getAspect,
      loadModel,
      notify: showToast
    });
  } catch (e) {
    console.error(e);
    introMsg.textContent = "No se pudo cargar el detector. Comprueba tu conexión y vuelve a intentarlo.";
    startBtn.disabled = false;
    return;
  }

  // 3. Interfaz
  const ui = createUI(effects);
  $("shotBtn").addEventListener("click", async () => {
    const result = await takePhoto({ video, stage, message });
    if (result === "downloaded") showToast("Foto guardada en tus descargas.");
    if (result === "error") showToast("No se pudo crear la foto.");
  });
  $("intro").style.display = "none";
  ui.show();

  // Acceso desde la consola del navegador para probar cosas: AR.effects.setEnabled("nieve", false)
  window.AR = { stage, effects, tracker };

  // 4. Bucle principal
  let prev = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - prev) / 1000 || 0, 0.1);
    prev = now;
    const matrix = tracker.detect(video, now);
    stage.setFaceMatrix(matrix);
    effects.update({ dt, t: now / 1000, aspect: stage.getAspect(), faceVisible: !!matrix });
    stage.render();
  }
  requestAnimationFrame(loop);
});
