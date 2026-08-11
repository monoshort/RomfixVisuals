/**
 * RomfixCutaway — brochure-achtige dwarsdoorsnede op schaal (SVG).
 * Alleen op branch `visual` als experiment. Ontkoppelt van productie via window API.
 */
(function (root) {
  "use strict";

  var PX_PER_MM = 0.55;
  var MIN_LAYER_PX = 28;
  var MAX_TOTAL_PX = 520;
  var WIDTH = 640;
  var PAD_L = 72;
  var PAD_R = 200;
  var PAD_T = 24;
  var PAD_B = 36;

  var FILL = {
    beton: "#94a3b8",
    klinkers: "#c2410c",
    asfalt: "#1e293b",
    straatzand: "#d4a574",
    fund: "#64748b",
    "oh-ongew": "#94a3b8",
    "oh-gew": "#f59e0b",
    wapening: "#4d7c0f",
    ogv: "#d97706",
    "ogv-ongew": "#cbd5e1",
    grond: "#b45309",
    licht: "#a8a29e",
    druk: "#78716c",
    default: "#94a3b8",
  };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function scaleHeights(layers) {
    var totalMm = 0;
    layers.forEach(function (L) {
      totalMm += Math.max(0, Number(L.mm) || 0);
    });
    if (totalMm <= 0) totalMm = 1;
    var raw = totalMm * PX_PER_MM;
    var scale = raw > MAX_TOTAL_PX ? MAX_TOTAL_PX / raw : 1;
    var out = [];
    var sumPx = 0;
    layers.forEach(function (L) {
      var mm = Math.max(0, Number(L.mm) || 0);
      var h = Math.max(mm > 0 ? MIN_LAYER_PX * 0.5 : 0, mm * PX_PER_MM * scale);
      if (mm > 0 && h < MIN_LAYER_PX) h = MIN_LAYER_PX;
      out.push({ mm: mm, h: h, L: L });
      sumPx += h;
    });
    return { rows: out, totalMm: totalMm, totalPx: sumPx, scale: scale * PX_PER_MM };
  }

  function patterns() {
    return (
      "<defs>" +
      '<pattern id="rc-honey" width="14" height="12" patternUnits="userSpaceOnUse">' +
      '<path d="M7 0 L14 3.5 L14 8.5 L7 12 L0 8.5 L0 3.5 Z" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1"/>' +
      "</pattern>" +
      '<pattern id="rc-grid" width="12" height="12" patternUnits="userSpaceOnUse">' +
      '<path d="M0 0 H12 M0 0 V12" stroke="rgba(255,255,255,0.4)" stroke-width="1"/>' +
      "</pattern>" +
      '<pattern id="rc-hatch" width="8" height="8" patternUnits="userSpaceOnUse">' +
      '<path d="M0 8 L8 0" stroke="rgba(185,28,28,0.45)" stroke-width="1.5"/>' +
      "</pattern>" +
      '<pattern id="rc-diag" width="10" height="10" patternUnits="userSpaceOnUse">' +
      '<path d="M-1 1 L1 -1 M0 10 L10 0 M9 11 L11 9" stroke="rgba(255,255,255,0.35)" stroke-width="2"/>' +
      "</pattern>" +
      '<linearGradient id="rc-soil" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#d97706"/><stop offset="100%" stop-color="#78350f"/>' +
      "</linearGradient>" +
      '<filter id="rc-soft" x="-5%" y="-5%" width="110%" height="110%">' +
      '<feDropShadow dx="0" dy="1" stdDeviation="1.2" flood-opacity="0.18"/>' +
      "</filter>" +
      "</defs>"
    );
  }

  function layerFill(kind) {
    return FILL[kind] || FILL.default;
  }

  function overlayFor(kind, wap) {
    if (kind === "wapening" || (wap && kind === "oh-gew")) {
      return (
        '<rect width="100%" height="100%" fill="url(#rc-honey)" opacity="0.9"/>' +
        '<rect width="100%" height="100%" fill="url(#rc-grid)" opacity="0.55"/>'
      );
    }
    if (kind === "oh-ongew") {
      return '<rect width="100%" height="100%" fill="url(#rc-hatch)" opacity="0.9"/>';
    }
    if (kind === "oh-gew") {
      return '<rect width="100%" height="100%" fill="url(#rc-diag)" opacity="0.85"/>';
    }
    if (kind === "grond") {
      return "";
    }
    return "";
  }

  function render(el, layers, options) {
    if (!el) return;
    options = options || {};
    layers = (layers || []).filter(function (L) {
      return (Number(L.mm) || 0) > 0 || L.force;
    });
    if (!layers.length) {
      el.innerHTML =
        '<p class="cutaway-empty">Geen lagen om te tekenen — vul diktes in.</p>';
      return;
    }

    var scaled = scaleHeights(layers);
    var plotW = WIDTH - PAD_L - PAD_R;
    var plotH = scaled.totalPx;
    var svgH = plotH + PAD_T + PAD_B;
    var y = PAD_T;
    var parts = [];
    parts.push(patterns());

    /* title */
    parts.push(
      '<text x="' +
        PAD_L +
        '" y="16" class="cutaway-title">' +
        esc(options.title || "Dwarsdoorsnede op schaal") +
        "</text>"
    );

    /* scale bar left */
    var barX = 28;
    parts.push(
      '<line x1="' +
        barX +
        '" y1="' +
        PAD_T +
        '" x2="' +
        barX +
        '" y2="' +
        (PAD_T + plotH) +
        '" stroke="#334155" stroke-width="2"/>'
    );
    /* ticks every ~50mm or proportional */
    var tickEvery = scaled.totalMm > 800 ? 100 : 50;
    for (var mm = 0; mm <= scaled.totalMm + 0.1; mm += tickEvery) {
      var ty = PAD_T + (mm / scaled.totalMm) * plotH;
      parts.push(
        '<line x1="' +
          (barX - 5) +
          '" y1="' +
          ty +
          '" x2="' +
          (barX + 5) +
          '" y2="' +
          ty +
          '" stroke="#334155" stroke-width="1.5"/>'
      );
      parts.push(
        '<text x="' +
          (barX - 10) +
          '" y="' +
          (ty + 4) +
          '" text-anchor="end" class="cutaway-tick">' +
          Math.round(mm) +
          "</text>"
      );
    }
    parts.push(
      '<text x="' +
        barX +
        '" y="' +
        (PAD_T + plotH + 22) +
        '" text-anchor="middle" class="cutaway-tick">mm</text>'
    );

    /* layers top → bottom */
    scaled.rows.forEach(function (row, idx) {
      var L = row.L;
      var h = row.h;
      var kind = L.kind || "default";
      var fill = L.fill || layerFill(kind);
      if (kind === "grond") fill = "url(#rc-soil)";
      var x = PAD_L;
      var g =
        '<g class="cutaway-layer" data-key="' +
        esc(L.key || "") +
        '" transform="translate(' +
        x +
        "," +
        y +
        ')" filter="url(#rc-soft)">' +
        '<rect width="' +
        plotW +
        '" height="' +
        h +
        '" rx="6" ry="6" fill="' +
        fill +
        '" stroke="rgba(15,23,42,0.15)" stroke-width="1"/>' +
        '<svg width="' +
        plotW +
        '" height="' +
        h +
        '" x="0" y="0">' +
        overlayFor(kind, L.wap) +
        "</svg>";

      /* in-layer label if tall enough */
      if (h >= 34) {
        g +=
          '<text x="14" y="' +
          Math.min(h - 10, 22) +
          '" class="cutaway-inlabel">' +
          esc(L.label || "") +
          (row.mm ? " · " + Math.round(row.mm) + " mm" : "") +
          "</text>";
      }
      g += "</g>";

      /* side annotation */
      var midY = y + h / 2;
      var ax = PAD_L + plotW + 12;
      parts.push(
        '<line x1="' +
          (PAD_L + plotW) +
          '" y1="' +
          midY +
          '" x2="' +
          ax +
          '" y2="' +
          midY +
          '" stroke="#94a3b8" stroke-width="1"/>'
      );
      parts.push(
        '<circle cx="' +
          (ax + 4) +
          '" cy="' +
          midY +
          '" r="4" fill="' +
          (typeof fill === "string" && fill.indexOf("url") === 0 ? layerFill(kind) : fill) +
          '" stroke="#fff" stroke-width="1"/>'
      );
      parts.push(
        '<text x="' +
          (ax + 14) +
          '" y="' +
          (midY - 4) +
          '" class="cutaway-ann-title">' +
          esc(L.label || "") +
          "</text>"
      );
      parts.push(
        '<text x="' +
          (ax + 14) +
          '" y="' +
          (midY + 12) +
          '" class="cutaway-ann-mm">' +
          Math.round(row.mm) +
          " mm" +
          (L.note ? " · " + esc(L.note) : "") +
          "</text>"
      );

      parts.push(g);
      y += h;
    });

    /* total */
    parts.push(
      '<text x="' +
        (PAD_L + plotW / 2) +
        '" y="' +
        (PAD_T + plotH + 28) +
        '" text-anchor="middle" class="cutaway-total">Totale opbouw (indicatief) · ' +
        Math.round(scaled.totalMm) +
        " mm · schaal ≈ " +
        scaled.scale.toFixed(2) +
        " px/mm</text>"
    );

    el.innerHTML =
      '<svg class="cutaway-svg" viewBox="0 0 ' +
      WIDTH +
      " " +
      svgH +
      '" width="100%" role="img" aria-label="Dwarsdoorsnede laagopbouw">' +
      parts.join("") +
      "</svg>";
  }

  root.RomfixCutaway = { render: render, FILL: FILL };
})(typeof window !== "undefined" ? window : globalThis);
