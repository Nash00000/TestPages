// Seguimiento facial con MediaPipe Face Landmarker.
// detect(video, now) devuelve la matriz 4x4 (16 números, orden de columnas) con la pose de la
// cabeza, o null si no hay cara.

import { CONFIG } from "../config.js";

export async function createTracker() {
  const { base, modelUrl } = CONFIG.mediapipe;
  const mp = await import(`${base}/vision_bundle.mjs`);
  const fileset = await mp.FilesetResolver.forVisionTasks(`${base}/wasm`);

  let lastError;
  for (const delegate of ["GPU", "CPU"]) {
    try {
      const landmarker = await mp.FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: modelUrl, delegate },
        runningMode: "VIDEO",
        numFaces: 1,
        outputFacialTransformationMatrixes: true
      });
      return wrap(landmarker);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}

function wrap(landmarker) {
  let lastTime = -1;
  let lastMatrix = null;
  return {
    detect(video, now) {
      if (video.readyState < 2) return null;
      if (video.currentTime === lastTime) return lastMatrix; // mismo fotograma: reutiliza el resultado
      lastTime = video.currentTime;
      try {
        const result = landmarker.detectForVideo(video, now);
        const m = result.facialTransformationMatrixes && result.facialTransformationMatrixes[0];
        lastMatrix = m ? Array.from(m.data) : null;
      } catch (e) {
        lastMatrix = null;
      }
      return lastMatrix;
    }
  };
}
