/* Edney Learn Journal - page behaviour (v5.3) */
(function () {
  "use strict";
  var root = document.querySelector(".template-root");
  if (!root) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  function all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  root.classList.add("js");

  // Archive search: matches article titles and descriptions
  var form = document.getElementById("article-search"), q = (new URLSearchParams(location.search).get("q") || "").trim();
  if (form && q) {
    form.querySelector("#search-query").value = q;
    if (!form.querySelector("a")) form.insertAdjacentHTML("beforeend", '<a href="/journal/archive/#articles" class="mt-3 inline-block text-sm underline underline-offset-4">Clear filters</a>');
    document.getElementById("latest-title").textContent = "Search results";
    var words = q.toLowerCase().split(/\s+/), cards = all("#articles article"), hits = 0;
    cards.forEach(function (c) {
      var text = [c.querySelector("h3"), c.querySelector("h3 ~ p")].map(function (e) { return e ? e.textContent.toLowerCase() : ""; }).join(" ");
      if (words.every(function (w) { return text.indexOf(w) !== -1; })) hits++; else c.remove();
    });
    if (!hits) {
      var grid = document.querySelector("#articles > .grid"), none = document.createElement("p");
      none.className = "mt-5 text-muted"; none.textContent = "No articles match your search.";
      grid.replaceWith(none);
    }
  }

  // Fade-in on scroll
  var reveal = all(".reveal");
  if (reduce.matches || !("IntersectionObserver" in window)) reveal.forEach(function (e) { e.classList.add("is-visible"); });
  else {
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-visible"); ro.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveal.forEach(function (e) { ro.observe(e); });
  }

  // Articles: reading time, progress bar and contents list
  var art = document.querySelector("[data-article]");
  if (art) {
    var count = 0, node, tw = document.createTreeWalker(art, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      return n.parentElement.closest('svg, script, style, template, [hidden], [aria-hidden="true"]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    } });
    while ((node = tw.nextNode())) { var s = node.nodeValue.trim(); if (s) count += s.split(/\s+/).length; }
    all("[data-reading-time]").forEach(function (e) { e.textContent = Math.max(1, Math.round(count / 230)) + " min read"; });
    var bar = document.querySelector("[data-progress]");
    if (bar) {
      var prog = function () {
        var h = art.offsetHeight - innerHeight;
        bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, -art.getBoundingClientRect().top / (h > 0 ? h : 1))) + ")";
      };
      addEventListener("scroll", prog, { passive: true }); addEventListener("resize", prog); prog();
    }
    var heads = all("h2", art);
    all("[data-toc]").forEach(function (ul) {
      heads.forEach(function (h) {
        var li = document.createElement("li"), a = document.createElement("a");
        a.className = "toc-link"; a.href = "#" + h.id; a.textContent = h.textContent;
        a.addEventListener("click", function () { var d = a.closest("details"); if (d) d.open = false; });
        li.appendChild(a); ul.appendChild(li);
      });
    });
    if ("IntersectionObserver" in window) {
      var ho = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          all(".toc-link").forEach(function (a) {
            var on = a.getAttribute("href") === "#" + e.target.id;
            a.classList.toggle("is-active", on);
            if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
          });
        });
      }, { rootMargin: "0px 0px -70% 0px" });
      heads.forEach(function (h) { ho.observe(h); });
    }
  }

  // Sharing
  var url = encodeURIComponent(location.href), title = encodeURIComponent(document.title);
  all("[data-share]").forEach(function (a) {
    var k = a.getAttribute("data-share");
    if (k === "x") a.href = "https://twitter.com/intent/tweet?url=" + url + "&text=" + title;
    if (k === "linkedin") a.href = "https://www.linkedin.com/sharing/share-offsite/?url=" + url;
    if (k === "email") a.href = "mailto:?subject=" + title + "&body=" + url;
  });
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return Promise.reject();
  }
  var toast = document.querySelector("[data-toast]"), timer;
  all("[data-copy-link]").forEach(function (b) {
    b.addEventListener("click", function () {
      var show = function (m) { toast.textContent = m; toast.classList.add("is-visible"); clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove("is-visible"); }, 2600); };
      copy(location.href.split("#")[0]).then(function () { show("Link copied to clipboard"); }, function () { show("Copy the link from the address bar"); });
    });
  });

  // Worksheet buttons
  var ctl = document.querySelector("[data-worksheet-actions]");
  if (ctl) {
    ctl.hidden = false;
    var st = document.querySelector(".worksheet-controls [role=status]");
    ctl.querySelector("[data-print]").addEventListener("click", function () { window.print(); });
    ctl.querySelector("[data-copy-worksheet]").addEventListener("click", function () {
      copy(location.href.split(/[?#]/)[0]).then(function () { st.textContent = "Worksheet link copied."; }, function () { st.textContent = "Copy the link from the address bar."; });
    });
  }

  // Wide tables: show the hint only when the table scrolls
  var wraps = all("[data-article-table-scroll]");
  function tables() {
    wraps.forEach(function (w) {
      var hint = w.previousElementSibling, wide = w.scrollWidth > w.clientWidth;
      hint.hidden = !wide;
      if (wide) { w.tabIndex = 0; w.setAttribute("role", "region"); w.setAttribute("aria-label", w.dataset.tableLabel || "Table"); w.setAttribute("aria-describedby", hint.id); }
      else ["tabindex", "role", "aria-label", "aria-describedby"].forEach(function (n) { w.removeAttribute(n); });
    });
  }
  if (wraps.length) { tables(); addEventListener("resize", tables); addEventListener("load", tables); }

  // Back to top
  var up = document.createElement("button");
  up.type = "button"; up.className = "back-to-top"; up.title = "Back to top"; up.setAttribute("aria-label", "Back to top");
  up.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5"></path><path d="m5 12 7-7 7 7"></path></svg>';
  root.appendChild(up);
  function upState() { up.classList.toggle("is-visible", scrollY > 0.9 * innerHeight); }
  addEventListener("scroll", upState, { passive: true }); addEventListener("resize", upState); upState();
  up.addEventListener("click", function () {
    scrollTo({ top: 0, behavior: reduce.matches ? "auto" : "smooth" });
    var m = document.getElementById("main"); m.setAttribute("tabindex", "-1"); m.classList.add("back-to-top-target"); m.focus({ preventScroll: true });
  });

  all("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();
