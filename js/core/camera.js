// Acceso a la cámara frontal.

export async function startCamera(video) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    const e = new Error("getUserMedia no disponible");
    e.name = "InsecureContext";
    throw e;
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", height: { ideal: 720 } },
    audio: false
  });
  video.srcObject = stream;
  await video.play();
  return stream;
}

export function cameraErrorMessage(e) {
  const name = e && e.name;
  if (name === "InsecureContext") return "El navegador no permite usar la cámara aquí. Abre la página con HTTPS.";
  if (name === "NotAllowedError" || name === "SecurityError")
    return "No hay permiso para usar la cámara. Permítelo en los ajustes del navegador y vuelve a intentarlo.";
  if (name === "NotFoundError") return "No se ha encontrado ninguna cámara.";
  return "No se pudo iniciar la cámara. Cierra otras apps que la usen y vuelve a intentarlo.";
}
