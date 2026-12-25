/* =========================================================
   Website Enhancements: Hero Dashboard, Top Nav, Search,
   Image Lightbox, Progress Export/Import, Offline SW
   ========================================================= */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const VIEWS = ["hm", "qz", "mk", "lb", "sq", "fm"];
  const visible = (id) => {
    const el = $(id);
    return el && getComputedStyle(el).display !== "none";
  };

  function syncNav() {
    const active =
      visible("mk") ? "nav-mocks" :
      visible("lb") ? "nav-sandbox" :
      visible("sq") ? "nav-interactive" :
      visible("fm") ? "nav-formulas" :
      visible("hm") ? "nav-home" : "";
    ["nav-home", "nav-mocks", "nav-sandbox", "nav-interactive", "nav-formulas"].forEach((id) => {
      const btn = $(id);
      if (btn) btn.classList.toggle("active", id === active);
    });
  }

  function clickHiddenBtn(id) {
    const b = $(id);
    if (b) b.click();
    syncNav();
  }

  // Keep theme-color meta synced with the new light/dark palette
  const origSyncTheme = () => {
    const t = document.documentElement.getAttribute("data-theme");
    const dark = t === "dark" || (!t && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", dark ? "#09121B" : "#F2F7FB");
  };
  const thBtn = $("th");
  if (thBtn) thBtn.addEventListener("click", () => setTimeout(origSyncTheme, 0));
  origSyncTheme();

  // Top navigation wiring
  const goHome = () => {
    ["lb", "sq", "fm", "mk", "qz"].forEach((id) => {
      const el = $(id);
      if (el) el.style.display = "none";
    });
    if (window.home) window.home();
    syncNav();
  };

  if ($("brand-home")) $("brand-home").onclick = goHome;
  if ($("nav-home")) $("nav-home").onclick = goHome;
  if ($("nav-mocks")) $("nav-mocks").onclick = () => {
    goHome();
    const card = $("open-mocks-card");
    if (card) card.click();
    syncNav();
  };
  if ($("nav-sandbox")) $("nav-sandbox").onclick = () => clickHiddenBtn("lb-open");
  if ($("nav-interactive")) $("nav-interactive").onclick = () => clickHiddenBtn("sq-open");
  if ($("nav-formulas")) $("nav-formulas").onclick = () => clickHiddenBtn("fm-open");

  // Enhance home() with modern Hero Banner + Readiness Panel + Blueprint Strip
  const prevHome = window.home;
  window.home = function () {
    prevHome.apply(this, arguments);
    const hm = $("hm");
    if (!hm) return;

    const D = window.SPI_DATA || { qs: [], topics: [] };
    const totalBank = D.qs.length;
    let pg = {};
    try { pg = JSON.parse(localStorage.getItem("spi-progress") || "{}"); } catch (e) {}
    const res = pg.res || {};
    let correct = 0, wrong = 0;
    Object.values(res).forEach((v) => {
      if (v === "c") correct++;
      else if (v === "w") wrong++;
    });
    const answered = correct + wrong;
    const accuracy = answered ? Math.round((correct / answered) * 100) : 0;
    const coverage = totalBank ? Math.round((answered / totalBank) * 100) : 0;

    let mocksCompleted = 0;
    try {
      const ms = JSON.parse(localStorage.getItem("spi-mocks-v4") || "{}");
      mocksCompleted = Object.values(ms).filter((m) => m && m.submitted).length;
    } catch (e) {}

    const ixN = window.IXQ ? window.IXQ.count : 0;
    const fN = window.FQ ? window.FQ.count : 0;
    const grandTotal = totalBank + ixN + fN;

    // Remove raw intro paragraph since hero replaces it cleanly
    const rawIntro = hm.querySelector(":scope > p.sub");
    if (rawIntro) rawIntro.remove();

    const hero = document.createElement("section");
    hero.className = "hero-banner";
    hero.innerHTML = `
      <div class="hero-copy">
        <h1>SPI Exam Preparation Lab</h1>
        <p>Master Sonography Principles &amp; Instrumentation with <b>${grandTotal.toLocaleString()}</b> practice items: ${totalBank.toLocaleString()} bank questions, weighted 2-hour mock exams, ${ixN} visual widget questions, ${fN} formula drills, and a live Doppler physics sandbox.</p>
        <div class="hero-ctas">
          <button class="btn p" id="hero-start-mock" type="button">Start 2-Hour Mock Exam</button>
          <button class="btn" id="hero-open-sandbox" type="button">Open Physics Sandbox</button>
          <button class="btn" id="hero-open-search" type="button">Search Questions</button>
        </div>
        <div class="blueprint-strip" aria-label="Exam blueprint weights">
          <div class="bp-seg bp-1" title="Domain 1: 23%"></div>
          <div class="bp-seg bp-2" title="Domain 2: 7%"></div>
          <div class="bp-seg bp-3" title="Domain 3: 26%"></div>
          <div class="bp-seg bp-4" title="Domain 4: 34%"></div>
          <div class="bp-seg bp-5" title="Domain 5: 10%"></div>
        </div>
        <div class="bp-legend">
          <span><i style="background:#0284C7"></i>Exam Prep 23%</span>
          <span><i style="background:#0EA5E9"></i>Transducers 7%</span>
          <span><i style="background:#0D9488"></i>Image Opt 26%</span>
          <span><i style="background:#0369A1"></i>Doppler 34%</span>
          <span><i style="background:#64748B"></i>Safety &amp; QA 10%</span>
        </div>
      </div>
      <div class="readiness-panel">
        <div class="readiness-top">
          <span class="readiness-lbl">Bank Coverage</span>
          <span class="readiness-pct">${coverage}%</span>
        </div>
        <div class="prog" style="margin:0 0 6px;height:8px">
          <i style="width:${totalBank ? (correct / totalBank) * 100 : 0}%;background:var(--ok)"></i>
          <i style="width:${totalBank ? (wrong / totalBank) * 100 : 0}%;background:var(--bad)"></i>
        </div>
        <div style="font-size:12px;color:var(--mute);display:flex;justify-content:space-between">
          <span>${answered.toLocaleString()} / ${totalBank.toLocaleString()} answered</span>
          <span>${(totalBank - answered).toLocaleString()} remaining</span>
        </div>
        <div class="readiness-stats">
          <div class="r-stat"><b>${answered ? accuracy + "%" : "—"}</b><span>Accuracy</span></div>
          <div class="r-stat"><b>${correct.toLocaleString()}</b><span>Correct</span></div>
          <div class="r-stat"><b>${mocksCompleted}</b><span>Mocks Done</span></div>
        </div>
      </div>
    `;

    hm.insertBefore(hero, hm.firstChild);

    hero.querySelector("#hero-start-mock").onclick = () => {
      const c = $("open-mocks-card");
      if (c) c.click();
      syncNav();
    };
    hero.querySelector("#hero-open-sandbox").onclick = () => clickHiddenBtn("lb-open");
    hero.querySelector("#hero-open-search").onclick = openSearch;
    syncNav();
  };

  // Re-run enhanced home immediately so hero appears on first load
  window.home();

  // Keep nav synced when switching views via card buttons
  new MutationObserver(syncNav).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["style"],
  });

  // =========================================================
  // Instant Search Modal over all 1,828 questions
  // =========================================================
  const searchModal = $("search-modal");
  const searchInput = $("search-input");
  const searchResults = $("search-results");
  const searchCount = $("search-count");

  function openSearch() {
    searchModal.classList.add("open");
    setTimeout(() => searchInput.focus(), 20);
  }

  function closeSearch() {
    searchModal.classList.remove("open");
  }

  function renderSearch(qText) {
    const D = window.SPI_DATA || { qs: [], topics: [] };
    const q = qText.trim().toLowerCase();
    if (q.length < 2) {
      searchCount.textContent = "Type at least 2 characters";
      searchResults.innerHTML = `<div class="sr-empty">Try searching for <b>Nyquist</b>, <b>aliasing</b>, <b>axial resolution</b>, <b>impedance</b>, or <b>mirror image</b>.</div>`;
      return;
    }

    const terms = q.split(/\s+/).filter(Boolean);
    const hits = [];
    for (let i = 0; i < D.qs.length; i++) {
      const item = D.qs[i];
      const hay = `#${item.n} ${item.n} ${D.topics[item.t] || ""} ${item.img ? "figure image photo diagram" : ""} ${item.q} ${(item.o || []).join(" ")} ${item.ans || ""} ${item.e || ""}`.toLowerCase();
      if (terms.every((t) => hay.includes(t))) {
        hits.push(item);
        if (hits.length >= 60) break;
      }
    }

    searchCount.textContent = hits.length >= 60 ? "Showing first 60 matches" : `${hits.length} match${hits.length === 1 ? "" : "es"}`;
    if (!hits.length) {
      searchResults.innerHTML = `<div class="sr-empty">No questions matched “${esc(qText)}”. Try a shorter term.</div>`;
      return;
    }

    searchResults.innerHTML = hits
      .map(
        (item) => `
        <button class="sr-item" type="button" data-qn="${item.n}" data-qt="${item.t}">
          <div class="sr-top">
            <span>#${item.n} · ${esc(D.topics[item.t] || "Topic")}</span>
            ${item.img ? '<span style="color:var(--acc)">Has Figure</span>' : ""}
          </div>
          <div class="sr-q">${esc(item.q)}</div>
          <div class="sr-ans">Answer: ${esc(item.ans || (item.o && item.o[item.a?.[0]]) || "")}</div>
        </button>`
      )
      .join("");
  }

  let searchTimer = null;
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => renderSearch(searchInput.value), 80);
  });

  searchResults.addEventListener("click", (e) => {
    const btn = e.target.closest(".sr-item");
    if (!btn) return;
    const qn = +btn.dataset.qn;
    closeSearch();
    if (window.spiOpenQuestion) window.spiOpenQuestion(qn);
    syncNav();
  });

  $("search-open").onclick = openSearch;
  $("search-close").onclick = closeSearch;
  searchModal.addEventListener("click", (e) => {
    if (e.target === searchModal) closeSearch();
  });

  // Global keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "Escape") {
      if (searchModal.classList.contains("open")) closeSearch();
      if ($("lightbox").classList.contains("open")) $("lightbox").classList.remove("open");
      return;
    }
    if ((e.key === "/" && !inInput) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
      e.preventDefault();
      openSearch();
    }
  });

  // =========================================================
  // Ultrasound Figure Zoom Lightbox
  // =========================================================
  const lightbox = $("lightbox");
  const lightboxImg = $("lightbox-img");
  document.addEventListener("click", (e) => {
    const img = e.target.closest("img.q-img");
    if (!img) return;
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt || "Zoomed ultrasound figure";
    lightbox.classList.add("open");
  });
  lightbox.addEventListener("click", () => lightbox.classList.remove("open"));
  $("lightbox-close").addEventListener("click", (e) => {
    e.stopPropagation();
    lightbox.classList.remove("open");
  });

  // =========================================================
  // Footer Reset + Progress Export / Import
  // =========================================================
  if ($("footer-reset")) {
    $("footer-reset").onclick = () => {
      const legacyRs = $("rs");
      if (legacyRs) legacyRs.click();
    };
  }

  const STORAGE_KEYS = [
    "spi-progress",
    "spi-mocks-v4",
    "spi-semi-v1",
    "spi-formula-v1",
    "spi-prefs",
    "spi-studyview",
  ];

  $("export-progress").onclick = () => {
    const payload = { app: "SPI Exam Preparation Lab", exportedAt: new Date().toISOString(), data: {} };
    STORAGE_KEYS.forEach((k) => {
      const v = localStorage.getItem(k);
      if (v !== null) payload.data[k] = v;
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `spi-lab-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  $("import-progress").onclick = () => $("import-file").click();
  $("import-file").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || !parsed.data || typeof parsed.data !== "object") {
          throw new Error("Invalid backup format");
        }
        STORAGE_KEYS.forEach((k) => {
          if (typeof parsed.data[k] === "string") localStorage.setItem(k, parsed.data[k]);
        });
        alert("Progress restored! The page will reload.");
        location.reload();
      } catch (err) {
        alert("Could not import progress file: " + err.message);
      }
    };
    reader.readAsText(file);
  });

  // Register Service Worker when served over HTTP(S) for offline study
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.protocol === "http:")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
