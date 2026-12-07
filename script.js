const fileInput = document.getElementById("file-input");
const chooseBtn = document.getElementById("choose-btn");
const previewImg = document.getElementById("preview-img");
const filterButtons = document.querySelectorAll(".filter-btn");
const filterNameEl = document.getElementById("filter-name");
const filterValueEl = document.getElementById("filter-value");
const slider = document.getElementById("filter-slider");
const resetBtn = document.getElementById("reset-btn");
const saveBtn = document.getElementById("save-btn");

const rotateLeftBtn = document.getElementById("rotate-left");
const rotateRightBtn = document.getElementById("rotate-right");
const flipHBtn = document.getElementById("flip-h");
const flipVBtn = document.getElementById("flip-v");

const filterLabels = {
  brightness: "Яркость",
  saturation: "Насыщенность",
  inversion: "Инверсия",
  grayscale: "Ч/Б",
};

const activeClasses = ["active", "bg-blue-600", "text-white", "border-blue-600"];
const inactiveClasses = ["bg-white", "border-gray-300", "hover:bg-gray-100"];

let state = {
  activeFilter: "brightness",
  brightness: 100,
  saturation: 100,
  inversion: 0,
  grayscale: 0,
  rotate: 0,
  flipHorizontal: 1,
  flipVertical: 1,
};

function applyChanges() {
  previewImg.style.filter = `
    brightness(${state.brightness}%)
    saturate(${state.saturation}%)
    invert(${state.inversion}%)
    grayscale(${state.grayscale}%)
  `;
  previewImg.style.transform = `
    rotate(${state.rotate}deg)
    scale(${state.flipHorizontal}, ${state.flipVertical})
  `;
}

function syncSliderToActiveFilter() {
  const key = state.activeFilter;
  const maxVal = key === "brightness" || key === "saturation" ? 200 : 100;
  slider.max = maxVal;
  slider.value = state[key];
  filterNameEl.textContent = filterLabels[key];
  filterValueEl.textContent = `${state[key]}%`;
}

chooseBtn.addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) return;
  previewImg.src = URL.createObjectURL(file);
  resetState();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const prevActive = document.querySelector(".filter-btn.active");
    prevActive.classList.remove(...activeClasses);
    prevActive.classList.add(...inactiveClasses);

    btn.classList.remove(...inactiveClasses);
    btn.classList.add(...activeClasses);

    state.activeFilter = btn.dataset.filter;
    syncSliderToActiveFilter();
  });
});

slider.addEventListener("input", () => {
  const val = Number(slider.value);
  state[state.activeFilter] = val;
  filterValueEl.textContent = `${val}%`;
  applyChanges();
});

rotateLeftBtn.addEventListener("click", () => {
  state.rotate -= 90;
  applyChanges();
});

rotateRightBtn.addEventListener("click", () => {
  state.rotate += 90;
  applyChanges();
});

flipHBtn.addEventListener("click", () => {
  state.flipHorizontal *= -1;
  applyChanges();
});

flipVBtn.addEventListener("click", () => {
  state.flipVertical *= -1;
  applyChanges();
});

function resetState() {
  state = {
    activeFilter: state.activeFilter,
    brightness: 100,
    saturation: 100,
    inversion: 0,
    grayscale: 0,
    rotate: 0,
    flipHorizontal: 1,
    flipVertical: 1,
  };
  syncSliderToActiveFilter();
  applyChanges();
}

resetBtn.addEventListener("click", resetState);

saveBtn.addEventListener("click", () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  const radians = (state.rotate * Math.PI) / 180;
  const sin = Math.abs(Math.sin(radians));
  const cos = Math.abs(Math.cos(radians));

  const w = previewImg.naturalWidth;
  const h = previewImg.naturalHeight;
  canvas.width = w * cos + h * sin;
  canvas.height = w * sin + h * cos;

  ctx.filter = `
    brightness(${state.brightness}%)
    saturate(${state.saturation}%)
    invert(${state.inversion}%)
    grayscale(${state.grayscale}%)
  `;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(radians);
  ctx.scale(state.flipHorizontal, state.flipVertical);
  ctx.drawImage(previewImg, -w / 2, -h / 2, w, h);

  const link = document.createElement("a");
  link.download = "edited-image.png";
  link.href = canvas.toDataURL();
  link.click();
});

syncSliderToActiveFilter();
applyChanges();