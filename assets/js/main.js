/* Shared behaviour: config-driven links, mobile nav, role rotator, tech grids, resume modal. */
(function () {
  var S = window.SITE || {};

  /* Resume preview modal */
  var resumeBtn = document.querySelector('[data-modal-resume]');
  var resumeModal = document.getElementById('resume-modal');
  if (resumeBtn && resumeModal) {
    resumeBtn.addEventListener('click', function (e) {
      e.preventDefault();
      resumeModal.showModal();
    });
  }
  if (resumeModal) {
    var modalClose = resumeModal.querySelector('.modal-close');
    if (modalClose) {
      modalClose.addEventListener('click', function () {
        resumeModal.close();
      });
    }
    resumeModal.addEventListener('click', function (e) {
      if (e.target === resumeModal) {
        resumeModal.close();
      }
    });
  }

  /* Inline SVG helper, used by the tech grids and the projects workspace */
  window.icon = function (key, cls) {
    var i = (window.ICONS || {})[key] || (window.ICONS || {}).generic;
    if (!i) return "";
    return '<svg class="icon ' + (cls || "") + '" viewBox="' + i.vb + '" aria-hidden="true" focusable="false">' + i.inner + "</svg>";
  };

  /* Config-driven links */
  document.querySelectorAll("[data-link]").forEach(function (a) {
    var url = S.links && S.links[a.dataset.link];
    if (url) a.setAttribute("href", url);
  });
  document.querySelectorAll("[data-email]").forEach(function (el) {
    if (!S.email) return;
    el.setAttribute("href", "mailto:" + S.email);
    if (el.hasAttribute("data-email-text")) el.textContent = S.email;
  });
  document.querySelectorAll("[data-resume]").forEach(function (a) {
    if (S.resume) a.setAttribute("href", S.resume);
  });

  /* Mobile navigation */
  var toggle = document.querySelector(".nav-toggle");
  var list = document.getElementById("site-nav");
  if (toggle && list) {
    var close = function () {
      list.setAttribute("data-open", "false");
      toggle.setAttribute("aria-expanded", "false");
      toggle.querySelector(".label").textContent = "Menu";
    };
    toggle.addEventListener("click", function () {
      var open = list.getAttribute("data-open") !== "true";
      list.setAttribute("data-open", String(open));
      toggle.setAttribute("aria-expanded", String(open));
      toggle.querySelector(".label").textContent = open ? "Close" : "Menu";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && list.getAttribute("data-open") === "true") { close(); toggle.focus(); }
    });
    window.matchMedia("(min-width: 781px)").addEventListener("change", close);
  }

  /* Rotating specialty line (home). Only one line is prominent at a time. */
  var items = Array.prototype.slice.call(document.querySelectorAll(".rotator-item"));
  if (items.length) {
    var current = 0;
    items[0].classList.add("is-active");
    if (items.length > 1) {
      setInterval(function () {
        if (document.hidden) return;
        var prev = items[current];
        current = (current + 1) % items.length;
        prev.classList.remove("is-active");
        prev.classList.add("is-leaving");
        items[current].classList.add("is-active");
        setTimeout(function () { prev.classList.remove("is-leaving"); }, 650);
      }, 3200);
    }
  }

  /* Technology grids on the About page: <ul data-tech="react,flask" data-variant="chips|tools|inline"> */
  document.querySelectorAll("[data-tech]").forEach(function (root) {
    var variant = root.dataset.variant || "chips";
    root.innerHTML = root.dataset.tech.split(",").map(function (k) {
      var t = (window.TECH || {})[k.trim()];
      if (!t) return "";
      if (variant === "tools") {
        return '<li class="tool">' + window.icon(t.icon) + '<span>' + t.name + "</span></li>";
      }
      if (variant === "inline") return "<li>" + window.icon(t.icon) + t.name + "</li>";
      return '<li class="chip">' + window.icon(t.icon) + t.name + "</li>";
    }).join("");
  });

  /* Short cinematic entrance. It yields immediately for reduced-motion or repeat visits. */
  var intro = document.getElementById("cinema-intro");
  if (intro) {
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var seen = sessionStorage.getItem("caroline-intro-seen");
    var closeIntro = function () {
      document.body.style.overflow = "";
      intro.classList.add("is-leaving");
      sessionStorage.setItem("caroline-intro-seen", "1");
      setTimeout(function () { intro.hidden = true; }, 800);
    };
    if (reduced || seen) {
      intro.hidden = true;
    } else {
      document.body.style.overflow = "hidden";
      intro.querySelectorAll("[data-intro-close]").forEach(function (button) {
        button.addEventListener("click", closeIntro);
      });
      document.addEventListener("keydown", function escapeIntro(event) {
        if (event.key === "Escape") {
          closeIntro();
          document.removeEventListener("keydown", escapeIntro);
        }
      });
      setTimeout(function () {
        if (!intro.classList.contains("is-leaving")) {
          document.body.style.overflow = "";
          closeIntro();
        }
      }, 5200);
    }
  }

  /* Reveal sections only when they enter the viewport. */
  var revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .12 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-visible"); });
  }

  /* Lightweight dimensional artwork for the hero; no WebGL dependency or heavy model. */
  var canvas = document.getElementById("hero-canvas");
  if (canvas) {
    var ctx = canvas.getContext && canvas.getContext("2d");
    var frame = document.querySelector(".portrait-frame");
    var pointerX = 0;
    var pointerY = 0;
    var reducedCanvas = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var time = 0;
    var raf = 0;

    function resizeCanvas() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      if (!ctx) return;
      var w = canvas.clientWidth;
      var h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      var cx = w * (.5 + pointerX * .018);
      var cy = h * (.43 + pointerY * .012);
      var rings = 7;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-.18 + pointerX * .035);

      for (var i = 0; i < rings; i++) {
        var t = i / (rings - 1);
        var rx = w * (.34 - t * .05);
        var ry = h * (.13 + t * .055);
        ctx.beginPath();
        ctx.ellipse(0, (i - 3) * h * .045, rx, ry, t * .16 + time * .00008, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(221,232,237," + (.08 + (1 - t) * .09) + ")";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.moveTo(-w * .31, h * .04);
      ctx.lineTo(-w * .06, -h * .23);
      ctx.lineTo(w * .29, -h * .03);
      ctx.lineTo(w * .09, h * .21);
      ctx.closePath();
      ctx.fillStyle = "rgba(176,196,205,.035)";
      ctx.strokeStyle = "rgba(221,232,237,.34)";
      ctx.lineWidth = 1.2;
      ctx.fill();
      ctx.stroke();

      ctx.restore();

      if (!reducedCanvas) {
        time += 16;
        raf = requestAnimationFrame(draw);
      }
    }

    if (ctx) {
      resizeCanvas();
      draw();
      window.addEventListener("resize", resizeCanvas);
      if (frame && !reducedCanvas) {
        frame.addEventListener("pointermove", function (event) {
          var rect = frame.getBoundingClientRect();
          pointerX = ((event.clientX - rect.left) / rect.width - .5) * 2;
          pointerY = ((event.clientY - rect.top) / rect.height - .5) * 2;
        });
        frame.addEventListener("pointerleave", function () { pointerX = 0; pointerY = 0; });
      }
    }
  }
})();
