// Foto final: vídeo + efectos + mensaje. Se comparte (móvil) o se descarga (ordenador).

import { CONFIG } from "../config.js";

export async function takePhoto({ video, stage, message }) {
  const canvas = stage.glCanvas;
  const w = canvas.width, h = canvas.height;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d");

  stage.render(); // render justo antes de copiar el canvas WebGL
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1); // efecto espejo, igual que en pantalla
  ctx.drawImage(video, 0, 0, w, h);
  ctx.drawImage(canvas, 0, 0, w, h);
  ctx.restore();

  const size = Math.max(20, Math.round(w * 0.07));
  ctx.font = `italic ${size}px "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#f6f8fb";
  ctx.shadowColor = "rgba(0,0,0,.65)";
  ctx.shadowBlur = size * 0.3;
  ctx.shadowOffsetY = 2;
  ctx.fillText(message, w / 2, h * 0.82, w * 0.9);

  const textW = Math.min(ctx.measureText(message).width, w * 0.9);
  const hImg = size * 0.8, gap = size * 0.5, y = h * 0.82 - hImg * 0.9;
  for (const [id, side] of [["adornoIzq", -1], ["adornoDer", 1]]) {
    const img = document.getElementById(id);
    if (!img || !img.naturalWidth) continue;       // si quitaste una imagen, la salta
    const iw = hImg * img.naturalWidth / img.naturalHeight;
    const x = side < 0 ? w / 2 - textW / 2 - gap - iw : w / 2 + textW / 2 + gap;
    ctx.drawImage(img, x, y, iw, hImg);
}

  const blob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
  if (!blob) return "error";

  const file = new File([blob], CONFIG.photoFileName, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: "Felices fiestas" });
      return "shared";
    } catch (e) {
      if (e && e.name === "AbortError") return "cancelled";
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = CONFIG.photoFileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return "downloaded";
}
