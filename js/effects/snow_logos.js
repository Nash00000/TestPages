// Nieve que cae delante y detrás de la persona. Efecto de escena (no sigue a la cara).

import * as THREE from "three";
import { radialTexture } from "../core/textures.js";

const COUNT = 350;

export default {
  id: "nieve_logos",
  label: "Nieve logos",
  icon: "❄️",
  anchor: "scene",
  defaultOn: true,
  exclusiveGroup: "nieve", // excluyente con snow-colores.js

  async create(ctx) {
    const tanH = Math.tan(THREE.MathUtils.degToRad(ctx.fov / 2));
    const aspect0 = ctx.getAspect();
    const flakes = [];
    const positions = new Float32Array(COUNT * 3);

    const tex = await new THREE.TextureLoader().loadAsync("assets/images/logoB.png");
    tex.colorSpace = THREE.SRGBColorSpace;

    for (let i = 0; i < COUNT; i++) {
      const d = 25 + Math.random() * 115; // distancia a la cámara (cm)
      const hh = d * tanH;
      const f = {
        d,
        x: (Math.random() * 2 - 1) * hh * aspect0 * 1.05,
        y: (Math.random() * 2 - 1) * hh,
        v: 5 + Math.random() * 9,          // velocidad de caída
        p: Math.random() * Math.PI * 2     // fase del balanceo
      };
      flakes.push(f);
      positions.set([f.x, f.y, -f.d], i * 3);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      map: tex, size: 1.0, sizeAttenuation: true,
      transparent: true, depthWrite: false, opacity: 0.95
    });
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;

    return {
      object: points,
      update({ dt, t, aspect }) {
        const pos = geometry.attributes.position;
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y -= f.v * dt;
          f.x += Math.sin(t * 0.7 + f.p) * 1.6 * dt;
          const hh = f.d * tanH;
          if (f.y < -hh * 1.05) {
            f.y = hh * 1.05;
            f.x = (Math.random() * 2 - 1) * hh * aspect * 1.05;
          }
          pos.setXYZ(i, f.x, f.y, -f.d);
        }
        pos.needsUpdate = true;
      }
    };
  }
};
