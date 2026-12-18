// Variante de la nieve: copos hexagonales rojos y verde azulado (teal) que giran y se balancean al caer.
// Efecto de escena (no sigue a la cara). Comparte el grupo "nieve" con snow.js, así que al
// activar uno se desactiva el otro.
//
// Para cambiar los colores, edita COLORS. Los copos se reparten por turnos entre los colores
// de la lista: con 2 colores, 50 % de cada uno; con 3, un tercio de cada uno, etc.

import * as THREE from "three";

const COUNT = 650;
const COLORS = [0xe0343f, 0x14b8a6]; // rojo y verde azulado (teal)
const RADIUS = 0.55;                 // radio del hexágono en cm (el copo mide ~1 cm de ancho)

export default {
  id: "nieve-colores",
  label: "Nieve colores",
  icon: "🔶",
  anchor: "scene",
  defaultOn: true,
  exclusiveGroup: "nieve",

  create(ctx) {
    const tanH = Math.tan(THREE.MathUtils.degToRad(ctx.fov / 2));
    const aspect0 = ctx.getAspect();

    // CircleGeometry con 6 segmentos = hexágono
    const geometry = new THREE.CircleGeometry(RADIUS, 6);
    const material = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;

    const color = new THREE.Color();
    const dummy = new THREE.Object3D();
    const flakes = [];

    for (let i = 0; i < COUNT; i++) {
      const d = 25 + Math.random() * 115; // distancia a la cámara (cm)
      const hh = d * tanH;
      const f = {
        d,
        x: (Math.random() * 2 - 1) * hh * aspect0 * 1.05,
        y: (Math.random() * 2 - 1) * hh,
        v: 5 + Math.random() * 9,                 // velocidad de caída
        p: Math.random() * Math.PI * 2,           // fase del balanceo
        s: 0.7 + Math.random() * 0.7,             // tamaño relativo
        rz: Math.random() * Math.PI * 2,          // giro en el plano de la pantalla
        wz: (Math.random() - 0.5) * 3,
        ax: 0.3 + Math.random() * 0.7,            // inclinación máxima (rad): se balancea, no da vueltas
        ay: 0.3 + Math.random() * 0.7,
        w: 1 + Math.random() * 1.5,
        q: Math.random() * Math.PI * 2
      };
      flakes.push(f);
      mesh.setColorAt(i, color.setHex(COLORS[i % COLORS.length]));
    }
    mesh.instanceColor.needsUpdate = true;

    function place(i, t = 0) {
      const f = flakes[i];
      dummy.position.set(f.x, f.y, -f.d);
      dummy.rotation.set(f.ax * Math.sin(t * f.w + f.q), f.ay * Math.cos(t * f.w * 0.8 + f.q), f.rz);
      dummy.scale.setScalar(f.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    for (let i = 0; i < COUNT; i++) place(i);

    return {
      object: mesh,
      update({ dt, t, aspect }) {
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y -= f.v * dt;
          f.x += Math.sin(t * 0.7 + f.p) * 1.6 * dt;
          f.rz += f.wz * dt;
          const hh = f.d * tanH;
          if (f.y < -hh * 1.05) {
            f.y = hh * 1.05;
            f.x = (Math.random() * 2 - 1) * hh * aspect * 1.05;
          }
          place(i, t);
        }
        mesh.instanceMatrix.needsUpdate = true;
      }
    };
  }
};
