// Gorro navideño a partir de modelo GLB


import * as THREE from "three";

import { modelEffect } from "../core/model-effect.js";
   export default modelEffect({
     id: "gorro_modelo", label: "Goro navideño", icon: "🎅",
     url: "assets/models/santa-hat.glb",
     width: 22,                 // ancho final en cm; el modelo se centra y escala solo
     position: [2, 18, 1.7],   // [x, y, z] en cm
     rotation: [15, 0, 0],       // grados
     exclusiveGroup: "gorros"
   });