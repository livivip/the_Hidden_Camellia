const scenes = [
  { name: "dialogue1",     image: "images/dialogue1.PNG" },
  { name: "dialogue2",     image: "images/dialogue2.PNG" },
  { name: "computer_room", image: "images/computer_room.png" }
];

let current = 0;

const stage    = document.getElementById("stage");
const sceneEl  = document.getElementById("scene");
const nextBtn  = document.getElementById("nextBtn");
const notebook = document.getElementById("notebook");

// Size the stage to the real image's proportions whenever a scene loads
sceneEl.addEventListener("load", () => {
  stage.style.setProperty("--ratio", sceneEl.naturalWidth / sceneEl.naturalHeight);
});

// Preload every scene so switching is instant
scenes.forEach(s => { new Image().src = s.image; });

function showScene() {
  const scene = scenes[current];
  sceneEl.src = scene.image;

  // Next button only on dialogue1, notebook only on dialogue2
  nextBtn.classList.toggle("hidden", scene.name !== "dialogue1");
  notebook.classList.toggle("hidden", scene.name !== "dialogue2");
}

nextBtn.addEventListener("click", () => {
  current = 1;   // dialogue1 -> dialogue2
  showScene();
});

// Coming back from the journal: go straight to the computer room
const params = new URLSearchParams(window.location.search);
let backFromJournal = params.get("scene") === "computer_room";

try {
  if (sessionStorage.getItem("scene") === "computer_room") {
    backFromJournal = true;
    sessionStorage.removeItem("scene");   // so a normal refresh starts at dialogue1
  }
} catch (e) {}

if (backFromJournal) {
  current = scenes.findIndex(s => s.name === "computer_room");
}

showScene();

console.log("starting scene:", scenes[current].name, window.location.href);