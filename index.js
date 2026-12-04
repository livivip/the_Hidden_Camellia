const scenes = [
  { name: "dialogue1",     image: "images/dialogue1.PNG" },
  { name: "dialogue2",     image: "images/dialogue2.PNG" },
  { name: "computer_room", image: "images/computer_room.PNG" },
  { name: "computer",      image: "images/computer.PNG" }
];

let current = 0;

const stage       = document.getElementById("stage");
const sceneEl     = document.getElementById("scene");
const nextBtn     = document.getElementById("nextBtn");
const notebook    = document.getElementById("notebook");
const computer    = document.getElementById("computer");
const researchBtn = document.getElementById("researchBtn");
const journalLink = document.getElementById("journalLink");

function sceneIndex(name) {
  return scenes.findIndex(s => s.name === name);
}

// Size the stage to the real image's proportions whenever a scene loads
sceneEl.addEventListener("load", () => {
  stage.style.setProperty("--ratio", sceneEl.naturalWidth / sceneEl.naturalHeight);
});

// Preload every scene so switching is instant
scenes.forEach(s => { new Image().src = s.image; });

function showScene() {
  const scene = scenes[current];
  sceneEl.src = scene.image;

  // Each clickable thing only exists on its own scene
  nextBtn.classList.toggle("hidden", scene.name !== "dialogue1");
  notebook.classList.toggle("hidden", scene.name !== "dialogue2");
  computer.classList.toggle("hidden", scene.name !== "computer_room");
  researchBtn.classList.toggle("hidden", scene.name !== "computer");
  journalLink.classList.toggle("hidden", scene.name !== "computer");
}

nextBtn.addEventListener("click", () => {
  current = sceneIndex("dialogue2");
  showScene();
});

computer.addEventListener("click", () => {
  current = sceneIndex("computer");
  showScene();
});

// coming back from the journal or reviews --> start on the scene they asked for
const params = new URLSearchParams(window.location.search);
let startName = params.get("scene");

try {
  const saved = sessionStorage.getItem("scene");
  if (saved) {
    startName = saved;
    sessionStorage.removeItem("scene");   // so a normal refresh starts at dialogue1
  }
} catch (e) {}

if (startName && sceneIndex(startName) !== -1) {
  current = sceneIndex(startName);
}

showScene();