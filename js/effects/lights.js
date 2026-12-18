// Guirnalda de luces de colores que parpadean en la parte superior. Efecto de escena.

import * as THREE from "three";
import { radialTexture } from "../core/textures.js";

const COUNT = 14;
const DEPTH = 60; // cm delante de la cámara
const COLORS = [0xff4d4d, 0xffd45e, 0x5ee08a, 0x5ea8ff];

export default {
  id: "luces",
  label: "Luces",
  icon: "💡",
  anchor: "scene",
  defaultOn: true,

  create(ctx) {
    const tanH = Math.tan(THREE.MathUtils.degToRad(ctx.fov / 2));
    const root = new THREE.Group();

    const wireGeo = new THREE.BufferGeometry();
    wireGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(41 * 3), 3));
    const wire = new THREE.Line(wireGeo, new THREE.LineBasicMaterial({ color: 0x14352e }));
    wire.frustumCulled = false;
    root.add(wire);

    const bulbs = [];
    for (let i = 0; i < COUNT; i++) {
      const color = COLORS[i % COLORS.length];
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 12), new THREE.MeshBasicMaterial({ color }));
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: radialTexture(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
      }));
      glow.scale.set(7, 7, 1);
      core.add(glow);
      root.add(core);
      bulbs.push({ core, glow });
    }

    // Altura del cable en la posición u (0..1): más bajo en el centro
    const sag = (u, hh) => hh * 0.97 - hh * 0.12 * Math.sin(Math.PI * u);

    let laidOutFor = 0;
    function layout(aspect) {
      const hh = DEPTH * tanH;
      const hw = hh * aspect;
      const w = wireGeo.attributes.position;
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        w.setXYZ(i, (u * 2 - 1) * hw * 1.04, sag(u, hh), -DEPTH);
      }
      w.needsUpdate = true;
      bulbs.forEach((b, i) => {
        const u = i / (COUNT - 1);
        b.core.position.set((u * 2 - 1) * hw * 1.0, sag(u, hh) - 1.1, -DEPTH);
      });
      laidOutFor = aspect;
    }
    layout(ctx.getAspect());

    return {
      object: root,
      update({ t, aspect }) {
        if (aspect !== laidOutFor) layout(aspect); // por si cambia la proporción del vídeo
        bulbs.forEach((b, i) => {
          const k = 0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.3);
          b.glow.material.opacity = k;
          b.core.scale.setScalar(0.85 + 0.25 * k);
        });
      }
    };
  }
};
