// Interfaz: interruptores de efectos, panel de ajuste y avisos.

let toastTimer;

export function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.style.display = "none"), 3200);
}

export function createUI(manager) {
  const $ = (id) => document.getElementById(id);
  const controls = $("controls"), effectsBox = $("effects");
  const panel = $("panel"), tuneBtn = $("tuneBtn"), tuneTarget = $("tuneTarget");
  const sliders = { y: $("tuneY"), z: $("tuneZ"), scale: $("tuneScale") };
  const readout = $("tuneReadout"), tuneReset = $("tuneReset");
  const chips = new Map();

  // Interruptores (se crean una vez y luego solo se actualiza su estado)
  for (const item of manager.list()) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = (item.icon ? item.icon + " " : "") + item.label;
    if (!item.available) {
      b.disabled = true;
      b.title = "No se pudo cargar este efecto (mira la consola del navegador)";
    }
    b.addEventListener("click", () => manager.setEnabled(item.id, b.getAttribute("aria-pressed") !== "true"));
    effectsBox.appendChild(b);
    chips.set(item.id, b);
  }

  // Selector del panel de ajuste: solo los efectos que van pegados a la cara
  const tunables = manager.list().filter((i) => i.tunable && i.available);
  for (const item of tunables) {
    const o = document.createElement("option");
    o.value = item.id;
    o.textContent = item.label;
    tuneTarget.appendChild(o);
  }

  function refresh() {
    for (const item of manager.list()) {
      chips.get(item.id).setAttribute("aria-pressed", String(item.enabled));
    }
    refreshTune();
  }

  function refreshTune() {
    const id = tuneTarget.value;
    if (!id) { readout.textContent = ""; return; }
    const t = manager.getTune(id);
    sliders.y.value = t.y;
    sliders.z.value = t.z;
    sliders.scale.value = t.scale;
    readout.textContent =
      `y: ${t.y.toFixed(1)} · z: ${t.z.toFixed(1)} · scale: ${t.scale.toFixed(2)}  (se copia en «tune» del archivo del efecto)`;
  }

  tuneTarget.addEventListener("change", refreshTune);
  for (const [key, el] of Object.entries(sliders)) {
    el.addEventListener("input", () => manager.setTune(tuneTarget.value, { [key]: Number(el.value) }));
  }
  tuneReset.addEventListener("click", () => manager.resetTune(tuneTarget.value));
  tuneBtn.addEventListener("click", () => {
    const open = !panel.classList.contains("open");
    if (open) {
      const enabledFirst = tunables.find((i) => manager.isEnabled(i.id));
      if (!tuneTarget.value && enabledFirst) tuneTarget.value = enabledFirst.id;
      else if (enabledFirst && !manager.isEnabled(tuneTarget.value)) tuneTarget.value = enabledFirst.id;
      refreshTune();
    }
    panel.classList.toggle("open", open);
    tuneBtn.setAttribute("aria-expanded", String(open));
  });
  if (!tunables.length) tuneBtn.style.display = "none";

  manager.onChange(refresh);
  refresh();

  return {
    show() { controls.classList.add("visible"); }
  };
}
