// Shared motion: reveal-on-scroll for things below the first screen, glows that drift as you scroll,
// and copy buttons. Everything is readable without this script.
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal: only hide items that start below the first screen, so the first frame is complete.
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!reduce && "IntersectionObserver" in window) {
    var fold = window.innerHeight;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var delay = parseFloat(el.getAttribute("data-delay") || "0");
          setTimeout(function () { el.classList.remove("pending"); }, delay * 1000);
          observer.unobserve(el);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top > fold * 0.92) {
        el.classList.add("pending");
        observer.observe(el);
      }
    });
  }

  // Glows drift slowly with scroll.
  var glows = document.querySelectorAll(".glow");
  if (!reduce && glows.length) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        glows.forEach(function (g, i) {
          var dir = i % 2 === 0 ? 1 : -1;
          g.style.transform = "translate3d(" + (dir * y * 0.03) + "px," + (y * (0.06 + i * 0.02)) + "px,0)";
        });
        ticking = false;
      });
    }, { passive: true });
  }

  // Copy buttons: copy the text of the element named in data-copy.
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = document.getElementById(button.getAttribute("data-copy"));
      if (!target) return;
      var text = target.textContent.trim();
      var done = function () { button.textContent = "Copied"; setTimeout(function () { button.textContent = "Copy"; }, 1600); };
      var select = function () {
        var range = document.createRange();
        range.selectNodeContents(target);
        var sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        button.textContent = "Selected — press ⌘C";
      };
      try {
        navigator.clipboard.writeText(text).then(done, select);
      } catch (e) { select(); }
    });
  });
})();
