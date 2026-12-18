// Fábrica de efectos a partir de un modelo 3D. Así se añade un accesorio sin escribir código 3D:
//
//   import { modelEffect } from "../core/model-effect.js";
//   export default modelEffect({
//     id: "gafas-sol", label: "Gafas de sol", icon: "😎",
//     url: "assets/models/gafas-sol.glb",
//     width: 12,                // ancho final en cm (el modelo se centra y se escala solo)
//     position: [0, 2.7, 5.4]   // x, y, z respecto a la cara, en cm
//   });
//
// Opciones: id, label, icon, url (obligatorios: id, label, url), anchor ("face" por defecto o "scene"),
// position [x,y,z] en cm, rotation [x,y,z] en grados, width (cm) o scale (multiplicador),
// defaultOn, exclusiveGroup, tune {y,z,scale}.

import * as THREE from "three";

export function modelEffect(options) {
  const {
    url,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    width,
    scale = 1,
    ...meta
  } = options;

  return {
    anchor: "face",
    defaultOn: false,
    ...meta,
    async create(ctx) {
      const model = await ctx.loadModel(url);

      // Centrar el modelo en el origen y medir su tamaño
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center);

      const k = width && size.x > 0 ? width / size.x : scale;
      const wrapper = new THREE.Group();
      wrapper.add(model);
      wrapper.scale.setScalar(k);
      wrapper.position.set(...position);
      wrapper.rotation.set(...rotation.map((d) => THREE.MathUtils.degToRad(d)));

      const root = new THREE.Group();
      root.add(wrapper);
      return { object: root };
    }
  };
}
