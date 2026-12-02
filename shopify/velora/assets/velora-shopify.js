(function () {
  "use strict";

  var header = document.getElementById("veloraShopifyHeader");
  window.addEventListener("scroll", function () {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 18);
  }, { passive: true });

  // Native Shopify AJAX Cart Add (Hero Glass Card & Shop the Look)
  function addVariantToShopifyCart(variantId) {
    var root = window.veloraShopify || { cartAddUrl: "/cart/add.js", cartUrl: "/cart" };
    return fetch(root.cartAddUrl + ".js", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ id: Number(variantId), quantity: 1 }] })
    }).then(function (r) { return r.json(); });
  }

  document.addEventListener("click", function (e) {
    var addBtn = e.target.closest("[data-shopify-add-variant]");
    if (addBtn) {
      var vid = addBtn.getAttribute("data-shopify-add-variant");
      addVariantToShopifyCart(vid).then(function () {
        window.location.href = (window.veloraShopify && window.veloraShopify.cartUrl) || "/cart";
      });
    }

    var swapBtn = e.target.closest("[data-pdp-swap]");
    if (swapBtn) {
      var img = document.getElementById("veloraShopifyMainImg");
      if (img) img.src = swapBtn.getAttribute("data-pdp-swap");
    }

    var openModalBtn = e.target.closest("[data-velora-open]");
    if (openModalBtn) {
      var t = openModalBtn.getAttribute("data-velora-open");
      var m = document.getElementById(t === "size-guide" ? "veloraSizeGuideModal" : "veloraFitFinderModal");
      if (m) m.classList.add("is-open");
    }
    if (e.target.closest("[data-velora-close]")) {
      document.querySelectorAll(".velora-modal.is-open").forEach(function (m) { m.classList.remove("is-open"); });
    }
  });

  var fullLookBtn = document.getElementById("veloraShopifyFullLookBtn");
  if (fullLookBtn) {
    fullLookBtn.addEventListener("click", function () {
      var items = [];
      document.querySelectorAll("[data-look-variant]").forEach(function (el) {
        var id = Number(el.getAttribute("data-look-variant"));
        if (id) items.push({ id: id, quantity: 1 });
      });
      if (!items.length) return;
      fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: items })
      }).then(function () { window.location.href = "/cart"; });
    });
  }

  var sortSel = document.querySelector("[data-shopify-sort]");
  if (sortSel) {
    sortSel.addEventListener("change", function () {
      var url = new URL(window.location.href);
      url.searchParams.set("sort_by", sortSel.value);
      window.location.href = url.toString();
    });
  }

  var fitForm = document.getElementById("veloraShopifyFitForm");
  var fitOut = document.getElementById("veloraShopifyFitOut");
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
})();
