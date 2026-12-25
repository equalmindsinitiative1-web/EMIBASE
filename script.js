// ===== Equal Minds Initiative — site script =====
(function () {
  "use strict";

  // ===== SETTINGS — edit these =====
  // Your real donation page (must start with https://). Leave "" until you have one.
  const DONATION_URL = "";

  const PAGES = ["home", "about", "programs", "impact", "help", "volunteer", "donate"];
  const tabs = document.querySelector(".tabs");

  document.getElementById("year").textContent = String(new Date().getFullYear());

  // ----- Pages -----
  function show(name) {
    const page = PAGES.includes(name) ? name : "home";
    document.querySelectorAll("[data-page]").forEach((el) => {
      el.hidden = el.dataset.page !== page;
    });
    tabs.hidden = page === "home";
    tabs.querySelectorAll("a").forEach((a) => {
      if (a.dataset.nav === page) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo(0, 0);
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    const href = link && link.getAttribute("href");
    if (!href || href.charAt(0) !== "#") return;
    e.preventDefault();
    const name = href.slice(1);
    if (window.location.hash !== href) window.location.hash = name;
    show(name);
  });
  window.addEventListener("hashchange", () => show(window.location.hash.slice(1)));
  show(window.location.hash.slice(1));

  // ----- Donations -----
  const amounts = document.querySelectorAll(".amount");
  const donateBtn = document.getElementById("donateBtn");
  const note = document.getElementById("donateNote");
  let selected = 25;

  amounts.forEach((btn) =>
    btn.addEventListener("click", () => {
      selected = Number(btn.dataset.amount);
      amounts.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      donateBtn.textContent = `Donate $${selected}`;
      note.textContent = "";
    })
  );

  donateBtn.addEventListener("click", () => {
    // Only ever send people to your one trusted, HTTPS payment page.
    if (DONATION_URL.startsWith("https://")) {
      const url = new URL(DONATION_URL);
      url.searchParams.set("amount", String(selected));
      window.location.assign(url.toString());
    } else {
      note.textContent = "Thank you! Online donations are coming soon.";
    }
  });

  document.getElementById("supportBtn").addEventListener("click", () => {
    document.getElementById("gift").scrollIntoView({ behavior: "smooth", block: "center" });
  });
})();

// Falling snow overlay. Changes nothing else on the page.
(function () {
  "use strict";
  // Skip for visitors who have asked their device to reduce motion
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed", top: "0", left: "0",
    width: "100%", height: "100%",
    pointerEvents: "none", // clicks pass through to the site
     zIndex: "-1"
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  let w, h, flakes, last = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    // Number of flakes: lower the 140 or raise the 9 for lighter snow
    flakes = Array.from({ length: Math.min(140, Math.round(w / 9)) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 3 + Math.random() * 3.5, // size
      v: 18 + Math.random() * 35,   // fall speed
      p: Math.random() * 7          // sway offset
    }));
  }

  function draw(time) {
    const step = Math.min((time - last) / 1000, 0.05);
    last = time;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#3D8EE0"; ctx.lineWidth = 1.5; // darker, thicker edge
    for (const f of flakes) {
      f.y += f.v * step;
      f.x += Math.sin(time / 1200 + f.p) * 12 * step;
      if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
      ctx.beginPath();
      const span = h + 10;
      const y = (((f.y - window.scrollY) % span) + span) % span - 5; // moves with scrolling
      ctx.arc(f.x, y, f.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);
})();

// Snow that gradually piles up on the puzzle pieces
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const NS = "http://www.w3.org/2000/svg";
  const piles = Array.from(
    document.querySelectorAll(".menu svg path, .steps svg path, .piece svg path")
  ).map((path) => ({ path, bins: null }));

  // Where the interlocking grids overlap, only the top row is open to the sky
  function exposed(svg) {
    const grid = svg.closest(".menu, .pieces");
    if (!grid || window.innerWidth <= 700) return true;
    return svg.getBoundingClientRect().top - grid.querySelector("svg").getBoundingClientRect().top < 40;
  }

  function setup(pile) {
    const path = pile.path;
    const s = path.ownerSVGElement.viewBox.baseVal.width / 268; // scale for large pieces
    const size = 4 * s, top = new Map(), length = path.getTotalLength();
    for (let l = 0; l <= length; l += 2 * s) {
      const p = path.getPointAtLength(l), i = Math.round(p.x / size);
      if (!top.has(i) || p.y < top.get(i)) top.set(i, p.y);
    }
    const bins = Array.from(top.keys()).sort((a, b) => a - b)
      .map((i) => ({ x: i * size, y: top.get(i), d: 0 }));
    bins.forEach((b, i) => {
      const a = bins[i - 1] || b, c = bins[i + 1] || b;
      // Snow slides off steep slopes and settles on flat spots
      const slope = Math.abs(c.y - a.y) / (2 * size);
      b.hold = Math.max(0, 1 - slope / 1.5);
      b.max = 15 * s * b.hold * (0.7 + Math.random() * 0.3);
    });
    const snow = document.createElementNS(NS, "path");
    snow.style.cssText = "fill:#fff;stroke:#9CC8F5;stroke-width:1.5;vector-effect:non-scaling-stroke;pointer-events:none";
    path.after(snow); // inside the same group, so it moves with the piece
    Object.assign(pile, { bins, snow, s });
  }

  function grow(pile) {
    const { bins, snow, s } = pile;
    for (let n = 0; n < 6; n++) {
      const i = Math.floor(Math.random() * bins.length), amount = Math.random() * 2.5 * s;
      [0.15, 0.6, 1, 0.6, 0.15].forEach((weight, k) => {
        const b = bins[i + k - 2];
        if (b) b.d = Math.min(b.max, b.d + amount * weight * b.hold);
      });
    }
    let d = "", run = [];
    const flush = () => {
      if (run.length > 2) {
        const upper = run.map((b, i) => {
          const a = run[i - 1], c = run[i + 1];
          const depth = a && c ? (a.d + 2 * b.d + c.d) / 4 : b.d * 0.3; // soft edges
          return b.x + " " + (b.y - depth);
        });
        const lower = run.map((b) => b.x + " " + (b.y + s)).reverse();
        d += "M" + upper.join("L") + "L" + lower.join("L") + "Z";
      }
      run = [];
    };
    bins.forEach((b) => {
      const prev = run[run.length - 1];
      if (prev && Math.abs(b.y - prev.y) > 12 * s) flush();
      if (b.d > 0.8 * s) run.push(b); else flush();
    });
    flush();
    snow.setAttribute("d", d);
  }

  setInterval(() => {
    if (document.hidden) return;
    piles.forEach((pile) => {
      const svg = pile.path.ownerSVGElement;
      if (!svg.getBoundingClientRect().width) return; // page not showing
      if (!pile.bins) setup(pile);
      const open = exposed(svg);
      pile.snow.style.display = open ? "" : "none";
      if (open) grow(pile);
    });
  }, 150);
})();
