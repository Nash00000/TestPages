// Reno: nariz roja y cuernos. Efecto pegado a la cara; excluyente con el gorro.

import * as THREE from "three";

// Una rama = cilindro con la base en el origen y apuntando hacia +Y
function branch(length, radiusTop, radiusBottom, material) {
  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 10);
  geo.translate(0, length / 2, 0);
  return new THREE.Mesh(geo, material);
}

function antler(side, material) {
  const g = new THREE.Group();
  g.add(branch(8, 0.3, 0.45, material));
  for (const [height, length, angle] of [[3, 3.6, 0.9], [5.6, 3, 0.8]]) {
    const tine = branch(length, 0.2, 0.32, material);
    tine.position.y = height;
    tine.rotation.z = -side * angle;
    g.add(tine);
  }
  g.position.set(side * 4.2, 12.4, -2.2);
  g.rotation.set(-0.15, 0, -side * 0.45); // hacia fuera y un poco hacia atrás
  return g;
}

export default {
  id: "reno",
  label: "Reno",
  icon: "🦌",
  anchor: "face",
  defaultOn: false,
  exclusiveGroup: "tocado",
  tune: { y: 0, z: 0, scale: 1 },

  create() {
    const root = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a2b, roughness: 0.8 });
    const nose = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 24, 16),
      new THREE.MeshStandardMaterial({ color: 0xe0201f, emissive: 0x550000, roughness: 0.3 })
    );
    nose.position.set(0, 0.6, 7.6); // punta de la nariz
    root.add(nose, antler(-1, wood), antler(1, wood));
    return { object: root };
  }
};
