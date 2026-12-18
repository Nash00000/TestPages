// Lista de efectos. Cada efecto es un botón en la barra inferior, en este orden.
//
// Para añadir uno nuevo:
//   1. Crea su archivo en esta carpeta (copia _plantilla.js, o usa modelEffect para un .glb).
//   2. Impórtalo aquí y añádelo a la lista EFFECTS.
// Para quitar uno, borra su línea de la lista.

import glasses from "./glasses.js";
import hat from "./hat.js";
import hatModel from "./hat_model.js";
import reindeer from "./reindeer.js";
import snow from "./snow.js";
import snowColor from "./snow-colores.js";
import snowLogos from "./snow_logos.js";
import lights from "./lights.js";

// Ejemplo con un modelo 3D propio (colócalo en assets/models/):
// import { modelEffect } from "../core/model-effect.js";
// const sunglasses = modelEffect({
//   id: "gafas-sol", label: "Gafas de sol", icon: "😎",
//   url: "assets/models/gafas-sol.glb", width: 12, position: [0, 2.7, 5.4],
//   exclusiveGroup: "gafas"
// });

export const EFFECTS = [glasses, hat, hatModel, reindeer, snow, snowColor, snowLogos];
