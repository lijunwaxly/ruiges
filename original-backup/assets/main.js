/* 零依赖交互：移动端导航、图片灯箱、案例筛选、复制电话 */
(function () {
  "use strict";

  // 移动端导航
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", nav.classList.contains("is-open") ? "true" : "false");
    });
  }

  // 案例筛选：按钮 data-filter，卡片 data-tags（空格分隔）
  var filterButtons = document.querySelectorAll(".filter-btn[data-filter]");
  if (filterButtons.length) {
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
  }

  // 图片灯箱
  var links = Array.prototype.slice.call(document.querySelectorAll(".gallery a[data-full]"));
  if (links.length) {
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

    function render() {
      var a = links[current];
      lbImg.src = a.getAttribute("data-full");
      lbImg.alt = a.querySelector("img").alt || "案例现场照片";
      lbIndex.textContent = (current + 1) + " / " + links.length;
    }
    function open(i) { current = i; render(); box.classList.add("is-open"); document.body.style.overflow = "hidden"; }
    function close() { box.classList.remove("is-open"); lbImg.removeAttribute("src"); document.body.style.overflow = ""; }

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
  }

  // 复制电话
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
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });
})();
