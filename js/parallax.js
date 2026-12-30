// ==================== 滾動視差動畫（GSAP ScrollTrigger + scrub）====================
// 和 scroll-reveal.js 的差別：scroll-reveal 是「捲到才播一次進場動畫」；這裡是「動畫進度直接綁在捲軸上」，
// 捲多少就動多少，往回捲就倒著走。遠近不同的東西用不同速度移動，就會產生景深。
//
// 兩種用法：
//  1. 背景三層圖示（遠、中、近）：速度 0.12 / 0.3 / 0.55，近的動得比遠的快。
//  2. 頁首元素：ScrollTrigger 只負責把 CSS 變數 --wl-px 從 0 推到 1，實際移動多少寫在 css/style.css。
//     用變數而不直接改 transform，是因為輪播圖會重新產生、切換時也有自己的 GSAP 動畫，直接改會互相覆蓋。
//
// 使用者開了「減少動態效果」、或 GSAP 沒載入時整個不啟用，頁面照常使用。
// 對外介面：window.WlParallax = { init }（無縫換頁後由 app.js 的 seamlessNavigateTo 再呼叫一次）
(function () {
  const TRIGGER_ID = "wl-parallax";
  const ICONS = {
    home: ["bi-book", "bi-bookmark", "bi-journal-text", "bi-feather", "bi-book-half", "bi-tags"],
    acg: ["bi-film", "bi-controller", "bi-music-note-beamed", "bi-star", "bi-book-half", "bi-disc"]
  };
  // speed：捲動 1px 時這一層移動幾 px；smooth：scrub 秒數，數字越大越有「慢慢跟上」的感覺
  // spots：圖示位置 [左 %, 上 %]，以一個畫面高為單位
  const LAYERS = [
    { name: "far", speed: 0.12, smooth: 1.2, spots: [[6, 12], [27, 58], [46, 24], [66, 78], [88, 40]] },
    { name: "mid", speed: 0.3, smooth: 0.9, spots: [[15, 82], [38, 40], [73, 14], [93, 66]] },
    { name: "near", speed: 0.55, smooth: 0.6, spots: [[2, 48], [56, 88], [84, 22]] }
  ];

  function buildBackground(icons) {
    const root = document.createElement("div");
    root.className = "wl-parallax";
    root.setAttribute("aria-hidden", "true");
    LAYERS.forEach((cfg, li) => {
      const layer = document.createElement("div");
      layer.className = `wl-parallax-layer is-${cfg.name}`;
      // 同樣的內容放兩份、各一個畫面高：捲超過一個畫面就繞回開頭，頁面再長也不會捲到空白
      for (let copy = 0; copy < 2; copy++) {
        cfg.spots.forEach(([left, top], i) => {
          const icon = document.createElement("i");
          icon.className = `bi ${icons[(li * 2 + i) % icons.length]}`;
          icon.style.left = `${left}%`;
          icon.style.top = `${(top + copy * 100) / 2}%`;
          layer.appendChild(icon);
        });
      }
      root.appendChild(layer);
    });
    document.body.prepend(root);
    return [...root.children];
  }

  function cleanup() {
    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.getAll().filter((st) => st.vars.id === TRIGGER_ID).forEach((st) => {
        if (st.animation) st.animation.kill();
        st.kill();
      });
    }
    document.querySelectorAll(".wl-parallax").forEach((el) => el.remove());
  }

  // 把元素的 --wl-px 隨捲軸從 0 推到 1
  function driveVar(el, end) {
    gsap.fromTo(el, { "--wl-px": 0 }, {
      "--wl-px": 1,
      ease: "none",
      scrollTrigger: { id: TRIGGER_ID, trigger: el, start: 0, end, scrub: 0.6, invalidateOnRefresh: true }
    });
  }

  async function init() {
    cleanup();
    if (!window.ScrollReveal || !(await window.ScrollReveal.ready())) return; // 減少動態、缺 GSAP 時為 false
    cleanup(); // 等待期間可能又被呼叫一次，避免留下兩份

    const carousel = document.querySelector(".acg-carousel-container");
    buildBackground(carousel ? ICONS.acg : ICONS.home).forEach((layer, i) => {
      const { speed, smooth } = LAYERS[i];
      gsap.fromTo(layer, { y: 0 }, {
        y: () => -speed * ScrollTrigger.maxScroll(window),
        ease: "none",
        modifiers: { y: (y) => `${gsap.utils.wrap(-layer.offsetHeight / 2, 0, parseFloat(y))}px` },
        scrollTrigger: {
          id: TRIGGER_ID, trigger: document.documentElement,
          start: 0, end: "max", scrub: smooth, invalidateOnRefresh: true
        }
      });
    });

    if (carousel) driveVar(carousel, () => `bottom top`);
    const stats = document.querySelector('[data-section-id="stats"]');
    if (stats) driveVar(stats, () => `bottom top`);
  }

  window.WlParallax = { init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
