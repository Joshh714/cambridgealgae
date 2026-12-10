/* Cambridge Algae shop: basket, checkout hand-off to Stripe, order confirmation.
   First order offer: the server checks the email and takes the cheapest item off.
   No card data is handled here. Payment happens in Stripe's secure frame. */
(function () {
  "use strict";
  var C = window.CA_SHOP;
  if (!C) return;
  var page = document.body.getAttribute("data-page");
  var BY_SKU = {};
  C.products.forEach(function (p) { BY_SKU[p.sku] = p; });
  var EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;
  var EMAIL_KEY = "ca_email_v1";

  /* ---------- helpers ---------- */
  function money(n) { return "£" + Number(n).toFixed(2); }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "class") e.className = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  function $(id) { return document.getElementById(id); }

  /* ---------- basket (saved in this browser only) ---------- */
  var KEY = "ca_basket_v1";
  var mem = {};
  function load() {
    try { var v = JSON.parse(window.localStorage.getItem(KEY) || "{}"); return clean(v); }
    catch (e) { return clean(mem); }
  }
  function save(b) {
    mem = b;
    try { window.localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { /* in-memory only */ }
  }
  function clean(b) {
    var out = {};
    Object.keys(b || {}).forEach(function (sku) {
      var q = parseInt(b[sku], 10);
      if (BY_SKU[sku] && q > 0) out[sku] = Math.min(q, C.maxQty);
    });
    return out;
  }
  function count(b) { return Object.keys(b).reduce(function (n, s) { return n + b[s]; }, 0); }
  function subtotal(b) { return Object.keys(b).reduce(function (t, s) { return t + BY_SKU[s].price * b[s]; }, 0); }
  function items(b) { return Object.keys(b).map(function (s) { return { sku: s, qty: b[s] }; }); }

  /* ---------- checkout hand-off ---------- */
  function startCheckout(payload, ui) {
    ui.busy(true);
    ui.msg("");
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
    fetch(C.apiBase + "/ca-checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      clearTimeout(timer);
      return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d }; });
    }).then(function (res) {
      if (res.status === 200 && typeof res.data.clientSecret === "string") {
        mountEmbedded(res.data.clientSecret, ui);
        return;
      }
      ui.busy(false);
      var e = res.data.error;
      if (res.status === 409 && res.data.soldOut) {
        ui.msg("Sorry, " + res.data.soldOut.map(function (s) { return BY_SKU[s] ? BY_SKU[s].name : s; }).join(", ") + " just sold out. Please remove it and try again.", true);
      } else if (e === "invalid_email") {
        ui.msg("Please check your email address.", true);
      } else if (res.status === 429) {
        ui.msg("Too many tries. Please wait a minute and try again.", true);
      } else if (res.status === 400) {
        ui.msg("Something in your basket isn't right. Please refresh the page and try again.", true);
      } else {
        ui.fallback();
      }
    }).catch(function () {
      clearTimeout(timer);
      ui.busy(false);
      ui.fallback();
    });
  }

  /* Stripe's embedded payment form. Card details go into Stripe's secure frame, never our code. */
  var activeCheckout = null;
  function whenStripeReady(cb, tries) {
    if (window.Stripe) return cb(true);
    if ((tries || 0) > 25) return cb(false);
    setTimeout(function () { whenStripeReady(cb, (tries || 0) + 1); }, 200);
  }
  function destroyCheckout() {
    if (activeCheckout) { try { activeCheckout.destroy(); } catch (e) { /* already gone */ } activeCheckout = null; }
  }
  function mountEmbedded(secret, ui) {
    whenStripeReady(function (ok) {
      if (!ok || !C.stripePublishableKey) { ui.busy(false); ui.fallback(); return; }
      destroyCheckout();
      var stripe = window.Stripe(C.stripePublishableKey);
      ui.showPay();
      stripe.initEmbeddedCheckout({ fetchClientSecret: function () { return Promise.resolve(secret); } })
        .then(function (checkout) { activeCheckout = checkout; checkout.mount("#pay-form"); ui.busy(false); })
        .catch(function () { ui.hidePay(); ui.busy(false); ui.fallback(); });
    });
  }

  function fallbackPanel(container) {
    container.textContent = "";
    var links = C.products.filter(function (p) { return p.backupLink; });
    container.appendChild(el("p", { text: links.length
      ? "Our checkout is having a moment. You can still buy single items securely here:"
      : "Our checkout is having a moment. Please try again in a few minutes." }));
    if (links.length) {
      var ul = el("ul");
      links.forEach(function (p) {
        ul.appendChild(el("li", null, [el("a", { href: p.backupLink, rel: "noopener", text: p.name + " (" + p.size + "), " + money(p.price) })]));
      });
      container.appendChild(ul);
    }
    container.appendChild(el("p", null, [el("a", { href: C.ebayUrl, target: "_blank", rel: "noopener", text: "Or buy on eBay" })]));
    container.hidden = false;
  }

  /* ---------- shop page ---------- */
  function initShop() {
    var basket = load();
    var dialog = $("drawer");

    function card(p) {
      var addedNote = el("span", { class: "added", "aria-live": "polite" });
      var btn = el("button", { class: "btn btn-primary btn-block", type: "button", text: "Add to basket" });
      btn.addEventListener("click", function () {
        var b = load();
        if ((b[p.sku] || 0) >= C.maxQty) { addedNote.textContent = "Max " + C.maxQty + " per order"; return; }
        b[p.sku] = (b[p.sku] || 0) + 1;
        save(b); basket = b; render();
        addedNote.textContent = "Added. " + b[p.sku] + " in basket";
      });
      return el("article", { class: "product", "data-sku": p.sku }, [
        el("div", { class: "ph" }, [el("img", { src: p.image, alt: p.alt, loading: "lazy", width: "896", height: "1200" })]),
        el("div", { class: "body" }, [
          el("span", { class: "tag", text: p.size }),
          el("h3", { text: p.name }),
          el("p", { class: "desc", text: p.desc }),
          el("div", { class: "price", text: money(p.price) }),
          el("p", { class: "post", text: "+ " + money(C.postage) + " delivery per order" }),
          btn,
          addedNote
        ])
      ]);
    }

    C.products.forEach(function (p) {
      var grid = $(p.group === "nutrients" ? "grid-nutrients" : "grid-cultures");
      if (grid) grid.appendChild(card(p));
    });

    var ui = {
      busy: function (on) { $("checkout").disabled = on; $("checkout").textContent = on ? "Opening secure checkout…" : "Checkout securely"; },
      msg: function (t, warn) { var m = $("basket-msg"); m.textContent = t; m.hidden = !t; m.className = warn ? "notice warn" : "notice"; },
      fallback: function () { fallbackPanel($("fallback")); },
      showPay: function () {
        if (dialog.close) dialog.close(); else dialog.removeAttribute("open");
        var pay = $("pay");
        if (pay.showModal) pay.showModal(); else pay.setAttribute("open", "");
      },
      hidePay: function () { var pay = $("pay"); if (pay.close) pay.close(); else pay.removeAttribute("open"); }
    };
    $("close-pay").addEventListener("click", function () { destroyCheckout(); ui.hidePay(); });
    $("pay").addEventListener("close", destroyCheckout);

    function render() {
      var n = count(basket), sub = subtotal(basket);
      $("bar").hidden = n === 0;
      $("bar-sum").textContent = n + (n === 1 ? " item · " : " items · ") + money(sub);
      $("basket-count").textContent = String(n);

      var list = $("lines");
      list.textContent = "";
      items(basket).forEach(function (it) {
        var p = BY_SKU[it.sku];
        var minus = el("button", { type: "button", "aria-label": "One less " + p.name, text: "−" });
        var plus = el("button", { type: "button", "aria-label": "One more " + p.name, text: "+" });
        minus.addEventListener("click", function () { change(p.sku, -1); });
        plus.addEventListener("click", function () { change(p.sku, 1); });
        list.appendChild(el("div", { class: "line" }, [
          el("div", null, [el("div", { class: "nm", text: p.name }), el("div", { class: "sz", text: p.size + " · " + money(p.price) })]),
          el("div", { class: "qty" }, [minus, el("span", { text: String(it.qty) }), plus]),
          el("div", { class: "mono", text: money(p.price * it.qty) })
        ]));
      });
      $("empty").hidden = n > 0;
      $("t-sub").textContent = money(sub);
      $("t-post").textContent = n ? money(C.postage) : money(0);
      $("t-total").textContent = money(n ? sub + C.postage : 0);
      $("checkout").disabled = n === 0;
    }

    function change(sku, d) {
      var b = load();
      b[sku] = Math.max(0, Math.min(C.maxQty, (b[sku] || 0) + d));
      if (!b[sku]) delete b[sku];
      save(b); basket = b; render();
    }

    function open() { if (dialog.showModal) dialog.showModal(); else dialog.setAttribute("open", ""); }
    $("open-basket").addEventListener("click", open);
    $("open-basket-2").addEventListener("click", open);
    $("close-basket").addEventListener("click", function () { dialog.close ? dialog.close() : dialog.removeAttribute("open"); });
    var emailIn = $("email");
    try { emailIn.value = window.localStorage.getItem(EMAIL_KEY) || ""; } catch (e) { /* not stored */ }
    $("checkout").addEventListener("click", function () {
      basket = load();
      if (!count(basket)) return;
      var email = emailIn.value.trim().toLowerCase();
      if (!EMAIL_RE.test(email)) { ui.msg("Please enter your email so we can confirm your order.", true); emailIn.focus(); return; }
      try { window.localStorage.setItem(EMAIL_KEY, email); } catch (e) { /* in-memory only */ }
      startCheckout({ items: items(basket), email: email }, ui);
    });

    if (/[?&]cancelled=1/.test(window.location.search)) {
      $("cancelled").hidden = false;
    }
    render();
  }

  /* ---------- success page ---------- */
  function initSuccess() {
    var id = new URLSearchParams(window.location.search).get("session_id") || "";
    if (!/^cs_(test|live)_[A-Za-z0-9]{10,200}$/.test(id)) { show("s-unknown"); return; }
    var tries = 0;

    function show(which) {
      ["s-loading", "s-paid", "s-processing", "s-unknown"].forEach(function (k) { $(k).hidden = k !== which; });
    }

    function poll() {
      tries++;
      fetch(C.apiBase + "/ca-order-status?session_id=" + encodeURIComponent(id))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d.status === "paid") return paid(d);
          if (d.status === "processing" && tries < 15) return setTimeout(poll, 2000);
          if (d.status === "processing") { save({}); return show("s-processing"); }
          show("s-unknown");
        })
        .catch(function () { if (tries < 15) setTimeout(poll, 2000); else show("s-processing"); });
    }

    function paid(d) {
      save({}); // basket done
      $("o-number").textContent = d.orderNumber || "";
      $("o-name").textContent = d.firstName ? ", " + d.firstName : "";
      var ul = $("o-items");
      ul.textContent = "";
      (d.items || []).forEach(function (it) {
        ul.appendChild(el("li", { text: it.qty + " × " + it.name + (it.gift ? " (free, first order)" : "") }));
      });
      show("s-paid");
    }
    show("s-loading");
    poll();
  }

  if (page === "shop") initShop();
  if (page === "success") initSuccess();
})();
