// Carga de modelos 3D (.glb / .gltf). El cargador solo se descarga si algún efecto lo usa.

let loaderPromise;

function getLoader() {
  loaderPromise ??= import("three/addons/loaders/GLTFLoader.js").then(({ GLTFLoader }) => new GLTFLoader());
  return loaderPromise;
}

export async function loadModel(url) {
  const loader = await getLoader();
  const gltf = await loader.loadAsync(url);
  return gltf.scene;
}
