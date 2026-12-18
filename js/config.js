// Ajustes generales del proyecto. Aquí se cambia lo que no es un efecto concreto.

const MEDIAPIPE_VERSION = "0.10.3"; // versión de @mediapipe/tasks-vision

export const CONFIG = {
  // Mensaje de la felicitación. Se puede cambiar por la URL: index.html?msg=Feliz Navidad, Ana
  defaultMessage: "And remember… that it's all in your head",
  maxMessageLength: 80,

  // Campo de visión vertical (grados) que asume la matriz facial de MediaPipe. No lo cambies.
  fov: 63,

  mediapipe: {
    base: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}`,
    modelUrl:
      "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
  },

  photoFileName: "felicitacion.png"
};
