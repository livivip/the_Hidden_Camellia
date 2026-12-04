const CONFIG = {
    // one entry per page: flat and flicked
    pages: [
      { flat: "images/page1_flat.png", flick: "images/page1_flick.png" },
      { flat: "images/page2_flat.png", flick: "images/page2_flick.png" },
      { flat: "images/page3_flat.png", flick: "images/page3_flick.png" },
      { flat: "images/page4_flat.png", flick: "images/page4_flick.png", fade: true }, // fades into page 5
      { flat: "images/page5_flat.PNG" } // last page doesn't have a flick
    ],
    flipGif: "images/rightpage.GIF", 
    flipDurationMs: 930,             // a little under one full GIF loop (12 frames x 80ms)
    hoverDelayMs: 500,             
    fadeMs: 800,                   
    aspectRatio: 4 / 3,
  
    bubble: {
      src: "images/speechbubble.png",
      page: 5,          // which page it appears on (1 = first page) --> so this can also be changed after 
      delayMs: 2000,    // wait after the page shows before it appears
      fadeMs: 600,      
      widthPct: 40      // bubble width as a % of the page width
    },
  
    button: {
      label: "Go back to room",
      href: "../index.html?scene=computer_room", // where the button goes: CHANGE THIS to your room page
      delayMs: 1000          // wait after the bubble has finished fading in
    }
  };
  
  const book   = document.getElementById("book");
  const pageEl = document.getElementById("page");
  let   flipEl = document.getElementById("flip");
  const corner = document.getElementById("corner");
  
  let hovering = false;
  let index = 0;
  let hoverTimer = null;
  let flicked = false;
  let flipping = false;
  
  // Use the real page image's proportions for the book size
  book.style.setProperty("--ratio", CONFIG.aspectRatio);
  const probe = new Image();
  probe.onload = () => {
    book.style.setProperty("--ratio", probe.naturalWidth / probe.naturalHeight);
  };
  probe.src = CONFIG.pages[0].flat;
  
  // Preload the page images and the bubble (NOT the GIF, or it can start mid-loop)
  [CONFIG.bubble.src, ...CONFIG.pages.flatMap(p => [p.flat, p.flick].filter(Boolean))]
    .forEach(src => { new Image().src = src; });
  
  // Speech bubble
  const bubbleEl = new Image();
  bubbleEl.id = "bubble";
  bubbleEl.alt = "";
  bubbleEl.src = CONFIG.bubble.src;
  bubbleEl.style.width = CONFIG.bubble.widthPct + "%";
  bubbleEl.style.transition = "opacity " + CONFIG.bubble.fadeMs + "ms ease";
  book.appendChild(bubbleEl);
  
  // "Go back to room" button
  const backBtn = document.createElement("a");
  backBtn.id = "backBtn";
  backBtn.textContent = CONFIG.button.label;
  backBtn.href = CONFIG.button.href;
  book.appendChild(backBtn);
  
  let bubbleTimer = null;
  let buttonTimer = null;
  
  function updateBubble() {
    clearTimeout(bubbleTimer);
    clearTimeout(buttonTimer);
  
    if (index === CONFIG.bubble.page - 1) {
      bubbleTimer = setTimeout(() => {
        bubbleEl.style.opacity = "1";
        // button appears after the bubble has finished fading in
        buttonTimer = setTimeout(() => {
          backBtn.classList.add("show");
        }, CONFIG.bubble.fadeMs + CONFIG.button.delayMs);
      }, CONFIG.bubble.delayMs);
    } else {
      bubbleEl.style.opacity = "0";
      backBtn.classList.remove("show");
    }
  }
  
  // Pages
  function hasNext() {
    return index < CONFIG.pages.length - 1 && !!CONFIG.pages[index].flick;
  }
  
  function showFlat() {
    pageEl.src = CONFIG.pages[index].flat;
    flicked = false;
    corner.classList.remove("active");
  }
  
  function showFlick() {
    if (!hasNext() || flipping) return;
    pageEl.src = CONFIG.pages[index].flick;
    flicked = true;
    corner.classList.add("active");
  }
  
  function endTransition() {
    flipping = false;
    updateBubble();
    // cursor is still in the corner, so start the hover timer again
    if (hovering && hasNext()) {
      hoverTimer = setTimeout(showFlick, CONFIG.hoverDelayMs);
    }
  }
  
  function fadeToNext() {
    const next = new Image();
    next.alt = "";
    next.style.opacity = "0";
    next.style.transition = "opacity " + CONFIG.fadeMs + "ms ease";
  
    next.onload = () => {
      book.appendChild(next);          // sits on top of the current page
      next.getBoundingClientRect();    // forces the browser to register opacity 0 first
      next.style.opacity = "1";
  
      setTimeout(() => {
        index++;
        showFlat();
        requestAnimationFrame(() => next.remove());
        endTransition();
      }, CONFIG.fadeMs);
    };
    next.onerror = () => { index++; showFlat(); endTransition(); };
  
    next.src = CONFIG.pages[index + 1].flat;
  }
  
  corner.addEventListener("mouseenter", () => {
    hovering = true;
    if (!hasNext() || flipping || flicked) return;
    hoverTimer = setTimeout(showFlick, CONFIG.hoverDelayMs);
  });
  
  corner.addEventListener("mouseleave", () => {
    hovering = false;
    clearTimeout(hoverTimer);
    if (flicked && !flipping) showFlat();
  });
  
  corner.addEventListener("click", () => {
    if (!flicked || flipping || !hasNext()) return;
    flipping = true;
    corner.classList.remove("active");
  
    // Fade instead of flip for pages marked fade: true
    if (CONFIG.pages[index].fade) {
      fadeToNext();
      return;
    }
  
    const fresh = new Image();
    fresh.id = "flip";
    fresh.alt = "";
  
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      index++;
      showFlat();
      pageEl.style.visibility = "visible";
      fresh.style.display = "none";
      endTransition();
    }
  
    // Start the timer only once the GIF is actually ready, so it can't drift
    fresh.onload = () => setTimeout(finish, CONFIG.flipDurationMs);
    fresh.onerror = () => {
      console.log("GIF failed to load:", fresh.src);
      finish();
    };
  
    // Unique URL so the GIF always starts from frame 1
    fresh.src = CONFIG.flipGif + "?t=" + Date.now();
    fresh.style.display = "block";
    flipEl.replaceWith(fresh);
    flipEl = fresh;
    pageEl.style.visibility = "hidden";
  });
  
  // Start with the flip GIF hidden and the first page showing
  flipEl.style.display = "none";
  flipEl.removeAttribute("src");

  // Leave a note for the room page, in case the ?scene= part gets lost
  backBtn.addEventListener("click", () => {
  try { sessionStorage.setItem("scene", "computer_room"); } catch (e) {}
});

  showFlat();
  updateBubble();