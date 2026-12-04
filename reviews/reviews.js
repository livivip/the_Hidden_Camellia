const CONFIG = {
    folder: "images/",
    total: 6,
    imageW: 1366,     // pixel size of your page images (all 12 should match)
    imageH: 1654,
    ratingGif: "images/community_rating.gif",   
    closeHref: "../index.html?scene=computer_room",
  
    // names shown in the nav bar, in order. CHANGE places 2 to 6 to the real names.
    names: [
      "Spear and Shield",
      "Pasta My Soul",
      "Girlish Toy Store",
      "Pup and Pour",
      "Sunken City Comics",
      "The Inciting Incident"
    ],
  
    // Nav buttons, in image pixels. The stars sit at slightly different heights
    // in the normal and boogle versions, so each has its own list
    nav: {
      x: 890,
      width: 330,
      height: 54,
      normal: [859, 928, 996, 1054, 1125, 1205],
      boogle: [843, 911, 977, 1034, 1104, 1182]
    }
  };
  
  const pageImg   = document.getElementById("pageImg");
  const navBox    = document.getElementById("nav");
  const ratingBtn = document.getElementById("ratingBtn");
  const ratingImg = document.getElementById("ratingImg");
  const closeBtn  = document.getElementById("closeBtn");
  
  let current = 1;          // 1 to 6
  let version = "normal";   // "normal" or "boogle"
  
  ratingImg.src = CONFIG.ratingGif;
  
  // Preload every page in both versions
  for (let n = 1; n <= CONFIG.total; n++) {
    ["normal", "boogle"].forEach(v => {
      new Image().src = `${CONFIG.folder}page${n}_${v}.png`;
    });
  }
  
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
    pageImg.src = `${CONFIG.folder}page${current}_${version}.png`;
  
    navBtns.forEach((b, i) => {
      const centerY = CONFIG.nav[version][i];
      b.style.top = ((centerY - CONFIG.nav.height / 2) / CONFIG.imageH * 100) + "%";
      b.classList.toggle("current", i + 1 === current);
    });
  }
  
  // community rating GIF switches boogle <-> normal !! important
  ratingBtn.addEventListener("click", () => {
    version = version === "normal" ? "boogle" : "normal";
    showPage();
  });
  
  // X in the corner goes back to the computer room
  closeBtn.addEventListener("click", () => {
    try { sessionStorage.setItem("scene", "computer_room"); } catch (e) {}
    window.location.href = CONFIG.closeHref;
  });
  
  showPage();