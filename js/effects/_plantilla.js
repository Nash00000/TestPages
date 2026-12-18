// PLANTILLA para un efecto nuevo. Este archivo no se carga: copia su contenido a otro archivo de
// esta carpeta (por ejemplo bigote.js), cambia lo que necesites e impórtalo en effects/index.js.
//
// ── Espacio de coordenadas ────────────────────────────────────────────────────────────────────
// Efectos con anchor "face" (se mueven con la cabeza): unidades en centímetros, el origen está
// en el centro de la cabeza; +X hacia la izquierda de la persona, +Y arriba, +Z hacia delante.
// Referencias aproximadas: ojos en y≈2.7, punta de la nariz en (0, -3.3, 6), coronilla en y≈10.
//
// Efectos con anchor "scene" (fijos en pantalla): la cámara está en el origen mirando hacia -Z.
// Un objeto a 60 cm de la cámara se coloca en z = -60. El campo visible a esa distancia es de
// ±(60 · tan(fov/2)) en vertical (ctx.fov es el campo de visión).
//
// ── Qué recibe y devuelve create(ctx) ─────────────────────────────────────────────────────────
// ctx: { scene, head, camera, fov, getAspect(), loadModel(url), notify(texto) }
// Devuelve { object, update? } (también puede ser async). update se llama en cada fotograma
// solo si el efecto está activado, con { dt, t, aspect, faceVisible }:
//   dt segundos desde el fotograma anterior · t segundos totales · aspect proporción del vídeo.

import * as THREE from "three";

export default {
  id: "bigote",            // único; no uses espacios
  label: "Bigote",         // texto del botón
  icon: "🥸",              // opcional
  anchor: "face",          // "face" (pegado a la cara) o "scene" (fijo en pantalla)
  defaultOn: false,        // ¿empieza activado?
  exclusiveGroup: "boca",  // opcional: al activar uno de un grupo se desactivan los demás
  tune: { y: 0, z: 0, scale: 1 }, // ajuste fino (se puede retocar con el panel «Ajustar»)

  create(ctx) {
    const root = new THREE.Group();
    root.position.set(0, -2.2, 6.2); // posición base respecto a la cara

    const mat = new THREE.MeshStandardMaterial({ color: 0x2b1b12, roughness: 0.8 });
    const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 5, 6, 12), mat);
    bar.rotation.z = Math.PI / 2;
    root.add(bar);

    return {
      object: root,
      update({ t }) {
        root.rotation.z = Math.sin(t * 3) * 0.02; // animación opcional
      }
    };
  }
};

// ── Alternativa: un modelo 3D descargado o exportado desde Blender ────────────────────────────
// Guarda el archivo .glb en assets/models/ y crea un efecto sin escribir código 3D:
//
//   import { modelEffect } from "../core/model-effect.js";
//   export default modelEffect({
//     id: "gafas-sol", label: "Gafas de sol", icon: "😎",
//     url: "assets/models/gafas-sol.glb",
//     width: 12,                 // ancho final en cm; el modelo se centra y escala solo
//     position: [0, 2.7, 5.4],   // [x, y, z] en cm
//     rotation: [0, 0, 0],       // grados
//     exclusiveGroup: "gafas"
//   });
