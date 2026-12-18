// Gestor de efectos: crea cada efecto, lo monta en la escena y controla si está activado.
//
// Un efecto es un objeto con esta forma (ver js/effects/_plantilla.js):
//   { id, label, icon?, anchor: "face" | "scene", defaultOn?, exclusiveGroup?, tune?,
//     create(ctx) -> { object: Object3D, update?(frame) }  (puede devolver una promesa) }

import * as THREE from "three";

export async function createEffectsManager(definitions, ctx) {
  const items = new Map();
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());

  for (const def of definitions) {
    if (!def || !def.id || !def.label || typeof def.create !== "function") {
      console.warn("Efecto ignorado: le faltan id, label o create()", def);
      continue;
    }
    if (items.has(def.id)) {
      console.warn(`Efecto ignorado: el id "${def.id}" está repetido`);
      continue;
    }
    const baseTune = { y: 0, z: 0, scale: 1, ...(def.tune || {}) };
    items.set(def.id, {
      def,
      id: def.id,
      label: def.label,
      icon: def.icon || "",
      anchor: def.anchor === "scene" ? "scene" : "face",
      group: def.exclusiveGroup || null,
      enabled: false,
      available: false,
      error: null,
      baseTune,
      tune: { ...baseTune },
      holder: new THREE.Group(),
      inst: null
    });
    items.get(def.id).holder.name = `efecto:${def.id}`; // nombre visible al depurar la escena
  }

  function applyTune(item) {
    if (item.anchor !== "face") return;
    item.holder.position.set(0, item.tune.y, item.tune.z);
    item.holder.scale.setScalar(item.tune.scale);
  }

  // Crear todos los efectos en paralelo (los de modelo 3D esperan a que se descargue el archivo)
  await Promise.all(
    [...items.values()].map(async (item) => {
      try {
        const res = await item.def.create(ctx);
        const inst = res && res.isObject3D ? { object: res } : res;
        if (!inst || !inst.object) throw new Error("create() debe devolver { object }");
        item.inst = inst;
        item.holder.add(inst.object);
        item.holder.visible = false;
        (item.anchor === "face" ? ctx.head : ctx.scene).add(item.holder);
        applyTune(item);
        item.available = true;
      } catch (e) {
        item.error = e;
        console.error(`No se pudo crear el efecto "${item.id}"`, e);
      }
    })
  );

  const manager = {
    list() {
      return [...items.values()].map((i) => ({
        id: i.id,
        label: i.label,
        icon: i.icon,
        anchor: i.anchor,
        tunable: i.anchor === "face",
        enabled: i.enabled,
        available: i.available
      }));
    },

    isEnabled: (id) => !!items.get(id)?.enabled,

    setEnabled(id, on) {
      const item = items.get(id);
      if (!item || !item.available || item.enabled === on) return;
      if (on && item.group) {
        for (const other of items.values()) {
          if (other !== item && other.group === item.group && other.enabled) {
            other.enabled = false;
            other.holder.visible = false;
          }
        }
      }
      item.enabled = on;
      item.holder.visible = on;
      emit();
    },

    getTune: (id) => ({ ...items.get(id).tune }),

    setTune(id, patch) {
      const item = items.get(id);
      if (!item) return;
      Object.assign(item.tune, patch);
      applyTune(item);
      emit();
    },

    resetTune(id) {
      const item = items.get(id);
      if (!item) return;
      item.tune = { ...item.baseTune };
      applyTune(item);
      emit();
    },

    update(frame) {
      for (const item of items.values()) {
        if (!item.enabled || !item.inst.update) continue;
        try {
          item.inst.update(frame);
        } catch (e) {
          console.error(`El efecto "${item.id}" falló y se ha desactivado`, e);
          item.enabled = false;
          item.holder.visible = false;
          emit();
          ctx.notify(`El efecto «${item.label}» ha fallado y se ha desactivado.`);
        }
      }
    },

    onChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  // Estado inicial
  for (const item of items.values()) {
    if (item.available && item.def.defaultOn) manager.setEnabled(item.id, true);
  }
  return manager;
}
