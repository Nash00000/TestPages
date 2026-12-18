// Gafas festivas: montura roja, patillas doradas y cristales rosados. Efecto pegado a la cara.

import * as THREE from "three";

export default {
  id: "gafas",
  label: "Gafas",
  icon: "🕶️",
  anchor: "face",
  defaultOn: true,
  tune: { y: 0, z: 0, scale: 1 }, // ajuste fino respecto a la posición base de abajo

  create() {
    const root = new THREE.Group();
    root.position.set(0, 2.7, 5.4); // posición base (cm): a la altura de los ojos, delante de la cara

    const frameMat = new THREE.MeshStandardMaterial({ color: 0xc62f2f, roughness: 0.35, metalness: 0.15 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xe8c26b, roughness: 0.25, metalness: 0.8 });
    const lensMat = new THREE.MeshBasicMaterial({
      color: 0xff8a8a, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false
    });

    for (const s of [-1, 1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.22, 16, 48), frameMat);
      ring.position.x = s * 3.3;
      const lens = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), lensMat);
      lens.position.x = s * 3.3;
      const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), goldMat);
      hinge.position.set(s * 5.55, 0.3, 0);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 9.1), goldMat);
      arm.position.set(s * 6.25, 0.3, -4.5);
      arm.rotation.y = -s * 0.1435; // las patillas se abren hacia atrás
      root.add(ring, lens, hinge, arm);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.32, 0.32), goldMat);
    bridge.position.y = 0.6;
    root.add(bridge);

    return { object: root };
  }
};
