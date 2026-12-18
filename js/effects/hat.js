// Gorro de Papá Noel. Efecto pegado a la cara; excluyente con los cuernos de reno.

import * as THREE from "three";

export default {
  id: "gorro",
  label: "Gorro",
  icon: "🎅",
  anchor: "face",
  defaultOn: false,
  exclusiveGroup: "gorros",
  tune: { y: 0, z: 0, scale: 1 },

  create() {
    const red = new THREE.MeshStandardMaterial({ color: 0xc62f2f, roughness: 0.7 });
    const white = new THREE.MeshStandardMaterial({ color: 0xf6f8fb, roughness: 0.9 });

    // "pivot" es el borde del gorro sobre la frente; inclinado hacia atrás y un poco de lado
    const pivot = new THREE.Group();
    pivot.position.set(0, 16.0, -0.8);
    pivot.rotation.set(0.32, 0, 0.12);

    const brim = new THREE.Mesh(new THREE.TorusGeometry(6.3, 1.2, 12, 40), white);
    brim.rotation.x = Math.PI / 2;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(6.2, 11, 32), red);
    cone.position.y = 5.4;
    const pompom = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 16), white);
    pompom.position.y = 11.3;

    pivot.add(brim, cone, pompom);
    return { object: pivot };
  }
};
