(function () {
  "use strict";

  var header = document.getElementById("veloraHeader");
  window.addEventListener("scroll", function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 18);
  }, { passive: true });

  // Search overlay
  var sOverlay = document.getElementById("veloraSearchOverlay");
  var sOpen = document.getElementById("veloraSearchToggle");
  var sClose = document.getElementById("veloraSearchClose");
  if (sOpen && sOverlay) sOpen.addEventListener("click", function () { sOverlay.classList.add("is-open"); });
  if (sClose && sOverlay) sClose.addEventListener("click", function () { sOverlay.classList.remove("is-open"); });

  // Mobile nav drawer toggle
  var mBtn = document.getElementById("veloraMobileMenuBtn");
  var nav = document.querySelector(".velora-nav");
  if (mBtn && nav) {
    mBtn.addEventListener("click", function () {
      nav.style.display = nav.style.display === "block" ? "" : "block";
    });
  }

  // Size Guide & Fit Finder modals
  document.addEventListener("click", function (e) {
    var openBtn = e.target.closest("[data-velora-open]");
    if (openBtn) {
      var target = openBtn.getAttribute("data-velora-open");
      var id = target === "size-guide" ? "veloraSizeGuideModal" : "veloraFitFinderModal";
      var modal = document.getElementById(id);
      if (modal) modal.classList.add("is-open");
    }
    if (e.target.closest("[data-velora-close]")) {
      document.querySelectorAll(".velora-modal.is-open").forEach(function (m) { m.classList.remove("is-open"); });
    }
  });

  var fitForm = document.getElementById("veloraWpFitForm");
  var fitOut = document.getElementById("veloraWpFitOut");
  if (fitForm && fitOut) {
    fitForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var h = Number(fitForm.height.value || 170);
      var w = Number(fitForm.weight.value || 65);
      var pref = fitForm.pref.value;
      var sz = "M";
      if (h < 164 && w < 57) sz = "XS";
      else if (h < 171 && w < 64) sz = "S";
      else if (h < 180 && w < 76) sz = "M";
      else if (h < 188 && w < 88) sz = "L";
      else sz = "XL";
      var order = ["XS", "S", "M", "L", "XL"];
      var idx = order.indexOf(sz);
      if (pref === "tailored" && idx > 0) idx -= 1;
      if (pref === "relaxed" && idx < order.length - 1) idx += 1;
      fitOut.innerHTML = "<p><strong>Recommended Size: " + order[idx] + "</strong></p>";
    });
  }

  // Private Sale Countdown
  var cd = document.querySelector("[data-velora-countdown]");
  if (cd) {
    var end = new Date(cd.getAttribute("data-velora-countdown")).getTime();
    setInterval(function () {
      var diff = Math.max(0, end - Date.now());
      var d = Math.floor(diff / 86400000);
      var h = Math.floor((diff % 86400000) / 3600000);
      var m = Math.floor((diff % 3600000) / 60000);
      var s = Math.floor((diff % 60000) / 1000);
      cd.textContent = d + "d : " + h + "h : " + m + "m : " + s + "s";
    }, 1000);
  }

  // WooCommerce Gift Wrap AJAX toggle
  var gw = document.getElementById("veloraWcGiftWrap");
  if (gw && window.veloraData) {
    gw.addEventListener("change", function () {
      var fd = new FormData();
      fd.append("action", "velora_toggle_gift_wrap");
      fd.append("nonce", window.veloraData.nonce);
      fd.append("enabled", gw.checked ? "1" : "0");
      fetch(window.veloraData.ajaxUrl, { method: "POST", body: fd }).then(function () {
        window.location.reload();
      });
    });
  }
})();
