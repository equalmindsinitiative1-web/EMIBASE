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
