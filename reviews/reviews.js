const CONFIG = {
    folder: "images/",
    total: 6,
    imageW: 1366,     // pixel size of your page images (all 12 should match)
    imageH: 1654,
    ratingGif: "images/community_rating.gif",   
    closeHref: "../index.html?scene=computer",
    errorImage: "images/errorpage.png",
  
    // names shown in the nav bar, in order
    names: [
      "Spear and Shield",
      "Pasta My Soul",
      "Girlish Toy Store",
      "Pup and Pour",
      "Sunken City Comics",
      "The Inciting Incident"
    ],
  
    // in the normal and boogle versions, so each has its own list.
  nav: {
    x: 890,
    width: 330,
    height: 54,
    normal: [859, 928, 996, 1054, 1125, 1205],
    boogle: [843, 911, 977, 1034, 1104, 1182]
  },

  // Links inside the page art that open the error page (image pixels).
  // Format: page number -> version -> { x, y, w, h }
  links: {
    6: { normal: { x: 400, y: 1498, w: 422, h: 32 } }
    // if the boogle version also has the link, add: boogle: { x: ..., y: ..., w: ..., h: ... }
  }
};

const stage     = document.getElementById("stage");
const pageImg   = document.getElementById("pageImg");
const navBox    = document.getElementById("nav");
const ratingBtn = document.getElementById("ratingBtn");
const ratingImg = document.getElementById("ratingImg");
const closeBtn  = document.getElementById("closeBtn");
const linkBtn   = document.getElementById("linkBtn");
const errorBack = document.getElementById("errorBack");

let current = 1;          // 1 to 6
let version = "normal";   // "normal" or "boogle"
let savedScroll = 0;      // where the player was before opening the error page

ratingImg.src = CONFIG.ratingGif;

// Preload every page in both versions, plus the error page
for (let n = 1; n <= CONFIG.total; n++) {
  ["normal", "boogle"].forEach(v => {
    new Image().src = `${CONFIG.folder}page${n}_${v}.png`;
  });
}
new Image().src = CONFIG.errorImage;

// The error page may be a different size, so match the stage to it while it shows
pageImg.addEventListener("load", () => {
  if (stage.classList.contains("error")) {
    stage.style.setProperty("--ratio", pageImg.naturalWidth / pageImg.naturalHeight);
  }
});

// Build the six nav buttons, each showing its place name
const navBtns = [];
for (let i = 0; i < CONFIG.total; i++) {
  const b = document.createElement("button");
  b.className = "navBtn";
  b.textContent = CONFIG.names[i];
  b.style.left   = (CONFIG.nav.x / CONFIG.imageW * 100) + "%";
  b.style.width  = (CONFIG.nav.width / CONFIG.imageW * 100) + "%";
  b.style.height = (CONFIG.nav.height / CONFIG.imageH * 100) + "%";
  b.addEventListener("click", () => {
    current = i + 1;
    showPage();
  });
  navBox.appendChild(b);
  navBtns.push(b);
}

function showPage() {
  stage.classList.remove("error");
  stage.style.setProperty("--ratio", CONFIG.imageW + " / " + CONFIG.imageH);
  pageImg.src = `${CONFIG.folder}page${current}_${version}.png`;

  navBtns.forEach((b, i) => {
    const centerY = CONFIG.nav[version][i];
    b.style.top = ((centerY - CONFIG.nav.height / 2) / CONFIG.imageH * 100) + "%";
    b.classList.toggle("current", i + 1 === current);
  });

  // Show the link hotspot only if this page + version has one
  const link = (CONFIG.links[current] || {})[version];
  if (link) {
    linkBtn.style.left   = (link.x / CONFIG.imageW * 100) + "%";
    linkBtn.style.top    = (link.y / CONFIG.imageH * 100) + "%";
    linkBtn.style.width  = (link.w / CONFIG.imageW * 100) + "%";
    linkBtn.style.height = (link.h / CONFIG.imageH * 100) + "%";
    linkBtn.classList.remove("hidden");
  } else {
    linkBtn.classList.add("hidden");
  }
}

function showError() {
  savedScroll = window.scrollY;
  stage.classList.add("error");
  pageImg.src = CONFIG.errorImage;
  window.scrollTo(0, 0);
}

linkBtn.addEventListener("click", showError);

errorBack.addEventListener("click", () => {
  showPage();
  window.scrollTo(0, savedScroll);   // back to where the link was
});

// Community rating GIF switches boogle <-> normal
ratingBtn.addEventListener("click", () => {
  version = version === "normal" ? "boogle" : "normal";
  showPage();
});

// X in the corner goes back to the computer screen
closeBtn.addEventListener("click", () => {
  try { sessionStorage.setItem("scene", "computer"); } catch (e) {}
  window.location.href = CONFIG.closeHref;
});

showPage();