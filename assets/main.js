/* ============================================================
   温州市睿格暖通家具有限公司 官网交互层
   零依赖：滚轮电影感动效 + 主题切换 + 原有导航/灯箱/筛选/复制
   规范：Web Craft Pro V3.3（motion-vocabulary / visual-tokens）
   ============================================================ */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var docEl = document.documentElement;
  docEl.classList.add("js");

  /* ---------- 主题切换：亮色液态玻璃 / 暗色深钛黑 ---------- */
  (function themeInit() {
    var KEY = "ruige-theme";
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) {}
    if (stored === "dark" || stored === "light") {
      docEl.setAttribute("data-theme", stored);
    }
    document.querySelectorAll(".theme-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var next = docEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
        docEl.setAttribute("data-theme", next);
        try { localStorage.setItem(KEY, next); } catch (e) {}
      });
    });
  })();

  /* ---------- 移动端导航 ---------- */
  (function mobileNav() {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".main-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", nav.classList.contains("is-open") ? "true" : "false");
      });
    }
  })();

  /* ---------- Sticky 导航收缩胶囊 + 影院首屏模式切换 ---------- */
  (function stickyNav() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var hero = document.getElementById("cineHero");
    var sync = function () {
      header.classList.toggle("is-compact", window.scrollY > 110);
      if (hero) {
        // 导航浮在大图上时用深色玻璃变体，滚过首屏后恢复常规样式
        var overHero = window.scrollY < hero.offsetHeight - 90;
        document.body.classList.toggle("cine-mode", overHero);
      }
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  })();

  /* ---------- Scroll Reveal：柔焦渐显 ---------- */
  (function scrollReveal() {
    var els = Array.prototype.slice.call(document.querySelectorAll(".reveal-item"));
    if (!els.length) return;

    var revealAll = function () {
      els.forEach(function (el) { el.classList.add("is-in"); });
    };

    if (reduceMotion || !("IntersectionObserver" in window)) {
      revealAll();
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -20px 0px" });

    els.forEach(function (el) { io.observe(el); });

    var checkVisible = function () {
      els.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
          el.classList.add("is-in");
        }
      });
    };
    window.addEventListener("scroll", checkVisible, { passive: true });
    requestAnimationFrame(checkVisible);
  })();

  /* ---------- iPhone DUO 模糊卷帘（220vh） ---------- */
  (function duoMask() {
    var outer = document.querySelector(".mask-outer");
    var sceneA = document.querySelector(".mask-scene-a");
    var sceneB = document.querySelector(".mask-scene-b");
    if (!outer || !sceneA || !sceneB) return;

    var capB = sceneB.querySelector(".mask-cap");
    var labelB = sceneB.querySelector(".mask-label");
    var labelA = sceneA.querySelector(".mask-label");
    var frameB = sceneB.querySelector(".mask-frame");

    var update = function () {
      var max = outer.offsetHeight - window.innerHeight;
      if (max <= 0) return;
      var p = reduceMotion ? 1 : Math.max(0, Math.min(1, -outer.getBoundingClientRect().top / max));
      var topPct = ((1 - p) * 100).toFixed(3);
      var radius = Math.round((1 - p) * 38);

      sceneB.style.clipPath = "inset(" + topPct + "% 0 0 0 round " + radius + "px " + radius + "px 0 0)";

      // 下层从底部展开：可见区是图片下半段，因此标签定位到可见区顶部、文案贴合底部
      if (labelB) {
        var fh = frameB ? frameB.getBoundingClientRect().height : 0;
        var visTop = fh * p;
        // 标签贴在展开边界略上方，与底部文案区保持距离
        labelB.style.top = Math.max(14, visTop - 46) + "px";
        labelB.style.opacity = p > 0.12 ? "1" : "0";
      }
      // 上层退隐时同步淡出标签
      if (labelA) labelA.style.opacity = Math.max(0, 1 - p * 1.6).toFixed(2);
      if (capB) capB.classList.toggle("is-shown", p > 0.5);

      if (!reduceMotion) {
        var translateY = -p * 18;
        var scale = 1 - p * 0.055;
        var blur = Math.pow(p, 0.85) * 18;
        var brightness = 1 - p * 0.32;
        sceneA.style.transform = "translate3d(0," + translateY.toFixed(2) + "px,0) scale(" + scale.toFixed(4) + ")";
        sceneA.style.filter = "blur(" + blur.toFixed(2) + "px) brightness(" + brightness.toFixed(3) + ")";
      }
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  })();

  /* ---------- 滚动叙事 9B：流光刻度尺 + Sticky 玻璃画板 ---------- */
  (function spineStory() {
    var root = document.getElementById("spineStory");
    var fill = document.getElementById("spineFill");
    if (!root) return;

    var steps = Array.prototype.slice.call(root.querySelectorAll(".spine-step"));
    var panels = Array.prototype.slice.call(root.querySelectorAll(".spine-panel"));
    if (!steps.length) return;

    var activate = function (index) {
      steps.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
      panels.forEach(function (p, i) { p.classList.toggle("is-active", i === index); });
    };

    steps.forEach(function (step, index) {
      step.addEventListener("click", function () { activate(index); });
    });

    var update = function () {
      var rect = root.getBoundingClientRect();
      var progress = Math.max(0.08, Math.min(1,
        (window.innerHeight * 0.46 - rect.top) / Math.max(1, rect.height - window.innerHeight * 0.32)));
      if (fill) fill.style.transform = "scaleY(" + progress.toFixed(3) + ")";

      var activeIndex = 0;
      steps.forEach(function (step, index) {
        if (step.getBoundingClientRect().top <= window.innerHeight * 0.52) activeIndex = index;
      });
      activate(activeIndex);
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
  })();

  /* ---------- 横向推移画廊 ---------- */
  (function hscroll() {
    var outer = document.querySelector(".hscroll-outer");
    var track = document.querySelector(".hscroll-track");
    if (!outer || !track) return;

    var update = function () {
      if (window.innerWidth <= 720) {
        track.style.transform = "none";
        return;
      }
      var max = outer.offsetHeight - window.innerHeight;
      if (max <= 0) return;
      var progress = Math.max(0, Math.min(1, -outer.getBoundingClientRect().top / max));
      var maxShift = Math.max(0, track.scrollWidth - window.innerWidth + 72);
      track.style.transform = "translate3d(" + (-progress * maxShift).toFixed(1) + "px,0,0)";
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  })();

  /* ---------- 案例详情页：局部卷帘对比器 ---------- */
  (function caseDuo() {
    var wrap = document.getElementById("caseDuo");
    if (!wrap) return;

    var before = wrap.querySelector(".case-duo-before");
    var after = wrap.querySelector(".case-duo-after");
    var rail = wrap.querySelector(".case-duo-rail-fill");
    var btns = Array.prototype.slice.call(wrap.querySelectorAll(".case-duo-btn"));
    if (!before || !after) return;

    var manual = null;

    // 手动切换：直接定格到 0（施工起始）或 1（完工实景）
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        manual = Number(btn.getAttribute("data-duo"));
        btns.forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        apply(manual);
      });
    });

    function apply(p) {
      var pct = (p * 100).toFixed(2);
      after.style.clipPath = "inset(0 0 0 " + pct + "% round 0 0 24px 24px)";
      if (rail) rail.style.transform = "scaleY(" + p.toFixed(3) + ")";
      if (!reduceMotion) {
        before.style.filter = "blur(" + (p * 5).toFixed(2) + "px) brightness(" + (1 - p * 0.18).toFixed(3) + ")";
        before.style.transform = "scale(" + (1 + p * 0.03).toFixed(4) + ")";
      }
    }

    var update = function () {
      if (manual !== null) return;
      var rect = wrap.getBoundingClientRect();
      var travel = Math.max(1, rect.height - window.innerHeight * 0.55);
      var p = reduceMotion ? 1 : Math.max(0, Math.min(1, (window.innerHeight * 0.62 - rect.top) / travel));
      apply(p);
      // 同步按钮高亮
      var active = p >= 0.5 ? 1 : 0;
      btns.forEach(function (b) {
        b.classList.toggle("is-active", Number(b.getAttribute("data-duo")) === active);
      });
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  })();

  /* ---------- 镜面指针光斑跟随 ---------- */
  (function specular() {
    if (reduceMotion) return;
    document.querySelectorAll(".glass-specular").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--gx", (e.clientX - r.left).toFixed(0) + "px");
        card.style.setProperty("--gy", (e.clientY - r.top).toFixed(0) + "px");
      }, { passive: true });
    });
  })();

  /* ---------- 案例筛选：按钮 data-filter，卡片 data-tags ---------- */
  (function caseFilter() {
    var filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
    if (!filterButtons.length) return;
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-tags]"));
    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-filter");
        filterButtons.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        items.forEach(function (item) {
          var tags = (item.getAttribute("data-tags") || "").split(/\s+/);
          var show = value === "all" || tags.indexOf(value) !== -1;
          item.style.display = show ? "" : "none";
        });
      });
    });
  })();

  /* ---------- 图片灯箱 ---------- */
  (function lightbox() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".gallery a[data-full]"));
    if (!links.length) return;

    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<span class="lb-close" aria-label="关闭">&times;</span>' +
      '<img alt="" />' +
      '<div class="lb-bar"><button type="button" data-dir="-1">上一张</button>' +
      '<span class="lb-index"></span>' +
      '<button type="button" data-dir="1">下一张</button></div>';
    document.body.appendChild(box);

    var lbImg = box.querySelector("img");
    var lbIndex = box.querySelector(".lb-index");
    var current = 0;

    var render = function () {
      var a = links[current];
      lbImg.src = a.getAttribute("data-full");
      lbImg.alt = (a.querySelector("img") || {}).alt || "案例现场照片";
      lbIndex.textContent = (current + 1) + " / " + links.length;
    };
    var open = function (i) {
      current = i; render();
      box.classList.add("is-open");
      document.body.style.overflow = "hidden";
    };
    var close = function () {
      box.classList.remove("is-open");
      lbImg.removeAttribute("src");
      document.body.style.overflow = "";
    };

    links.forEach(function (a, i) {
      a.addEventListener("click", function (e) { e.preventDefault(); open(i); });
    });
    box.querySelector(".lb-close").addEventListener("click", close);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.querySelectorAll("[data-dir]").forEach(function (b) {
      b.addEventListener("click", function () {
        current = (current + Number(b.getAttribute("data-dir")) + links.length) % links.length;
        render();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") { current = (current - 1 + links.length) % links.length; render(); }
      if (e.key === "ArrowRight") { current = (current + 1) % links.length; render(); }
    });
  })();

  /* ---------- 复制电话 ---------- */
  (function copyPhone() {
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var text = btn.getAttribute("data-copy");
        var done = function () {
          var old = btn.textContent;
          btn.textContent = "已复制 " + text;
          setTimeout(function () { btn.textContent = old; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () {});
        } else {
          var ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); done(); } catch (e) {}
          document.body.removeChild(ta);
        }
      });
    });
  })();
})();
