(function () {
  const OVERHOOGTE_GEWAP_MAX = 150;
  /** Standaard producthoogte funderingswapening (mm) */
  const WAP_FUNDERING_KEUZES = [100, 150, 200];
  /** Werkingsdikte = standaardhoogte + dit bedrag */
  const WAP_FUNDERING_WERKING_EXTRA = 150;

  /** Support Improvement Factor / Modules Improvement Factor (Romfix-terminologie). */
  const SIF_NAME = "Support Improvement Factor";
  const MIF_NAME = "Modules Improvement Factor";

  /**
   * Wapeningsconfiguratie — zelfde ids/labels als prive/Romfix (script.js, live-berekeningen/kern.js).
   * SIF vast per type (Chris/Excel: 5,0 · 7,6 · 10,0) → D19/D20.
   */
  const WAPENING_TYPES = [
    { id: "grid_only", label: "Alleen geogrid", product: "E'Grid", sif: 5.0 },
    { id: "cell_only", label: "Alleen geocel", product: "R'Cel", sif: 7.6 },
    { id: "grid_cell", label: "Geogrid + geocel", product: "E'Grid + R'Cel", sif: 10.0 },
  ];
  const WAPENING_TYPE_DEFAULT = "grid_cell";
  const WAPENING_ID_ALIASES = {
    egrid: "grid_only",
    rcel: "cell_only",
    beide: "grid_cell",
  };

  /** Constructietype onderconstructie bepaalt Capping_Romfix vs RoadBase_Romfix */
  const CONSTRUCTIE_TYPES = [
    {
      id: "onderconstructie",
      label: "Onderconstructie",
      sheet: "capping",
      tab: "Capping (Series 600)",
    },
    {
      id: "beton-fund",
      label: "Beton + fundering",
      sheet: "roadbase",
      tab: "RoadBase (Series 800)",
    },
  ];

  const PRESETS = {
    capping: {
      funderingBasis: 250,
      overhoogte: 200,
      ogvDikte: 300,
      eFundering: 150,
      eOgv: 150,
      eOndergrond: 11,
      wapFundering: 150,
      wapOgv: 200,
      sifFundering: 10,
      sifOgv: 10,
      mifFundering: 4.5,
      mifOgv: 4.8,
      funderingModus: "vrij",
      labels: { fund: "Fundering + overhoogte", ogv: "Ondergrond verbetering" },
    },
    roadbase: {
      funderingBasis: 250,
      overhoogte: 200,
      ogvDikte: 250,
      eFundering: 150,
      eOgv: 150,
      eOndergrond: 105,
      wapFundering: 150,
      wapOgv: 150,
      sifFundering: 10,
      sifOgv: 10,
      mifFundering: 4.3,
      mifOgv: 3.8,
      funderingModus: "vrij",
      labels: { fund: "Fundering + overhoogte", ogv: "Ondergrond verbetering" },
    },
  };

  const MATERIAAL_LAAG = [
    { label: "Menggranulaat", mpa: 400 },
    { label: "Hydraulisch menggranulaat", mpa: 600 },
    { label: "Metselwerkpuin", mpa: 150 },
    { label: "Steenslag/steenmengsels", mpa: 150 },
    { label: "BIMS", mpa: 125 },
    { label: "Schuimglas", mpa: 50 },
  ];

  const MATERIAAL_ONDERGROND = [
    { label: "Zand", mpa: 100 },
    { label: "Goed gegradeerd zand", mpa: 120 },
    { label: "Vaste klei", mpa: 50 },
    { label: "Veen/slappe klei", mpa: 30 },
  ];

  const MATERIAAL_ALLE = MATERIAAL_LAAG.concat(MATERIAAL_ONDERGROND);

  /** BIMS / schuimglas vereisen een dragende druklaag erboven (Thenn + wapening). */
  const LICHT_FUNDERING_LABELS = ["BIMS", "Schuimglas"];
  const DRUKLAAG_DEFAULT_MM = 150;
  const DRUKLAAG_MIN_MM = 80;
  const LICHT_MIN_MM = 50;
  const MATERIAAL_DRUKLAAG = MATERIAAL_LAAG.filter(function (m) {
    return LICHT_FUNDERING_LABELS.indexOf(m.label) < 0;
  });

  /** Vaste equivalente E van hele bovenconstructie (geen Romfix) */
  const BOVEN_E_EQUIVALENT = 5000;
  const BOVEN_LAGEN = [
    {
      id: "klinkers",
      dikteKey: "bovenKlinkers",
      label: "Klinkers",
      note: "ca. 5 cm",
      defaultMm: 50,
      min: 0,
      max: 100,
      step: 5,
      cls: "klinkers",
    },
    {
      id: "asfalt",
      dikteKey: "bovenAsfalt",
      label: "Asfalt",
      note: "max 18 cm",
      defaultMm: 180,
      min: 0,
      max: 180,
      step: 10,
      cls: "asfalt",
    },
    {
      id: "beton",
      dikteKey: "bovenBeton",
      label: "Beton",
      note: "20–25 cm",
      defaultMm: 225,
      min: 200,
      max: 250,
      step: 5,
      cls: "beton",
    },
  ];

  /** Onder klinkers — telt mee in bovenconstructie */
  const BOVEN_STRAATZAND = {
    dikteKey: "bovenStraatzand",
    label: "Straatzand",
    note: "onder klinkers, max 20 cm",
    defaultMm: 40,
    min: 0,
    max: 200,
    step: 10,
  };

  const LAYERS = [
    {
      id: "boven",
      label: "Bovenconstructie",
      hint: "Kies één toplaag (klinkers, asfalt of beton). Bij klinkers: straatzand eronder — samen bovenconstructie.",
    },
    {
      id: "onder",
      label: "Onderconstructie",
      hint: "Fundering + overhoogte en Ondergrond verbetering. Constructietype bepaalt Capping/RoadBase.",
    },
    { id: "grond", label: "Ondergrond", hint: "E-modulus van de ondergrond." },
  ];

  const SUB_LAYERS = {
    fund: {
      label: "Fundering + overhoogte",
      hint:
        "Onderdeel onderconstructie. Overhoogte telt mee in totale funderingdikte.",
    },
    "fund-licht": {
      label: "Licht fundering",
      hint: "BIMS of schuimglas — onder de druklaag, zonder wapening.",
    },
    "fund-druk": {
      label: "Druklaag",
      hint: "Dragende laag boven licht vulmateriaal; materiaal, wapening en MIF hier.",
    },
    ogv: {
      label: "Ondergrond verbetering",
      hint: "Onderdeel onderconstructie. Verbeterlaag op de ondergrond.",
    },
  };

  const FIELDS = {
    boven: {
      materiaal: [],
      wapening: [],
    },
    onder: {
      materiaal: [],
      wapening: [],
    },
    fund: {
      dikte: [
        { key: "funderingBasis", label: "Fundering (nominaal)", unit: "mm", min: 50, max: 500, step: 10 },
        { key: "overhoogte", label: "Overhoogte", unit: "mm", min: 0, max: 300, step: 10 },
      ],
      materiaal: [
        { key: "eFundering", label: "E-modulus vulmateriaal", unit: "MPa", min: 30, max: 600, step: 5 },
      ],
      druklaag: [
        {
          key: "druklaagDikte",
          label: "Dikte druklaag",
          unit: "mm",
          min: 80,
          max: 400,
          step: 10,
        },
        {
          key: "eDruklaag",
          label: "E-modulus druklaag",
          unit: "MPa",
          min: 30,
          max: 600,
          step: 5,
        },
      ],
      wapening: [
        {
          key: "wapFundering",
          label: "Standaard hoogte wapening",
          unit: "mm",
          choices: WAP_FUNDERING_KEUZES,
        },
      ],
    },
    ogv: {
      dikte: [{ key: "ogvDikte", label: "Dikte laag", unit: "mm", min: 50, max: 600, step: 10 }],
      materiaal: [{ key: "eOgv", label: "E-modulus vulmateriaal", unit: "MPa", min: 30, max: 600, step: 1 }],
      wapening: [
        { key: "wapOgv", label: "Werkingsdikte wapening", unit: "mm", min: 50, max: 400, step: 10 },
      ],
    },
    grond: {
      dikte: [],
      materiaal: [{ key: "eOndergrond", label: "E-modulus ondergrond", unit: "MPa", min: 30, max: 600, step: 1 }],
      wapening: [],
    },
  };

  let sheet = "roadbase";
  const EXPERT_SESSION_KEY = "romfix-expert-auth";
  let wapeningFund = true;
  let wapeningOgv = true;
  let selected = "onder";
  let values = {};
  let materiaalKeuze = { eFundering: "", eDruklaag: "", eOgv: "", eOndergrond: "" };

  const tableEl = document.getElementById("table");
  const tableBody = document.querySelector("#table tbody");
  const pakketSummaryEl = document.getElementById("pakket-summary");
  const visualGewEl = document.getElementById("visual-gew");
  const visualOngEl = document.getElementById("visual-ong");
  const layerTabsEl = document.getElementById("layer-tabs");
  const panelTitle = document.getElementById("panel-title");
  const panelHint = document.getElementById("panel-hint");
  const panelFields = document.getElementById("panel-fields");
  const expertDashboardEl = document.getElementById("expert-dashboard");
  const standardViewEl = document.getElementById("standard-view");
  const expertToggleEl = document.getElementById("expert-toggle");
  const guideToggleEl = document.getElementById("guide-toggle");
  const guidePanelEl = document.getElementById("guide-panel");
  const tableToggleEl = document.getElementById("table-toggle");
  const tableWrapEl = document.getElementById("table-wrap");
  const expertLoginEl = document.getElementById("expert-login");
  const expertPasswordEl = document.getElementById("expert-password");
  const expertLoginErrorEl = document.getElementById("expert-login-error");
  const expertLoginSubmitEl = document.getElementById("expert-login-submit");
  const expertLoginCancelEl = document.getElementById("expert-login-cancel");

  let expertMode = false;
  let expertDashBuilt = false;
  let expertEventsBound = false;
  let calcCache = null;
  let mifLookupMeta = { fund: null, ogv: null };

  function invalidateCalcCache() {
    calcCache = null;
  }

  function mifKeyForLayer(layer) {
    return layer === "fund" ? "mifFundering" : "mifOgv";
  }

  /** Ongewapende equivalente E onder fundering (Excel D14) — as onderbouw voor fund-MIF. */
  function mifOnderbouwFund() {
    const ong = runCalc(false, false);
    const d14 = ong.output.D14;
    return Math.max(8, Math.min(220, d14 || values.eOndergrond || 40));
  }

  function fieldAffectsMif(key) {
    return (
      key === "eOndergrond" ||
      key === "eFundering" ||
      key === "eOgv" ||
      key === "ogvDikte" ||
      key === "funderingBasis" ||
      key === "overhoogte" ||
      key === "druklaagDikte" ||
      key === "eDruklaag"
    );
  }

  function normalizeLichtFunderingLabel(label) {
    if (!label) return "";
    const s = String(label).trim();
    if (s === "Schuimglas" || s === "schuimglas" || s === "Glasschuim" || s === "glasschuim") {
      return "Schuimglas";
    }
    if (s === "BIMS" || s === "bims") return "BIMS";
    return "";
  }

  function isLichtFunderingLabel(label) {
    return (
      LICHT_FUNDERING_LABELS.indexOf(label) >= 0 ||
      normalizeLichtFunderingLabel(label) !== ""
    );
  }

  function normalizeMateriaalKeuzeAliases() {
    const licht = normalizeLichtFunderingLabel(materiaalKeuze.eFundering);
    if (licht) materiaalKeuze.eFundering = licht;
  }

  function lichtFunderingEntryForLabel(label) {
    const chosen = normalizeLichtFunderingLabel(label) || label;
    if (!chosen) return null;
    return (
      MATERIAAL_LAAG.find(function (m) {
        return m.label === chosen || normalizeLichtFunderingLabel(m.label) === chosen;
      }) || null
    );
  }

  function isLichtFunderingActive() {
    const chosen = normalizeLichtFunderingLabel(materiaalKeuze.eFundering) || materiaalKeuze.eFundering;
    if (chosen) {
      if (!isLichtFunderingLabel(chosen)) return false;
      const licht = lichtFunderingEntryForLabel(chosen);
      return licht ? values.eFundering === licht.mpa : true;
    }
    const m = MATERIAAL_LAAG.find(function (x) {
      return x.mpa === values.eFundering;
    });
    return !!(m && isLichtFunderingLabel(m.label));
  }

  function isDruklaagActief() {
    return isLichtFunderingActive();
  }

  function clampDruklaagDiktes() {
    if (!isDruklaagActief()) return;
    const basis = values.funderingBasis || 0;
    let druk = Number(values.druklaagDikte) || DRUKLAAG_DEFAULT_MM;
    druk = Math.max(DRUKLAAG_MIN_MM, Math.min(basis - LICHT_MIN_MM, druk));
    if (basis < DRUKLAAG_MIN_MM + LICHT_MIN_MM) {
      druk = Math.max(DRUKLAAG_MIN_MM, Math.min(basis, druk));
    }
    values.druklaagDikte = druk;
  }

  function exitLichtFundering() {
    const druk = materiaalMatch("eDruklaag", MATERIAAL_DRUKLAAG);
    const fallback = MATERIAAL_LAAG.find(function (m) {
      return m.label === "Steenslag/steenmengsels";
    });
    const target =
      druk ||
      fallback ||
      MATERIAAL_LAAG.find(function (m) {
        return !isLichtFunderingLabel(m.label);
      });
    if (!target) return;
    materiaalKeuze.eFundering = target.label;
    values.eFundering = target.mpa;
    values.druklaagAan = false;
    values.eLichtFundering = values.eFundering;
    if (selected === "fund-licht" || selected === "fund-druk") selected = "fund";
    invalidateCalcCache();
    render();
  }

  function exitLichtFunderingBtnHtml() {
    return (
      '<p class="field-note exit-licht-wrap">' +
      '<button type="button" class="exit-licht-fundering layer-jump">' +
      "↩ Terug naar standaard fundering" +
      "</button>" +
      ' <span class="exit-licht-hint">— profiel wordt één laag; materiaal van de druklaag wordt overgenomen.</span></p>'
    );
  }

  function syncDruklaagFromFundering() {
    const lichtActive = isLichtFunderingActive();
    const wasDruklaag = !!values.druklaagAan;
    if (lichtActive) {
      values.druklaagAan = true;
      values.eLichtFundering = values.eFundering;
      if (!values.eDruklaag) values.eDruklaag = 150;
      if (!values.druklaagDikte) values.druklaagDikte = DRUKLAAG_DEFAULT_MM;
      if (!materiaalKeuze.eDruklaag) {
        materiaalKeuze.eDruklaag = "Steenslag/steenmengsels";
      }
      clampDruklaagDiktes();
      if (!wasDruklaag && selected === "fund") selected = "fund-druk";
    } else {
      values.druklaagAan = false;
      values.eLichtFundering = values.eFundering;
      syncMateriaalKeuzeFromValues("eFundering");
      if (wasDruklaag && (selected === "fund-druk" || selected === "fund-licht")) {
        selected = "fund";
      }
    }
  }

  function syncMifFromWapening() {
    if (typeof window.RomfixMif === "undefined") return;
    if (wapeningFund) {
      const info = window.RomfixMif.lookupMif(
        normalizeWapeningId(values.wapTypeFund || WAPENING_TYPE_DEFAULT),
        mifOnderbouwFund(),
        isDruklaagActief() ? values.eDruklaag : values.eFundering
      );
      values.mifFundering = info.mif;
      mifLookupMeta.fund = info;
    } else {
      mifLookupMeta.fund = null;
    }
    if (wapeningOgv) {
      const info = window.RomfixMif.lookupMif(
        normalizeWapeningId(values.wapTypeOgv || WAPENING_TYPE_DEFAULT),
        values.eOndergrond,
        values.eOgv
      );
      values.mifOgv = info.mif;
      mifLookupMeta.ogv = info;
    } else {
      mifLookupMeta.ogv = null;
    }
  }

  function formatFactor(n) {
    return String(n).replace(".", ",");
  }

  function normalizeWapeningId(id) {
    return WAPENING_ID_ALIASES[id] || id;
  }

  function sifExcelRef(layer) {
    return layer === "fund" ? "D19" : "D20";
  }

  function mifExcelRef(layer) {
    return layer === "fund" ? "E19" : "E20";
  }

  function sifFieldLabel(layer) {
    return sifExcelRef(layer) + " SIF (-) · " + SIF_NAME;
  }

  function mifFieldLabel(layer) {
    return mifExcelRef(layer) + " MIF (-) · " + MIF_NAME;
  }

  function wapeningOptionLabel(t) {
    return t.label + " — " + t.product + " (SIF " + formatFactor(t.sif) + ")";
  }

  function factorLegendNote() {
    return (
      '<p class="field-note factor-legend">' +
      "<strong>SIF</strong> = " +
      SIF_NAME +
      " · <strong>MIF</strong> = " +
      MIF_NAME +
      "</p>"
    );
  }

  function mifNoteHtml(layer, on) {
    const info = layer === "fund" ? mifLookupMeta.fund : mifLookupMeta.ogv;
    if (!on || !info) {
      return (
        "Automatisch uit ROMFIX " +
        MIF_NAME +
        " (MIF)-tabel (2D: stijfheid onderbouw × stijfheid invulling E In)."
      );
    }
    let extra =
      layer === "fund"
        ? " Onderbouw-as = ongewapende equivalente E onder fundering (D14)."
        : " Onderbouw-as = E-modulus ondergrond (C15).";
    return (
      "ROMFIX-tabel <strong>" +
      info.tabel +
      "</strong> · stijfheid onderbouw " +
      info.eOnderbouw +
      " MPa × E In " +
      info.eInfill +
      " MPa (2D-interpolatie)." +
      extra
    );
  }

  function mifDisplayHtml(layer, disabled) {
    const on = wapeningForLayer(layer);
    const key = mifKeyForLayer(layer);
    const mifVal = on ? values[key] : "—";
    return (
      '<div class="field mif-auto-field' +
      (disabled || !on ? " field--disabled" : "") +
      '">' +
      '<div class="field-head"><span>' +
      mifFieldLabel(layer) +
      "</span>" +
      '<span class="field-val" id="v-' +
      key +
      '">' +
      mifVal +
      " —</span></div>" +
      '<p class="field-note" id="mif-note-' +
      layer +
      '">' +
      mifNoteHtml(layer, on) +
      "</p></div>"
    );
  }

  function refreshMifDisplays() {
    ["fund", "ogv"].forEach(function (layer) {
      const key = mifKeyForLayer(layer);
      const valEl = document.getElementById("v-" + key);
      const noteEl = document.getElementById("mif-note-" + layer);
      const on = wapeningForLayer(layer);
      if (valEl) valEl.textContent = on ? values[key] + " —" : "— —";
      if (noteEl) noteEl.innerHTML = mifNoteHtml(layer, on);
    });
  }

  /** Vier hoeken van het wapening-raster — elk slider-event herberekent max. één keer. */
  function getCalcCache() {
    if (!calcCache) {
      calcCache = {
        ff: runCalc(false, false),
        tf: runCalc(true, false),
        ft: runCalc(false, true),
        tt: runCalc(true, true),
      };
    }
    return calcCache;
  }

  function calcAt(fundWap, ogvWap) {
    const c = getCalcCache();
    if (!fundWap && !ogvWap) return c.ff;
    if (fundWap && !ogvWap) return c.tf;
    if (!fundWap && ogvWap) return c.ft;
    return c.tt;
  }

  function wapeningForLayer(id) {
    if (id === "fund") return wapeningFund;
    if (id === "ogv") return wapeningOgv;
    return false;
  }

  function normalizeWapFundering(mm) {
    const n = Number(mm);
    if (WAP_FUNDERING_KEUZES.indexOf(n) >= 0) return n;
    return WAP_FUNDERING_KEUZES.reduce(function (best, opt) {
      return Math.abs(opt - n) < Math.abs(best - n) ? opt : best;
    }, WAP_FUNDERING_KEUZES[0]);
  }

  /**
   * Werkingsdikte funderingswapening (B19).
   * Rekentechnisch: standaard producthoogte + max. OVERHOOGTE_GEWAP_MAX (150 mm)
   * van de overhoogte telt als gewapend. Overhoogte daarboven telt niet mee.
   */
  function wapFunderingWerkingsdikte(standaardMm, dikteTotaal, overhoogteMm) {
    const standaard = Number(standaardMm) || 0;
    const totaal = Number(dikteTotaal) || 0;
    const oh = Math.max(0, Number(overhoogteMm) || 0);
    const ohGew = Math.min(oh, OVERHOOGTE_GEWAP_MAX);
    return Math.min(totaal, standaard + ohGew);
  }

  function fundMeta(fundWap) {
    const basis = values.funderingBasis || 0;
    const oh = values.overhoogte || 0;
    const dikteTotaal = basis + oh;
    const druklaagAan = isDruklaagActief();
    const drukBasis = druklaagAan ? Number(values.druklaagDikte) || DRUKLAAG_DEFAULT_MM : basis;
    const lichtDikte = druklaagAan ? Math.max(0, basis - drukBasis) : 0;
    const drukStackMm = druklaagAan ? drukBasis + oh : dikteTotaal;
    const ohGew = Math.min(oh, OVERHOOGTE_GEWAP_MAX);
    const ohOng = Math.max(0, oh - OVERHOOGTE_GEWAP_MAX);
    const fundOn = fundWap === undefined ? wapeningFund : fundWap;
    const standaardWap = normalizeWapFundering(values.wapFundering);
    let wapDikte = 0;
    if (fundOn) {
      /* drukStackMm = basis(+druk) + overhoogte; oh telt max 150 mm mee als gewapend */
      wapDikte = wapFunderingWerkingsdikte(standaardWap, drukStackMm, oh);
    }
    return {
      basis,
      oh,
      dikteTotaal,
      druklaagAan,
      drukBasis,
      lichtDikte,
      drukStackMm,
      ohGew,
      ohOng,
      standaardWap,
      wapDikte,
      eLicht: values.eLichtFundering || values.eFundering,
      eDruk: values.eDruklaag || values.eFundering,
    };
  }

  function excelInvoer(fundOn, ogvOn) {
    const f = fundMeta(fundOn);
    const inp = {
      sheet,
      B12: values.bovenDikte,
      B13: f.dikteTotaal,
      B14: values.ogvDikte,
      C13: f.druklaagAan ? f.eDruk : values.eFundering,
      C14: values.eOgv,
      C15: values.eOndergrond,
      B19: fundOn ? f.wapDikte : 0,
      B20: ogvOn ? values.wapOgv : 0,
      D19: values.sifFundering,
      D20: values.sifOgv,
      E19: values.mifFundering,
      E20: values.mifOgv,
      F13: values.funderingModus,
    };
    if (f.druklaagAan && f.lichtDikte > 0) {
      inp.B13Licht = f.lichtDikte;
      inp.C13Licht = f.eLicht;
    }
    return inp;
  }

  /** fundWap / ogvWap: expliciet per laag; undefined = huidige schakelaar */
  function runCalc(fundWap, ogvWap) {
    const fundOn = fundWap === undefined ? wapeningFund : fundWap;
    const ogvOn = ogvWap === undefined ? wapeningOgv : ogvWap;
    return window.computeRomfixWerkboek(excelInvoer(fundOn, ogvOn));
  }

  function ogvLabel() {
    return PRESETS[sheet].labels.ogv;
  }

  function constructieBySheet(s) {
    return CONSTRUCTIE_TYPES.find(function (c) {
      return c.sheet === s;
    });
  }

  function inferSheet() {
    const c = CONSTRUCTIE_TYPES.find(function (x) {
      return x.id === values.constructieType;
    });
    return c ? c.sheet : "capping";
  }

  function onderconstructieMm() {
    const f = fundMeta(wapeningFund);
    return f.dikteTotaal + (values.ogvDikte || 0);
  }

  function onderconstructieOmschrijving() {
    const f = fundMeta(wapeningFund);
    return f.dikteTotaal + "+" + values.ogvDikte + "=" + onderconstructieMm();
  }

  function isOnderGroep(id) {
    return id === "onder" || id === "fund" || id === "ogv" || id === "fund-licht" || id === "fund-druk";
  }

  function isFundSubLayer(id) {
    return id === "fund-licht" || id === "fund-druk";
  }

  function panelLayerMeta(id) {
    if (SUB_LAYERS[id]) return SUB_LAYERS[id];
    return LAYERS.find(function (L) {
      return L.id === id;
    });
  }

  function ensureStandardSheet() {
    let changed = false;
    if (sheet !== "roadbase") {
      sheet = "roadbase";
      changed = true;
    }
    if (values.constructieType !== "beton-fund") {
      values.constructieType = "beton-fund";
      changed = true;
    }
    return changed;
  }

  function syncSheetFromInvoer() {
    if (!expertMode) {
      const changed = ensureStandardSheet();
      return changed;
    }
    const next = inferSheet();
    const changed = next !== sheet;
    sheet = next;
    renderSheetTabs();
    return changed;
  }

  function expertSheetTabsHtml() {
    return (
      '<div class="expert-sheet-tabs" role="tablist" aria-label="Berekening">' +
      CONSTRUCTIE_TYPES.map(function (c) {
        return (
          '<button type="button" class="expert-sheet-tab' +
          (sheet === c.sheet ? " active" : "") +
          '" data-sheet="' +
          c.sheet +
          '" role="tab" aria-selected="' +
          (sheet === c.sheet) +
          '">' +
          c.tab +
          "</button>"
        );
      }).join("") +
      "</div>"
    );
  }

  function renderSheetTabs() {
    document.querySelectorAll(".expert-sheet-tab").forEach(function (btn) {
      const active = btn.dataset.sheet === sheet;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function switchExpertSheet(nextSheet) {
    if (!expertMode || nextSheet === sheet) return;
    const constructie = constructieBySheet(nextSheet);
    sheet = nextSheet;
    if (constructie) values.constructieType = constructie.id;
    expertDashBuilt = false;
    render();
  }

  function constructieSectionHtml() {
    const cur = values.constructieType;
    const active = constructieBySheet(sheet);
    let html =
      '<div class="field-section">' +
      '<div class="field-section-title">Constructietype</div>' +
      '<div class="field">' +
      '<label class="materiaal-label" for="constructie-type">Type</label>' +
      '<select id="constructie-type" class="materiaal-select">';
    CONSTRUCTIE_TYPES.forEach(function (c) {
      html +=
        '<option value="' +
        c.id +
        '"' +
        (cur === c.id ? " selected" : "") +
        ">" +
        c.label +
        "</option>";
    });
    html +=
      "</select>" +
      '<p class="field-note sheet-note">Actieve berekening: <strong>' +
      (active ? active.tab : "") +
      "</strong> (automatisch)</p></div></div>";
    return html;
  }

  function loadPreset(s) {
    sheet = s;
    const p = PRESETS[sheet];
    const constructie = constructieBySheet(s);
    wapeningFund = true;
    wapeningOgv = true;
    materiaalKeuze = {
      eFundering: "Steenslag/steenmengsels",
      eOgv: "Steenslag/steenmengsels",
      eOndergrond: "",
    };
    const bovenToplaag = s === "capping" ? "klinkers" : "beton";
    const mm = {};
    BOVEN_LAGEN.forEach(function (L) {
      mm[L.dikteKey] = L.defaultMm;
    });
    const activeLaag = BOVEN_LAGEN.find(function (L) {
      return L.id === bovenToplaag;
    });
    const straatzandMm = bovenToplaag === "klinkers" ? BOVEN_STRAATZAND.defaultMm : 0;
    values = {
      constructieType: constructie ? constructie.id : "onderconstructie",
      bovenToplaag: bovenToplaag,
      bovenKlinkers: mm.bovenKlinkers,
      bovenAsfalt: mm.bovenAsfalt,
      bovenBeton: mm.bovenBeton,
      bovenStraatzand: straatzandMm,
      bovenDikte: (activeLaag ? activeLaag.defaultMm : 0) + straatzandMm,
      funderingBasis: p.funderingBasis,
      overhoogte: p.overhoogte,
      ogvDikte: p.ogvDikte,
      eFundering: p.eFundering,
      eOgv: p.eOgv,
      eOndergrond: p.eOndergrond,
      wapFundering: normalizeWapFundering(p.wapFundering),
      wapOgv: p.wapOgv,
      sifFundering: p.sifFundering,
      sifOgv: p.sifOgv,
      wapTypeFund: WAPENING_TYPE_DEFAULT,
      wapTypeOgv: WAPENING_TYPE_DEFAULT,
      mifFundering: 0,
      mifOgv: 0,
      funderingModus: p.funderingModus,
      druklaagAan: false,
      druklaagDikte: DRUKLAAG_DEFAULT_MM,
      eDruklaag: 150,
      eLichtFundering: p.eFundering,
    };
    syncWapeningTypesFromSif();
    syncDruklaagFromFundering();
    syncMifFromWapening();
  }

  function wapeningTypeById(id) {
    const norm = normalizeWapeningId(id);
    return WAPENING_TYPES.find(function (t) {
      return t.id === norm;
    });
  }

  function wapeningTypeKey(layer) {
    return layer === "fund" ? "wapTypeFund" : "wapTypeOgv";
  }

  function sifKeyForLayer(layer) {
    return layer === "fund" ? "sifFundering" : "sifOgv";
  }

  function wapeningTypeLabel(typeId) {
    const t = wapeningTypeById(typeId);
    return t ? wapeningOptionLabel(t) : "—";
  }

  function wapeningTypeFromSif(sif) {
    const n = Number(sif);
    return (
      WAPENING_TYPES.find(function (t) {
        return t.sif === n;
      }) || null
    );
  }

  function syncWapeningTypesFromSif() {
    ["fund", "ogv"].forEach(function (layer) {
      const typeKey = wapeningTypeKey(layer);
      const sifKey = sifKeyForLayer(layer);
      const match = wapeningTypeFromSif(values[sifKey]);
      if (match) values[typeKey] = match.id;
      else if (!values[typeKey]) values[typeKey] = WAPENING_TYPE_DEFAULT;
      values[typeKey] = normalizeWapeningId(values[typeKey]);
    });
  }

  function wapeningFieldsExceptSif(layer) {
    const sifKey = sifKeyForLayer(layer);
    return FIELDS[layer].wapening.filter(function (f) {
      return f.key !== sifKey;
    });
  }

  function wapeningTypeHtml(layer, disabled) {
    const typeKey = wapeningTypeKey(layer);
    const sifKey = sifKeyForLayer(layer);
    const curType = normalizeWapeningId(values[typeKey] || WAPENING_TYPE_DEFAULT);
    const cur = wapeningTypeById(curType);
    let opts = "";
    WAPENING_TYPES.forEach(function (t) {
      opts +=
        '<option value="' +
        t.id +
        '" title="SIF ' +
        formatFactor(t.sif) +
        " — " +
        SIF_NAME +
        '"' +
        (curType === t.id ? " selected" : "") +
        ">" +
        wapeningOptionLabel(t) +
        "</option>";
    });
    return (
      '<div class="field wapening-type-field' +
      (disabled ? " field--disabled" : "") +
      '">' +
      '<label class="materiaal-label" for="wap-type-' +
      layer +
      '">Wapeningsconfiguratie</label>' +
      '<select id="wap-type-' +
      layer +
      '" class="wapening-type-select" data-layer="' +
      layer +
      '"' +
      (disabled ? " disabled" : "") +
      ">" +
      opts +
      "</select>" +
      '<p class="field-note" id="wap-type-note-' +
      layer +
      '">' +
      sifFieldLabel(layer) +
      ': <strong>' +
      formatFactor(values[sifKey]) +
      "</strong>" +
      (cur ? " · " + cur.product : "") +
      "</p>" +
      factorLegendNote() +
      "</div>"
    );
  }

  function applyWapeningType(layer, typeId) {
    const t = wapeningTypeById(typeId);
    if (!t) return;
    values[wapeningTypeKey(layer)] = t.id;
    values[sifKeyForLayer(layer)] = t.sif;
    syncMifFromWapening();
    invalidateCalcCache();
    if (expertMode) {
      refreshExpertLive();
      return;
    }
    if (selected === "fund" || selected === "ogv" || selected === "onder") {
      renderPanel();
    }
    syncMateriaalEquivalentNotes();
    renderPakketSummary();
    renderVisual();
    renderTable();
    renderLayerTabs();
  }

  const VISUAL_PX_PER_MM = 0.55;
  const VISUAL_HEIGHT_MIN = 280;
  const VISUAL_HEIGHT_MAX = 960;
  const GROND_VISUAL_RATIO = 0.075;
  /** Minimale hoogte in profiel als laag 0 mm is — blijft zichtbaar met label + MPa */
  const MIN_LAYER_VISUAL_PX = 48;

  function factor(ong, gew) {
    return ong > 0 ? Math.round((gew / ong) * 10) / 10 : "—";
  }

  function bovenLaagAan(laag) {
    return values.bovenToplaag === laag.id;
  }

  function bovenActieveLaag() {
    return BOVEN_LAGEN.find(function (L) {
      return L.id === values.bovenToplaag;
    });
  }

  function bovenLaagMm(laag) {
    return bovenLaagAan(laag) ? values[laag.dikteKey] || 0 : 0;
  }

  function bovenStraatzandActief() {
    return values.bovenToplaag === "klinkers";
  }

  function bovenStraatzandMm() {
    return bovenStraatzandActief() ? values.bovenStraatzand || 0 : 0;
  }

  function bovenTopDikteSum() {
    return (
      BOVEN_LAGEN.reduce(function (sum, L) {
        return sum + bovenLaagMm(L);
      }, 0) + bovenStraatzandMm()
    );
  }

  function bovenDikteOmschrijving() {
    const L = bovenActieveLaag();
    if (!L) return "0";
    const mm = bovenLaagMm(L);
    const sz = bovenStraatzandMm();
    if (L.id === "klinkers" && sz > 0) {
      return L.label + " " + mm + " + straatzand " + sz;
    }
    return L.label + " " + mm;
  }

  function bovenOmschrijving() {
    const top = bovenTopDikteSum();
    if (top <= 0) return "geen toplaag";
    return bovenDikteOmschrijving();
  }

  function syncBovenDikte() {
    values.bovenDikte = bovenTopDikteSum();
  }

  function bovenLagenSectionHtml() {
    const active = bovenActieveLaag();
    let html =
      '<div class="field-section">' +
      '<div class="field-section-title">Kies toplaag</div>' +
      '<p class="field-note">Één laag: klinkers, asfalt of beton.</p>' +
      '<div class="boven-keuze" role="radiogroup" aria-label="Toplaag">';
    BOVEN_LAGEN.forEach(function (L) {
      const on = bovenLaagAan(L);
      html +=
        '<label class="boven-keuze-opt' +
        (on ? " boven-keuze-opt--active" : "") +
        '">' +
        '<input type="radio" name="boven-toplaag" value="' +
        L.id +
        '" data-boven-toplaag="1"' +
        (on ? " checked" : "") +
        " />" +
        "<span><strong>" +
        L.label +
        "</strong>" +
        (L.note ? ' <span class="toggle-note">(' + L.note + ")</span>" : "") +
        "</span></label>";
    });
    html += "</div>";
    if (active) {
      html +=
        '<div class="field boven-laag-field">' +
        fieldHtml(
          {
            key: active.dikteKey,
            label: "Dikte " + active.label.toLowerCase(),
            unit: "mm",
            min: active.min,
            max: active.max,
            step: active.step,
          },
          false
        ) +
        "</div>";
    }
    if (active && active.id === "klinkers") {
      html +=
        '<div class="field boven-laag-field boven-laag-field--sub">' +
        '<p class="field-note">Laag tussen klinkers en onderconstructie — schaal in profiel beweegt mee (0–200 mm).</p>' +
        fieldHtml(
          {
            key: BOVEN_STRAATZAND.dikteKey,
            label: "Dikte straatzand (max 20 cm)",
            unit: "mm",
            min: BOVEN_STRAATZAND.min,
            max: BOVEN_STRAATZAND.max,
            step: BOVEN_STRAATZAND.step,
          },
          false
        ) +
        "</div>";
    }
    html += "</div>";
    return html;
  }

  function onderPanelExtra() {
    const f = fundMeta(wapeningFund);
    return (
      '<div class="panel-extra">' +
      "<strong>Onderconstructie:</strong> " +
      onderconstructieOmschrijving() +
      " mm<br>" +
      "<strong>· Fundering:</strong> " +
      f.dikteTotaal +
      " mm<br>" +
      "<strong>· " + ogvLabel() + ":</strong> " +
      values.ogvDikte +
      " mm<br>" +
      pakketPanelLine() +
      "</div>"
    );
  }

  function onderconstructieOverviewHtml() {
    const f = fundMeta(wapeningFund);
    const p = PRESETS[sheet];
    return (
      '<div class="field-section">' +
      '<div class="field-section-title">Deellagen</div>' +
      '<div class="onder-sub-btns">' +
      '<button type="button" class="layer-jump" data-jump="fund">' +
      p.labels.fund +
      " · " +
      f.dikteTotaal +
      " mm" +
      (wapeningFund ? ' <span class="wap-badge">W</span>' : "") +
      "</button>" +
      '<button type="button" class="layer-jump" data-jump="ogv">' +
      p.labels.ogv +
      " · " +
      values.ogvDikte +
      " mm" +
      (wapeningOgv ? ' <span class="wap-badge">W</span>' : "") +
      "</button>" +
      "</div></div>" +
      laagMateriaalInlineHtml("fund", p.labels.fund) +
      laagMateriaalInlineHtml("ogv", p.labels.ogv)
    );
  }

  function layerEquivalentText(layerKey) {
    if (layerKey === "fund") {
      const ong = calcAt(false, wapeningOgv);
      const gew = calcAt(true, wapeningOgv);
      if (wapeningFund) return ong.output.D13 + " → " + gew.output.E13 + " MPa";
      return ong.output.D13 + " MPa";
    }
    if (layerKey === "ogv") {
      const ong = calcAt(wapeningFund, false);
      const gew = calcAt(wapeningFund, true);
      if (wapeningOgv) return ong.output.D14 + " → " + gew.output.E14 + " MPa";
      return ong.output.D14 + " MPa";
    }
    return "";
  }

  function materiaalEquivalentHtml(layerKey) {
    const eq = layerEquivalentText(layerKey);
    if (!eq) return "";
    return (
      '<p class="field-note materiaal-equiv" data-equiv-layer="' +
      layerKey +
      '"><strong>Equivalente stijfheid</strong> (vulmateriaal + onderliggende lagen): ' +
      eq +
      "</p>"
    );
  }

  function syncMateriaalEquivalentNotes(root) {
    const scope = root || panelFields;
    if (!scope) return;
    scope.querySelectorAll("[data-equiv-layer]").forEach(function (el) {
      const html = materiaalEquivalentHtml(el.dataset.equivLayer);
      if (html) el.outerHTML = html;
    });
  }

  function laagMateriaalInlineHtml(layerKey, label) {
    const materiaal = FIELDS[layerKey].materiaal;
    if (!materiaal.length) return "";
    const lichtModus = layerKey === "fund" && isDruklaagActief();
    return (
      '<div class="field-section field-section--' +
      layerKey +
      '-materiaal">' +
      '<div class="field-section-title">' +
      label +
      (lichtModus ? " · Licht vulmateriaal (BIMS/schuimglas)" : " · Materiaal") +
      "</div>" +
      (lichtModus
        ? '<p class="field-note">Wijzig hier het licht materiaal, niet de druklaag. Of kies ↩ standaard fundering.</p>'
        : "") +
      materiaal
        .map(function (f) {
          return materiaalFieldHtml(f);
        })
        .join("") +
      (lichtModus ? exitLichtFunderingBtnHtml() : "") +
      materiaalEquivalentHtml(layerKey) +
      "</div>"
    );
  }

  function pakketPanelLine() {
    const pk = pakketMeta();
    return (
      "<strong>Totale pakketdikte:</strong> " +
      pk.totaal +
      " mm (" +
      pk.omschrijving +
      ")"
    );
  }

  function bovenPanelExtra() {
    const L = bovenActieveLaag();
    const warn =
      values.bovenDikte <= 0
        ? '<br><strong class="warn">Kies een toplaag met dikte &gt; 0.</strong>'
        : "";
    const sz = bovenStraatzandMm();
    return (
      '<div class="panel-extra">' +
      "<strong>Toplaag:</strong> " +
      (L ? L.label + " · " + bovenLaagMm(L) + " mm" : "geen") +
      (sz > 0 ? "<br><strong>Straatzand:</strong> " + sz + " mm" : "") +
      (L && sz > 0
        ? "<br><strong>Bovenconstructie totaal:</strong> " + bovenTopDikteSum() + " mm"
        : "") +
      "<br>" +
      pakketPanelLine() +
      "<br>" +
      "<strong>Equivalent E:</strong> " +
      BOVEN_E_EQUIVALENT +
      " MPa — vaste stijfheid bovenconstructie (geen Romfix)" +
      warn +
      "</div>"
    );
  }

  function pakketMeta() {
    const f = fundMeta(wapeningFund);
    const boven = values.bovenDikte || 0;
    const fundering = f.dikteTotaal;
    const ogv = values.ogvDikte || 0;
    const totaal = boven + fundering + ogv;
    return {
      boven: boven,
      fundering: fundering,
      ogv: ogv,
      totaal: totaal,
      omschrijving: boven + "+" + fundering + "+" + ogv + "=" + totaal,
    };
  }

  function renderPakketSummary() {
    if (!pakketSummaryEl) return;
    const pk = pakketMeta();
    const m = (pk.totaal / 1000).toFixed(2).replace(".", ",");
    pakketSummaryEl.innerHTML =
      '<div class="kpi-bar__main">' +
      '<span class="kpi-bar__label">Pakketdikte</span>' +
      '<span class="kpi-bar__value">' +
      pk.totaal +
      ' <small>mm</small> <span class="kpi-bar__m">(' +
      m +
      " m)</span></span></div>" +
      '<div class="kpi-bar__chips">' +
      '<span class="kpi-chip">Boven <strong>' +
      pk.boven +
      " mm</strong></span>" +
      '<span class="kpi-chip">Fundering <strong>' +
      pk.fundering +
      " mm</strong></span>" +
      '<span class="kpi-chip">' +
      ogvLabel() +
      ' <strong>' +
      pk.ogv +
      " mm</strong></span>" +
      "</div>";
  }

  /** Symbolische ondergrond in profiel — schaalt mee met pakket */
  function grondVisualMm() {
    const totaal = pakketMeta().totaal;
    if (totaal <= 0) return 60;
    return Math.max(40, Math.round(totaal * GROND_VISUAL_RATIO));
  }

  /** Som van alle mm in het profiel = één schaal */
  function visualProfielTotaalMm() {
    const pk = pakketMeta();
    return pk.totaal + grondVisualMm();
  }

  function isMobileViewport() {
    return window.matchMedia("(max-width: 720px)").matches;
  }

  function visualHeightPx() {
    const total = visualProfielTotaalMm();
    const minH = isMobileViewport() ? 220 : VISUAL_HEIGHT_MIN;
    const maxH = isMobileViewport() ? 480 : VISUAL_HEIGHT_MAX;
    return Math.min(maxH, Math.max(minH, Math.round(total * VISUAL_PX_PER_MM)));
  }

  function flexMm(mm) {
    return Math.max(0, Number(mm) || 0);
  }

  function flexStyle(mm, placeholder) {
    const w = flexMm(mm);
    if (w <= 0) {
      if (placeholder) {
        return "flex:0 0 auto;min-height:" + MIN_LAYER_VISUAL_PX + "px";
      }
      return "flex:0 0 0;min-height:0;display:none";
    }
    return "flex:" + w + " 1 0;min-height:0";
  }

  function materiaalMpa(key) {
    return (values[key] || 0) + " MPa";
  }

  function mpaVal(n) {
    return (Number(n) || 0) + " MPa";
  }

  function isFunderingVast() {
    const s = String(values.funderingModus || "").trim().toLowerCase();
    return s === "vast" || s === "< vast";
  }

  /** Equivalente E per deelzone fundering (Excel: E46 / C26 / D46). */
  function fundSegmentEquivMpa(st, segment) {
    const eCap = isDruklaagActief() ? values.eDruklaag : values.eFundering;
    if (segment === "ongewTop") {
      return mpaVal(isFunderingVast() ? eCap : st.E46);
    }
    if (segment === "ongewOnder") return mpaVal(st.D46);
    if (segment === "gewap") return mpaVal(st.C26);
    return mpaVal(st.E46);
  }

  /**
   * Ongewapende overhoogte — Austroads/Thenn met stijfheid eronder.
   * Direct op gewapende oh: Austroads over C26. Met ongew. boven eronder: Thenn + D26 (gewap onder B25).
   */
  function fundOhOngEquivMpa(st, f) {
    const mat = f.druklaagAan ? f.eDruk : values.eFundering;
    if (isFunderingVast()) return mpaVal(mat);
    const aust = window.austroadsAvg;
    const thenn2 = window.thennTweeLagen;
    if (!aust) return fundSegmentEquivMpa(st, "ongewTop");

    const restOngHoog = Math.max(0, (st.B25 || 0) - f.ohOng);
    if (f.ohOng <= 0) return fundSegmentEquivMpa(st, "ongewTop");

    if (restOngHoog <= 0) {
      const onder =
        f.ohGew > 0 && (st.B26 || 0) > 0 ? st.C26 : st.D26;
      return mpaVal(aust(onder, f.ohOng, mat));
    }

    if (!thenn2) return fundSegmentEquivMpa(st, "ongewTop");
    const ongewBovenEquiv = aust(st.D26, restOngHoog, mat);
    return mpaVal(thenn2(f.ohOng, mat, restOngHoog, ongewBovenEquiv));
  }

  /** Equivalente E per deelzone OGV (Excel: C46 / C29 / B46). */
  function ogvSegmentEquivMpa(st, segment) {
    if (segment === "ongewTop") return mpaVal(st.C46);
    if (segment === "ongewOnder") return mpaVal(st.B46);
    if (segment === "gewap") return mpaVal(st.C29);
    return mpaVal(st.C46);
  }

  function layerSelected(id) {
    if (id === "onder") return selected === "onder" || isOnderGroep(selected);
    if (id === "fund" && (selected === "fund-licht" || selected === "fund-druk")) return true;
    return selected === id;
  }

  function druklaagSectionHtml(disabled) {
    if (!isDruklaagActief()) return "";
    const f = fundMeta(wapeningFund);
    let html =
      '<div class="field-section druklaag-section">' +
      '<div class="field-section-title">Druklaag (automatisch)</div>' +
      '<p class="field-note">Licht vulmateriaal vereist een dragende laag erboven. Wapening geldt alleen voor de druklaag (' +
      f.drukStackMm +
      " mm incl. overhoogte).</p>";
    FIELDS.fund.druklaag.forEach(function (fld) {
      html += fieldHtml(fld, disabled);
    });
    html += materiaalSectionHtml(
      [{ key: "eDruklaag", label: "E-modulus druklaag", unit: "MPa", min: 30, max: 600, step: 5 }],
      null
    );
    html +=
      '<p class="field-note">Alleen de druklaag wijzigen laat BIMS/schuimglas staan. Gebruik ↩ terug voor één funderingslaag.</p>';
    html += exitLichtFunderingBtnHtml();
    html += "</div>";
    return html;
  }

  function fundLichtPanelHtml() {
    const f = fundMeta(wapeningFund);
    return (
      '<div class="field-section">' +
      '<div class="field-section-title">Licht fundering</div>' +
      '<p class="field-note">Automatisch actief bij BIMS of schuimglas. Geen wapening op deze laag. Kies een granulaat of ↩ standaard fundering om terug te gaan.</p>' +
      materiaalSectionHtml(FIELDS.fund.materiaal, null) +
      exitLichtFunderingBtnHtml() +
      '<p class="field-note">Dikte licht laag: <strong>' +
      f.lichtDikte +
      " mm</strong> (rest van nominale fundering " +
      f.basis +
      " mm na druklaag).</p></div>"
    );
  }

  function visualLayerInner(name, mm, mpa, opts) {
    const o = opts || {};
    const kind = o.kind || (o.wap ? "wapening" : "");
    const mmHtml =
      mm != null && mm >= 0
        ? '<span class="visual-layer__mm">' + Math.round(mm) + " mm</span>"
        : "";
    const mpaHtml = mpa ? '<span class="visual-layer__mpa">' + mpa + "</span>" : "";
    let badgeHtml = "";
    let patternHtml = "";
    if (kind === "wapening") {
      badgeHtml =
        '<span class="visual-seg-badge visual-seg-badge--wap" title="Romfix-wapening">W</span>';
      patternHtml = '<span class="visual-layer__pattern visual-layer__pattern--wap" aria-hidden="true"></span>';
    } else if (kind === "oh-gew") {
      badgeHtml =
        '<span class="visual-seg-badge visual-seg-badge--oh-gew" title="Overhoogte telt mee als gewapend (max 150 mm)">OH+</span>';
      patternHtml = '<span class="visual-layer__pattern visual-layer__pattern--oh-gew" aria-hidden="true"></span>';
    } else if (kind === "oh-ongew") {
      badgeHtml =
        '<span class="visual-seg-badge visual-seg-badge--oh-ongew" title="Overhoogte telt niet mee als gewapend">OH−</span>';
      patternHtml = '<span class="visual-layer__pattern visual-layer__pattern--oh-ongew" aria-hidden="true"></span>';
    }
    return (
      patternHtml +
      '<span class="visual-layer__name">' +
      name +
      badgeHtml +
      "</span>" +
      '<span class="visual-layer__vals">' +
      mmHtml +
      mpaHtml +
      "</span>"
    );
  }

  function segmentKindMeta(cls) {
    if (cls === "gewap" || cls === "wapening") {
      return {
        kind: "wapening",
        title: "Romfix-wapening",
        extraClass: " visual-layer--wapening",
        dataWap: "1",
      };
    }
    if (cls === "oh-gew") {
      return {
        kind: "oh-gew",
        title: "Overhoogte telt mee als gewapend (max " + OVERHOOGTE_GEWAP_MAX + " mm)",
        extraClass: " visual-layer--oh-gew",
        dataWap: "oh+",
      };
    }
    if (cls === "oh-ongew") {
      return {
        kind: "oh-ongew",
        title: "Overhoogte telt niet mee als gewapend",
        extraClass: " visual-layer--oh-ongew",
        dataWap: "oh-",
      };
    }
    return { kind: "", title: "", extraClass: "", dataWap: "0" };
  }

  function segmentBtn(id, cls, name, mm, mpa, hMm, placeholder) {
    const h = flexMm(hMm);
    const show = h > 0 || placeholder;
    if (!show) return "";
    const meta = segmentKindMeta(cls);
    const sel = layerSelected(id) ? " visual-layer--selected" : "";
    const title =
      name +
      (mm != null && mm > 0 ? " · " + Math.round(mm) + " mm" : mm === 0 ? " · 0 mm" : "") +
      (mpa ? " · " + mpa : "") +
      (meta.title ? " · " + meta.title : "");
    return (
      '<button type="button" class="visual-layer visual-layer--' +
      cls +
      meta.extraClass +
      sel +
      (placeholder ? " visual-layer--placeholder" : "") +
      '" data-id="' +
      id +
      '" data-mm="' +
      h +
      '" data-seg="' +
      (meta.kind || cls) +
      '" data-wap="' +
      meta.dataWap +
      '" style="' +
      flexStyle(h, placeholder) +
      '" aria-pressed="' +
      layerSelected(id) +
      '" title="' +
      title.replace(/"/g, "&quot;") +
      '">' +
      visualLayerInner(name, mm, mpa, { kind: meta.kind }) +
      "</button>"
    );
  }

  function visualStack(id, stackMm, innerHtml, placeholder, layerWapOn) {
    if (!innerHtml) return "";
    const mm = flexMm(stackMm);
    if (mm <= 0 && !placeholder) return "";
    const sel = layerSelected(id) ? " visual-layer--selected" : "";
    const wap =
      layerWapOn === true ||
      (layerWapOn === undefined &&
        ((id === "fund" && wapeningFund) || (id === "ogv" && wapeningOgv)));
    const wapOn = wap ? " visual-stack--wap-on" : "";
    return (
      '<div class="visual-stack' +
      sel +
      wapOn +
      '" data-id="' +
      id +
      '" data-mm="' +
      mm +
      '" data-wap="' +
      (wap ? "1" : "0") +
      '" style="' +
      flexStyle(mm, placeholder) +
      '">' +
      innerHtml +
      "</div>"
    );
  }

  function selectLayer(id) {
    selected = id;
    renderPanel();
    renderVisual();
    renderLayerTabs();
    renderTable();
    if (isMobileViewport()) {
      const panel = document.getElementById("panel-input");
      if (panel) {
        requestAnimationFrame(function () {
          panel.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    }
  }

  function dikteLabel(id) {
    if (id === "boven") return bovenDikteOmschrijving() + " mm";
    if (id === "onder") return onderconstructieOmschrijving() + " mm";
    return "";
  }

  function wapDikteLabel(id) {
    if (id === "fund" && wapeningFund) return fundMeta(true).wapDikte + " mm";
    if (id === "ogv" && wapeningOgv) return values.wapOgv + " mm";
    return "—";
  }

  function wapeningBadge(id) {
    if (id === "onder") {
      return wapeningFund || wapeningOgv ? ' <span class="wap-badge">W</span>' : "";
    }
    if (id === "fund") return wapeningFund ? ' <span class="wap-badge">W</span>' : "";
    if (id === "ogv") return wapeningOgv ? ' <span class="wap-badge">W</span>' : "";
    return "";
  }

  function renderLayerTabs() {
    layerTabsEl.innerHTML = LAYERS.map(function (L) {
      const d = dikteLabel(L.id);
      const active = selected === L.id || (L.id === "onder" && isOnderGroep(selected));
      return (
        '<button type="button" class="layer-tab' +
        (active ? " active" : "") +
        '" data-id="' +
        L.id +
        '">' +
        L.label +
        wapeningBadge(L.id) +
        (d ? '<span class="layer-tab-dikte">' + d + "</span>" : "") +
        "</button>"
      );
    }).join("");

    layerTabsEl.querySelectorAll(".layer-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectLayer(btn.dataset.id);
      });
    });
  }

  function wapeningToggleHtml(layerId) {
    const on = wapeningForLayer(layerId);
    return (
      '<label class="toggle toggle--panel">' +
      '<input type="checkbox" id="wapening-layer"' +
      (on ? " checked" : "") +
      " />" +
      '<span class="toggle-ui"></span>' +
      "<span><strong>Romfix-wapening</strong> op deze laag</span>" +
      '<span class="toggle-status">' +
      (on ? "Aan" : "Uit") +
      "</span></label>"
    );
  }

  function fundPanelExtra() {
    const f = fundMeta(wapeningFund);
    const ong = calcAt(false, wapeningOgv);
    const gew = calcAt(true, wapeningOgv);
    const drukNote = f.druklaagAan
      ? "<strong>Druklaag:</strong> " +
        f.drukBasis +
        " mm · <strong>Licht:</strong> " +
        f.lichtDikte +
        " mm (" +
        (materiaalMatch("eFundering") ? materiaalMatch("eFundering").label : "") +
        ")<br>"
      : "";
    return (
      '<div class="panel-extra">' +
      drukNote +
      "<strong>Totaal:</strong> " +
      f.dikteTotaal +
      " mm (" +
      f.basis +
      " + " +
      f.oh +
      " overhoogte)<br>" +
      (wapeningFund
        ? "<strong>Standaard hoogte:</strong> " +
          f.standaardWap +
          " mm<br><strong>Werkingsdikte:</strong> " +
          f.wapDikte +
          " mm (" +
          f.standaardWap +
          " + " +
          WAP_FUNDERING_WERKING_EXTRA +
          ", max. " +
          f.dikteTotaal +
          " mm fundering)" +
          (f.wapDikte < f.standaardWap + WAP_FUNDERING_WERKING_EXTRA
            ? " · <em>begrensd door fundering</em>"
            : "") +
          "<br>" +
          (f.ohOng > 0
            ? '<strong class="warn">Ongewapend:</strong> ' + f.ohOng + " mm overhoogte<br>"
            : "") +
          "<strong>E:</strong> " +
          ong.output.D13 +
          " → " +
          gew.output.E13 +
          " MPa"
        : "<strong>Wapening uit</strong> · E=" + ong.output.D13 + " MPa") +
      "<br>" +
      pakketPanelLine() +
      "</div>"
    );
  }

  function grondPanelExtra() {
    const fundOng = calcAt(false, wapeningOgv);
    const fundGew = calcAt(true, wapeningOgv);
    const ogvOng = calcAt(wapeningFund, false);
    const ogvGew = calcAt(wapeningFund, true);
    return (
      '<div class="panel-extra">' +
      "<strong>E-modulus ondergrond:</strong> " +
      values.eOndergrond +
      " MPa<br>" +
      "<strong>Fundering:</strong> " +
      (wapeningFund ? fundOng.output.D13 + " → " + fundGew.output.E13 : fundOng.output.D13) +
      " MPa<br>" +
      "<strong>" + ogvLabel() + ":</strong> " +
      (wapeningOgv ? ogvOng.output.D14 + " → " + ogvGew.output.E14 : ogvOng.output.D14) +
      " MPa</div>"
    );
  }

  function ogvPanelExtra() {
    const ong = calcAt(wapeningFund, false);
    const gew = calcAt(wapeningFund, true);
    return (
      '<div class="panel-extra">' +
      (wapeningOgv
        ? "<strong>E:</strong> " + ong.output.D14 + " → " + gew.output.E14 + " MPa"
        : "<strong>Wapening uit</strong> · E=" + ong.output.D14 + " MPa") +
      "<br>" +
      pakketPanelLine() +
      "</div>"
    );
  }

  function materiaalListForKey(key) {
    if (key === "eFundering") {
      return MATERIAAL_LAAG;
    }
    if (key === "eDruklaag") return MATERIAAL_DRUKLAAG;
    if (key === "eOgv" || key === "eOndergrond") return MATERIAAL_ALLE;
    return [];
  }

  function materiaalOptionId(m) {
    return m.mpa + "|" + m.label;
  }

  function materiaalMatch(key, listOverride) {
    const list = listOverride || materiaalListForKey(key);
    const v = values[key];
    const chosen = normalizeLichtFunderingLabel(materiaalKeuze[key]) || materiaalKeuze[key];
    if (chosen) {
      const exact = list.find(function (m) {
        return m.label === chosen && m.mpa === v;
      });
      if (exact) return exact;
      const byLabel = list.find(function (m) {
        return m.label === chosen || normalizeLichtFunderingLabel(m.label) === chosen;
      });
      if (byLabel) return byLabel;
    }
    return list.find(function (m) {
      return m.mpa === v;
    });
  }

  function syncMateriaalKeuzeFromValues(key) {
    if (!materiaalListForKey(key).length) return;
    const m = materiaalMatch(key);
    materiaalKeuze[key] = m ? m.label : "";
  }

  function materiaalSelectOptions(key) {
    const list = materiaalListForKey(key);
    const v = values[key];
    const match = materiaalMatch(key);
    let html = '<option value="">— Kies materiaal —</option>';
    if (key === "eFundering" && isDruklaagActief()) {
      html +=
        '<option value="__exit__|Standaard fundering">↩ Standaard fundering (geen BIMS/schuimglas)</option>';
    }
    list.forEach(function (m) {
      html +=
        '<option value="' +
        materiaalOptionId(m) +
        '"' +
        (match && match.label === m.label ? " selected" : "") +
        ">" +
        m.label +
        " (" +
        m.mpa +
        " MPa)</option>";
    });
    if (!match) {
      html +=
        '<option value="custom|' +
        v +
        '" selected>Aangepast (' +
        v +
        " MPa)</option>";
    }
    return html;
  }

  function materiaalFieldHtml(f) {
    return (
      '<div class="field materiaal-field">' +
      '<label class="materiaal-label" for="mat-' +
      f.key +
      '">Materiaaltype</label>' +
      '<select id="mat-' +
      f.key +
      '" class="materiaal-select" data-key="' +
      f.key +
      '">' +
      materiaalSelectOptions(f.key) +
      "</select>" +
      fieldHtml(f, false) +
      "</div>"
    );
  }

  function materiaalSectionHtml(fields, layerKey) {
    if (!fields.length) return "";
    return (
      '<div class="field-section">' +
      '<div class="field-section-title">Materiaal</div>' +
      fields
        .map(function (f) {
          return materiaalFieldHtml(f);
        })
        .join("") +
      (layerKey ? materiaalEquivalentHtml(layerKey) : "") +
      "</div>"
    );
  }

  function syncMateriaalSelect(key) {
    const sel = document.getElementById("mat-" + key);
    if (!sel) return;
    sel.innerHTML = materiaalSelectOptions(key);
  }

  function fieldDefForKey(key, fields) {
    if (fields) {
      const hit = fields.find(function (f) {
        return f.key === key;
      });
      if (hit) return hit;
    }
    return expertAllFields()
      .concat(FIELDS.grond.materiaal)
      .find(function (f) {
        return f.key === key;
      });
  }

  function handleMateriaalSelectChange(key, value, fields) {
    if (!value) return;
    const parts = value.split("|");
    if (parts[0] === "__exit__") {
      exitLichtFundering();
      return;
    }
    if (parts[0] === "custom") {
      materiaalKeuze[key] = "";
      const customField = fieldDefForKey(key, fields);
      if (!customField) return;
      const scoped =
        fields && fields.some(function (f) {
          return f.key === key;
        })
          ? fields
          : [customField];
      applyFieldValue(key, parts[1], scoped);
      return;
    }
    applyMateriaalChange(key, parts[0], parts.slice(1).join("|"), fields);
  }

  function applyMateriaalChange(key, mpa, label, fields) {
    const list = materiaalListForKey(key);
    const fromList = list.find(function (m) {
      return m.label === label || normalizeLichtFunderingLabel(m.label) === label;
    });
    materiaalKeuze[key] = fromList ? fromList.label : label;
    const field = fieldDefForKey(key, fields);
    if (!field) return;
    const scopedFields =
      fields && fields.some(function (f) {
        return f.key === key;
      })
        ? fields
        : [field];
    applyFieldValue(key, fromList ? fromList.mpa : mpa, scopedFields);
  }

  function choiceFieldHtml(f, disabled) {
    const v = values[f.key];
    let html =
      '<div class="field' +
      (disabled ? " field--disabled" : "") +
      '">' +
      '<div class="field-head"><span>' +
      f.label +
      '</span><span class="field-val" id="v-' +
      f.key +
      '">' +
      v +
      " " +
      f.unit +
      "</span></div>" +
      '<div class="boven-keuze wap-keuze" role="radiogroup" aria-label="' +
      f.label +
      '">';
    f.choices.forEach(function (mm) {
      const on = v === mm;
      html +=
        '<label class="boven-keuze-opt' +
        (on ? " boven-keuze-opt--active" : "") +
        '">' +
        '<input type="radio" name="choice-' +
        f.key +
        '" value="' +
        mm +
        '" data-wap-keuze="1" data-key="' +
        f.key +
        '"' +
        (on ? " checked" : "") +
        (disabled ? " disabled" : "") +
        " />" +
        "<span><strong>" +
        mm +
        " mm</strong></span></label>";
    });
    html += "</div>";
    if (f.key === "wapFundering" && wapeningFund) {
      const fmeta = fundMeta(true);
      html +=
        '<p class="field-note">Werkingsdikte = ' +
        v +
        " + " +
        WAP_FUNDERING_WERKING_EXTRA +
        " = <strong>" +
        fmeta.wapDikte +
        " mm</strong> (max. fundering " +
        fmeta.dikteTotaal +
        " mm).</p>";
    }
    html += "</div>";
    return html;
  }

  function fieldHtml(f, disabled) {
    if (f.choices && f.choices.length) {
      return choiceFieldHtml(f, disabled);
    }
    const v = values[f.key];
    return (
      '<div class="field' +
      (disabled ? " field--disabled" : "") +
      '">' +
      '<div class="field-head"><label for="f-' +
      f.key +
      '">' +
      f.label +
      "</label>" +
      '<span class="field-val" id="v-' +
      f.key +
      '">' +
      v +
      " " +
      f.unit +
      "</span></div>" +
      '<input type="range" id="f-' +
      f.key +
      '" data-key="' +
      f.key +
      '"' +
      (disabled ? " disabled" : "") +
      ' min="' +
      f.min +
      '" max="' +
      f.max +
      '" step="' +
      f.step +
      '" value="' +
      v +
      '" />' +
      (f.key === "overhoogte"
        ? '<p class="field-note">Max. 150 mm overhoogte telt mee als gewapend (B19). Dikker nominaal → meer overhoogte ongewapend bóven die 150 mm. Ongewapende overhoogte hoort bij dit blok bovenaan, niet onder de wapening.</p>'
        : "") +
      "</div>"
    );
  }

  function sectionHtml(title, fields, disabled) {
    if (!fields.length) return "";
    return (
      '<div class="field-section">' +
      '<div class="field-section-title">' +
      title +
      "</div>" +
      fields.map(function (f) {
        return fieldHtml(f, disabled);
      }).join("") +
      "</div>"
    );
  }

  function allFieldsForLayer(layerId) {
    if (layerId === "boven") {
      const L = bovenActieveLaag();
      if (!L) return [];
      const fields = [
        {
          key: L.dikteKey,
          label: L.label,
          unit: "mm",
          min: L.min,
          max: L.max,
          step: L.step,
        },
      ];
      if (L.id === "klinkers") {
        fields.push({
          key: BOVEN_STRAATZAND.dikteKey,
          label: BOVEN_STRAATZAND.label,
          unit: "mm",
          min: BOVEN_STRAATZAND.min,
          max: BOVEN_STRAATZAND.max,
          step: BOVEN_STRAATZAND.step,
        });
      }
      return fields;
    }
    const g = FIELDS[layerId];
    const dikte = g.dikte || [];
    return dikte.concat(g.materiaal).concat(g.wapening);
  }

  function applyFieldValue(key, raw, fields) {
    const field = fields.find(function (f) {
      return f.key === key;
    });
    if (!field) return;
    const wasDruklaag = key === "eFundering" ? !!values.druklaagAan : false;
    values[key] = field.choices
      ? Number(raw)
      : field.step < 1
        ? parseFloat(raw)
        : Number(raw);
    if (key === "wapFundering") {
      values.wapFundering = normalizeWapFundering(values.wapFundering);
    }
    if (key.indexOf("boven") === 0 && key.indexOf("Aan") < 0) {
      syncBovenDikte();
    }
    const valEl = document.getElementById("v-" + key);
    const slider = document.getElementById("f-" + key);
    if (valEl) valEl.textContent = values[key] + " " + field.unit;
    if (slider) slider.value = values[key];
    if (field.choices) {
      const choiceRoot = expertMode ? expertDashboardEl : panelFields;
      if (choiceRoot) {
        choiceRoot.querySelectorAll('[data-key="' + key + '"][data-wap-keuze]').forEach(function (el) {
          el.checked = Number(el.value) === values[key];
          const lbl = el.closest(".boven-keuze-opt");
          if (lbl) lbl.classList.toggle("boven-keuze-opt--active", el.checked);
        });
      }
    }
    if (key === "eFundering") {
      syncDruklaagFromFundering();
      if (!expertMode) {
        invalidateCalcCache();
        render();
        return;
      }
    }
    if (key === "funderingBasis" || key === "druklaagDikte") {
      clampDruklaagDiktes();
    }
    if (materiaalListForKey(key).length) {
      syncMateriaalKeuzeFromValues(key);
      syncMateriaalSelect(key);
    }
    if (fieldAffectsMif(key)) {
      syncMifFromWapening();
      refreshMifDisplays();
    }
    invalidateCalcCache();
    if (expertMode) {
      refreshExpertLive();
      return;
    }
    if (
      selected === "fund" &&
      (key === "wapFundering" || key === "funderingBasis" || key === "overhoogte")
    ) {
      renderPanel();
    } else if (selected === "fund") {
      const extra = panelFields.querySelector(".panel-extra");
      if (extra) extra.outerHTML = fundPanelExtra();
    }
    if (selected === "ogv") {
      const extra = panelFields.querySelector(".panel-extra");
      if (extra) extra.outerHTML = ogvPanelExtra();
    }
    if (selected === "boven") {
      const extra = panelFields.querySelector(".panel-extra");
      if (extra) extra.outerHTML = bovenPanelExtra();
    }
    if (selected === "onder") {
      const extra = panelFields.querySelector(".panel-extra");
      if (extra) extra.outerHTML = onderPanelExtra();
    }
    if (key === "eOndergrond") {
      const extraGrond = panelFields.querySelector(".panel-extra");
      if (extraGrond) {
        if (selected === "grond") extraGrond.outerHTML = grondPanelExtra();
        else if (selected === "fund") extraGrond.outerHTML = fundPanelExtra();
        else if (selected === "ogv") extraGrond.outerHTML = ogvPanelExtra();
      }
    }
    syncMateriaalEquivalentNotes();
    renderPakketSummary();
    renderVisual();
    renderTable();
    renderLayerTabs();
  }

  function renderPanel() {
    const panelId = selected;
    const meta = panelLayerMeta(panelId);
    const groups = FIELDS[panelId] || (isFundSubLayer(panelId) ? FIELDS.fund : FIELDS.onder);
    const wapLayer = panelId === "fund-druk" ? "fund" : panelId;
    const layerWap = wapeningForLayer(wapLayer);
    const hasWap =
      panelId === "fund-druk" || panelId === "ogv" || (panelId === "fund" && !isDruklaagActief());

    panelTitle.textContent = meta ? meta.label : "Laag";
    panelHint.textContent = meta ? meta.hint : "";

    let html = panelId === "boven" ? bovenLagenSectionHtml() : "";
    if (panelId === "onder") {
      html += onderconstructieOverviewHtml();
    } else if (panelId === "fund-licht") {
      html += fundLichtPanelHtml();
    } else if (panelId === "fund-druk") {
      html += druklaagSectionHtml(false);
      html += '<div class="field-section"><div class="field-section-title">Wapening (druklaag)</div>';
      html += wapeningToggleHtml("fund");
      html += wapeningTypeHtml("fund", !layerWap);
      wapeningFieldsExceptSif("fund").forEach(function (f) {
        html += fieldHtml(f, !layerWap);
      });
      html += mifDisplayHtml("fund", !layerWap);
      if (!layerWap) {
        html += '<p class="field-note">Wapening staat uit — druklaag telt dan als ongewapend granulaat.</p>';
      }
      html += "</div>";
    } else if (groups && groups.dikte && groups.dikte.length) {
      html += sectionHtml("Dikte", groups.dikte, false);
      if (panelId === "fund" && isDruklaagActief()) {
        html += druklaagSectionHtml(false);
        html +=
          '<p class="field-note">Klik <strong>Druklaag</strong> of <strong>Licht fundering</strong> in het profiel voor wapening / materiaal per deel.</p>';
      }
    }
    if (
      groups &&
      groups.materiaal &&
      groups.materiaal.length &&
      panelId !== "fund-licht" &&
      panelId !== "fund-druk"
    ) {
      const matLayer =
        panelId === "fund" || panelId === "ogv" || panelId === "grond" ? panelId : null;
      const lichtModus = panelId === "fund" && isDruklaagActief();
      const matLabel = lichtModus ? "Licht vulmateriaal (BIMS/schuimglas)" : "Materiaal";
      html +=
        '<div class="field-section"><div class="field-section-title">' +
        matLabel +
        "</div>" +
        (lichtModus
          ? '<p class="field-note">Druklaag-materiaal wijzigen laat BIMS/schuimglas in het profiel staan.</p>'
          : "") +
        groups.materiaal
          .map(function (f) {
            return materiaalFieldHtml(f);
          })
          .join("") +
        (lichtModus ? exitLichtFunderingBtnHtml() : "") +
        (matLayer ? materiaalEquivalentHtml(matLayer) : "") +
        "</div>";
    }
    if (hasWap && panelId !== "fund-druk") {
      html += '<div class="field-section"><div class="field-section-title">Wapening</div>';
      html += wapeningToggleHtml(wapLayer);
      html += wapeningTypeHtml(wapLayer, !layerWap);
      wapeningFieldsExceptSif(wapLayer).forEach(function (f) {
        html += fieldHtml(f, !layerWap);
      });
      html += mifDisplayHtml(wapLayer, !layerWap);
      if (!layerWap) {
        html += '<p class="field-note">Wapening staat uit — dikte wordt pas meegenomen als je wapening aanzet.</p>';
      }
      html += "</div>";
    }
    html +=
      panelId === "boven"
        ? bovenPanelExtra()
        : panelId === "onder"
          ? onderPanelExtra()
          : panelId === "fund" || panelId === "fund-druk"
            ? fundPanelExtra()
            : panelId === "fund-licht"
              ? '<div class="panel-extra">' + pakketPanelLine() + "</div>"
              : panelId === "ogv"
                ? ogvPanelExtra()
                : panelId === "grond"
                  ? grondPanelExtra()
                  : "";

    panelFields.innerHTML = html;

    const wapEl = document.getElementById("wapening-layer");
    if (wapEl) {
      wapEl.addEventListener("change", function () {
        if (selected === "fund" || selected === "fund-druk") wapeningFund = wapEl.checked;
        if (selected === "ogv") wapeningOgv = wapEl.checked;
        render();
      });
    }

    const constructieEl = document.getElementById("constructie-type");
    if (constructieEl) {
      constructieEl.addEventListener("change", function () {
        values.constructieType = constructieEl.value;
        syncBovenDikte();
        syncSheetFromInvoer();
        render();
      });
    }

    panelFields.querySelectorAll(".layer-jump").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("exit-licht-fundering")) {
          exitLichtFundering();
          return;
        }
        selectLayer(btn.dataset.jump);
      });
    });

    panelFields.querySelectorAll(".exit-licht-fundering:not(.layer-jump)").forEach(function (btn) {
      btn.addEventListener("click", exitLichtFundering);
    });

    panelFields.querySelectorAll("[data-boven-toplaag]").forEach(function (el) {
      el.addEventListener("change", function () {
        values.bovenToplaag = el.value;
        syncBovenDikte();
        render();
      });
    });

    const fields =
      selected === "onder"
        ? FIELDS.fund.materiaal.concat(FIELDS.ogv.materiaal)
        : selected === "fund-licht"
          ? FIELDS.fund.materiaal
          : selected === "fund-druk"
            ? FIELDS.fund.druklaag.concat([
                { key: "eDruklaag", label: "E-modulus druklaag", unit: "MPa", min: 30, max: 600, step: 5 },
              ]).concat(FIELDS.fund.wapening)
            : selected === "fund" ||
                selected === "ogv" ||
                selected === "boven" ||
                selected === "grond"
              ? allFieldsForLayer(selected).concat(
                  selected === "fund" && isDruklaagActief() ? FIELDS.fund.druklaag : []
                )
              : [];

    panelFields.querySelectorAll("[data-wap-keuze]").forEach(function (el) {
      el.addEventListener("change", function () {
        if (!el.dataset.key) return;
        applyFieldValue(el.dataset.key, el.value, fields);
      });
    });

    panelFields.querySelectorAll(".wapening-type-select").forEach(function (sel) {
      sel.addEventListener("change", function () {
        if (!sel.dataset.layer) return;
        applyWapeningType(sel.dataset.layer, sel.value);
      });
    });

    panelFields.querySelectorAll(".materiaal-select").forEach(function (sel) {
      sel.addEventListener("change", function () {
        if (!sel.dataset.key || !sel.value) return;
        handleMateriaalSelectChange(sel.dataset.key, sel.value, fields);
      });
    });

    panelFields.querySelectorAll("input[type=range]:not([disabled])").forEach(function (el) {
      el.addEventListener("input", function () {
        applyFieldValue(el.dataset.key, el.value, fields);
      });
    });
  }

  function renderFundVisual(fundWap, ogvWap) {
    const fundOn = fundWap !== undefined ? fundWap : wapeningFund;
    const ogvOn = ogvWap !== undefined ? ogvWap : wapeningOgv;
    const p = PRESETS[sheet];
    const f = fundMeta(fundOn);
    const ong = calcAt(false, ogvOn);
    const gew = calcAt(true, ogvOn);
    const st = gew.state;
    const parts = [];
    const eqOng = ong.output.D13 + " MPa";
    const eqGew = gew.output.E13 + " MPa";
    const placeholder = f.dikteTotaal <= 0;
    const zoneId = "fund";

    if (f.druklaagAan) {
      const lichtMat = materiaalMatch("eFundering", MATERIAAL_LAAG);
      const lichtLabel =
        (lichtMat && lichtMat.label) ||
        normalizeLichtFunderingLabel(materiaalKeuze.eFundering) ||
        "Licht fundering";
      const eqDruk = fundOn ? eqGew : eqOng;

      if (f.drukStackMm > 0) {
        if (fundOn) {
          if (f.ohOng > 0) {
            parts.push(
              segmentBtn(
                "fund-druk",
                "oh-ongew",
                "Overhoogte · telt niet mee",
                f.ohOng,
                eqOng,
                f.ohOng
              )
            );
          }
          if (f.ohGew > 0) {
            parts.push(
              segmentBtn(
                "fund-druk",
                "oh-gew",
                "Overhoogte · gewapend (≤" + OVERHOOGTE_GEWAP_MAX + ")",
                f.ohGew,
                eqDruk,
                f.ohGew
              )
            );
          }
          /* Zelfde logica: ongewapend hoort BOVEN (bij overhoogte-blok), niet onder wapening */
          const wap = f.wapDikte || 0;
          const topOngTotal = Math.max(0, f.drukStackMm - wap);
          const ohOngD = f.ohOng || 0;
          const ohGewD = f.ohGew || 0;
          const topOngExtra = Math.max(0, topOngTotal - ohOngD);
          /* OH− / OH+ already pushed above when fundOn */
          if (topOngExtra > 0) {
            parts.push(
              segmentBtn(
                "fund-druk",
                "ongew",
                "Ongewapend (boven wapening)",
                Math.round(topOngExtra),
                eqOng,
                topOngExtra
              )
            );
          }
          /* re-push ohGew only if not already added — ohGew already pushed before usedOh block.
             Only add wapening rest here. */
          const wapRest = Math.max(0, wap - ohGewD);
          if (wapRest > 0) {
            parts.push(
              segmentBtn("fund-druk", "wapening", "Wapening", wapRest, eqDruk, wapRest)
            );
          }
          if (!parts.length) {
            parts.push(
              segmentBtn(
                "fund-druk",
                "wapening",
                "Wapening",
                f.drukStackMm,
                eqDruk,
                f.drukStackMm,
                placeholder
              )
            );
          }
        } else {
          /* Wapening uit: geen OH+/W-behandeling */
          if (f.oh > 0) {
            parts.push(
              segmentBtn("fund-druk", "druk", "Overhoogte", f.oh, eqOng, f.oh)
            );
          }
          const rest = Math.max(0, f.drukStackMm - (f.oh || 0));
          if (rest > 0 || !parts.length) {
            parts.push(
              segmentBtn(
                "fund-druk",
                "druk",
                "Druklaag",
                rest > 0 ? rest : f.drukStackMm,
                eqOng,
                rest > 0 ? rest : f.drukStackMm,
                placeholder
              )
            );
          }
        }
      }
      if (f.lichtDikte > 0) {
        parts.push(
          segmentBtn(
            "fund-licht",
            "licht",
            lichtLabel,
            f.lichtDikte,
            mpaVal(f.eLicht),
            f.lichtDikte
          )
        );
      }
      if (!parts.length) {
        parts.push(
          segmentBtn(
            "fund-druk",
            fundOn ? "wapening" : "druk",
            fundOn ? "Wapening" : "Druklaag",
            f.dikteTotaal,
            fundOn ? eqGew : eqOng,
            f.dikteTotaal,
            placeholder
          )
        );
      }
      return visualStack("fund", f.dikteTotaal, parts.join(""), placeholder, fundOn);
    }

    /* Standaard fundering — wapening UIT (o.a. rechterkolom "Ongewapend"):
     * Geen OH+/OH−/W-zones. Gewoon dikte tonen; wapening doet hier niets. */
    if (!fundOn) {
      if (f.oh > 0) {
        parts.push(
          segmentBtn(
            zoneId,
            "fund",
            "Overhoogte",
            f.oh,
            eqOng,
            f.oh
          )
        );
      }
      if (f.basis > 0 || !parts.length) {
        parts.push(
          segmentBtn(
            zoneId,
            "fund",
            p.labels.fund.replace(" + overhoogte", "").trim() || "Fundering",
            f.basis > 0 ? f.basis : f.dikteTotaal,
            eqOng,
            f.basis > 0 ? f.basis : f.dikteTotaal,
            placeholder
          )
        );
      }
      return visualStack("fund", f.dikteTotaal, parts.join(""), placeholder, false);
    }

    /**
     * Wapening AAN — opbouw BOVEN → ONDER:
     *
     *  1) Overhoogte · ongewapend  = alles BOVEN de werkingsdikte
     *     (groeit als nominale fundering dikker wordt bij gelijke werkingsdikte)
     *  2) Overhoogte · gewapend    = max. 150 mm overhoogte die MEE telt (in B19)
     *  3) Wapening                 = rest van de werkingsdikte (product/cel in de basis)
     *
     * Ongewapende overhoogte hoort bij het overhoogte-blok bovenaan — niet onder de wapening.
     */
    const wap = f.wapDikte || 0;
    const ohGew = f.ohGew || 0; /* min(overhoogte, 150) — telt mee als gewapend */
    /* Ongewapend bovenaan = totale dikte − werkingsdikte (Excel B25-idee).
       Wordt groter als nominale fundering dikker is terwijl B19 begrensd blijft. */
    const ohOngTop = Math.max(0, f.dikteTotaal - wap);
    const wapInBasis = Math.max(0, wap - ohGew);

    if (ohOngTop > 0) {
      parts.push(
        segmentBtn(
          zoneId,
          "oh-ongew",
          "Overhoogte · ongewapend (boven de " +
            OVERHOOGTE_GEWAP_MAX +
            " mm die meetelt)",
          Math.round(ohOngTop),
          fundOhOngEquivMpa(st, f),
          ohOngTop
        )
      );
    }
    if (ohGew > 0) {
      parts.push(
        segmentBtn(
          zoneId,
          "oh-gew",
          "Overhoogte · gewapend (≤" + OVERHOOGTE_GEWAP_MAX + " mm)",
          ohGew,
          fundSegmentEquivMpa(st, "gewap"),
          ohGew
        )
      );
    }
    if (wapInBasis > 0) {
      parts.push(
        segmentBtn(
          zoneId,
          "wapening",
          "Wapening",
          Math.round(wapInBasis),
          fundSegmentEquivMpa(st, "gewap"),
          wapInBasis
        )
      );
    }

    if (parts.length === 0) {
      parts.push(
        segmentBtn(zoneId, "wapening", "Wapening", f.dikteTotaal, eqGew, f.dikteTotaal, placeholder)
      );
    }

    return visualStack("fund", f.dikteTotaal, parts.join(""), placeholder, fundOn);
  }


  function renderOgvVisual(fundWap, ogvWap) {
    const fundOn = fundWap !== undefined ? fundWap : wapeningFund;
    const ogvOn = ogvWap !== undefined ? ogvWap : wapeningOgv;
    const label = ogvLabel();
    const ong = calcAt(fundOn, false);
    const gew = calcAt(fundOn, true);
    const st = gew.state;
    const parts = [];
    const eqOng = ong.output.D14 + " MPa";
    const eqGew = gew.output.E14 + " MPa";
    const ogvMm = values.ogvDikte || 0;
    const placeholder = ogvMm <= 0;

    if (!ogvOn) {
      parts.push(segmentBtn("ogv", "ogv", label, ogvMm, eqOng, ogvMm, placeholder));
      return visualStack("ogv", ogvMm, parts.join(""), placeholder, ogvOn);
    }

    /**
     * Visueel gelijk aan fundering-overhoogte:
     *   surplus = max(0, OGV-dikte − werkingsdikte)
     *   · surplus > 150 → OH− (telt niet mee) + OH+ (≤150)
     *   · surplus ≤ 150 → alleen OH+
     *   · werkingsdikte → Wapening (W)  [= Excel B29 / B20]
     * Rekenkern OGV: B20 = werkingsdikte (ongewijzigd). OH± is de weergave van surplus.
     */
    const wapMm = Math.max(0, Math.min(ogvMm, Number(values.wapOgv) || 0));
    const surplus = Math.max(0, ogvMm - wapMm);
    const ogvOhGew = Math.min(surplus, OVERHOOGTE_GEWAP_MAX);
    const ogvOhOng = Math.max(0, surplus - OVERHOOGTE_GEWAP_MAX);

    const b28 = Number(st.B28) || 0;
    const b29 = Number(st.B29) || 0;
    const b30 = Number(st.B30) || 0;
    const excelSum = b28 + b29 + b30;
    const useExcel =
      excelSum > 0 && Math.abs(excelSum - ogvMm) <= 2 && b29 > 0;

    if (useExcel && b28 === 0 && b30 === 0) {
      /* Hele OGV = wapening */
      parts.push(
        segmentBtn("ogv", "wapening", "Wapening", Math.round(b29 || wapMm), eqGew, b29 || wapMm, placeholder)
      );
    } else {
      let above = useExcel ? b28 : surplus;
      let mid = useExcel ? b29 : wapMm;
      let below = useExcel ? b30 : 0;

      /* Split "above" zoals overhoogte fundering */
      const aboveOhGew = Math.min(above, OVERHOOGTE_GEWAP_MAX);
      const aboveOhOng = Math.max(0, above - OVERHOOGTE_GEWAP_MAX);

      if (aboveOhOng > 0) {
        parts.push(
          segmentBtn(
            "ogv",
            "oh-ongew",
            "Overhoogte · telt niet mee",
            Math.round(aboveOhOng),
            eqOng,
            aboveOhOng
          )
        );
      }
      if (aboveOhGew > 0) {
        parts.push(
          segmentBtn(
            "ogv",
            "oh-gew",
            "Overhoogte · gewapend (≤" + OVERHOOGTE_GEWAP_MAX + ")",
            Math.round(aboveOhGew),
            eqGew,
            aboveOhGew
          )
        );
      }
      if (mid > 0) {
        parts.push(
          segmentBtn(
            "ogv",
            "wapening",
            "Wapening",
            Math.round(mid),
            useExcel ? ogvSegmentEquivMpa(st, "gewap") : eqGew,
            mid
          )
        );
      }
      if (below > 0) {
        parts.push(
          segmentBtn(
            "ogv",
            "ongew",
            "Ongewapend (onder wapening)",
            Math.round(below),
            useExcel ? ogvSegmentEquivMpa(st, "ongewOnder") : eqOng,
            below
          )
        );
      }
    }

    if (parts.length === 0) {
      parts.push(
        segmentBtn("ogv", "wapening", "Wapening", ogvMm, eqGew, ogvMm, placeholder)
      );
    }

    return visualStack("ogv", ogvMm, parts.join(""), placeholder, ogvOn);
  }


  function renderBovenVisual() {
    const parts = [];
    const L = bovenActieveLaag();
    const topH = bovenTopDikteSum();
    const placeholder = topH <= 0;

    if (L) {
      const laagMm = bovenLaagMm(L);
      parts.push(
        segmentBtn("boven", L.cls, L.label, laagMm, null, laagMm > 0 ? laagMm : 0, laagMm <= 0 && placeholder)
      );
      const sz = bovenStraatzandMm();
      if (sz > 0 || (L.id === "klinkers" && placeholder)) {
        parts.push(
          segmentBtn(
            "boven",
            "straatzand",
            BOVEN_STRAATZAND.label,
            sz,
            null,
            sz > 0 ? sz : 0,
            sz <= 0 && placeholder
          )
        );
      }
    }

    if (!parts.length) {
      parts.push(
        segmentBtn("boven", "boven", "Bovenconstructie", 0, null, 0, true)
      );
    }

    return visualStack("boven", topH, parts.join(""), placeholder);
  }

  function renderOnderconstructieVisual(fundWap, ogvWap) {
    const mm = onderconstructieMm();
    const inner = renderFundVisual(fundWap, ogvWap) + renderOgvVisual(fundWap, ogvWap);
    const placeholder = mm <= 0;
    const sel = layerSelected("onder") ? " visual-layer--selected" : "";
    return (
      '<div class="visual-onder-wrap' +
      sel +
      '" data-id="onder" data-mm="' +
      mm +
      '" style="' +
      flexStyle(mm, placeholder) +
      '">' +
      inner +
      "</div>"
    );
  }

  function renderProfielHtml(fundWap, ogvWap) {
    let html = renderBovenVisual();
    html += renderOnderconstructieVisual(fundWap, ogvWap);
    const grondMm = grondVisualMm();
    html += segmentBtn("grond", "grond", "Ondergrond", null, materiaalMpa("eOndergrond"), grondMm);
    return html;
  }

  function bindProfielClicks(root) {
    if (!root) return;
    root.querySelectorAll(".visual-layer, .visual-stack, .visual-onder-wrap").forEach(function (el) {
      el.addEventListener("click", function (e) {
        if (!el.dataset.id) return;
        e.stopPropagation();
        selectLayer(el.dataset.id);
      });
    });
  }

  /** Fundering + OGV equivalente E voor profielkolom (onderconstructie). */
  function profielConstructieMpaText(fundWap, ogvWap) {
    const fundOng = calcAt(false, ogvWap);
    const fundGew = calcAt(fundWap, ogvWap);
    const ogvOng = calcAt(fundWap, false);
    const ogvGew = calcAt(fundWap, ogvWap);
    const fund = fundWap ? fundGew.output.E13 : fundOng.output.D13;
    const ogv = ogvWap ? ogvGew.output.E14 : ogvOng.output.D14;
    return fund + " / " + ogv + " MPa";
  }

  function updateVisualColLabels(gewEl, ongEl) {
    if (gewEl) {
      const label = gewEl.closest(".visual-col");
      const el = label && label.querySelector(".visual-col-label");
      if (el) {
        el.innerHTML =
          "Gewapend" +
          '<span class="visual-col-mpa">' +
          profielConstructieMpaText(wapeningFund, wapeningOgv) +
          "</span>" +
          '<span class="visual-col-mpa-sub">Fundering / ' +
          ogvLabel() +
          "</span>";
      }
    }
    if (ongEl) {
      const label = ongEl.closest(".visual-col");
      const el = label && label.querySelector(".visual-col-label");
      if (el) {
        el.innerHTML =
          "Ongewapend" +
          '<span class="visual-col-mpa">' +
          profielConstructieMpaText(false, false) +
          "</span>" +
          '<span class="visual-col-mpa-sub">Fundering / ' +
          ogvLabel() +
          "</span>";
      }
    }
  }


  /** Branch visual: data voor SVG-dwarsdoorsnede (gewapende staat). */
  function buildCutawayLayers() {
    const layers = [];
    const L = bovenActieveLaag();
    if (L) {
      const mm = bovenLaagMm(L);
      if (mm > 0) {
        layers.push({
          key: "boven",
          label: L.label,
          mm: mm,
          kind: L.cls || L.id || "beton",
        });
      }
    }
    const sz = bovenStraatzandMm();
    if (sz > 0) {
      layers.push({ key: "boven", label: "Straatzand", mm: sz, kind: "straatzand" });
    }

    const f = fundMeta(wapeningFund);
    if (f.druklaagAan) {
      if (wapeningFund) {
        const wap = f.wapDikte || 0;
        const ohGew = f.ohGew || 0;
        const ohOngTop = Math.max(0, f.drukStackMm - wap);
        const wapRest = Math.max(0, wap - ohGew);
        if (ohOngTop > 0) {
          layers.push({
            key: "fund",
            label: "Overhoogte · ongewapend",
            mm: ohOngTop,
            kind: "oh-ongew",
            note: "boven 150 mm",
          });
        }
        if (ohGew > 0) {
          layers.push({
            key: "fund",
            label: "Overhoogte · gewapend",
            mm: ohGew,
            kind: "oh-gew",
            wap: true,
            note: "≤150 mm",
          });
        }
        if (wapRest > 0) {
          layers.push({
            key: "fund",
            label: "Wapening (druklaag)",
            mm: wapRest,
            kind: "wapening",
            wap: true,
          });
        }
      } else {
        if (f.oh > 0) {
          layers.push({ key: "fund", label: "Overhoogte", mm: f.oh, kind: "fund" });
        }
        if (f.drukStackMm - (f.oh || 0) > 0) {
          layers.push({
            key: "fund",
            label: "Druklaag",
            mm: f.drukStackMm - (f.oh || 0),
            kind: "druk",
          });
        }
      }
      if (f.lichtDikte > 0) {
        const lichtMat = materiaalMatch("eFundering", MATERIAAL_LAAG);
        layers.push({
          key: "fund-licht",
          label: (lichtMat && lichtMat.label) || "Licht fundering",
          mm: f.lichtDikte,
          kind: "licht",
        });
      }
    } else if (wapeningFund) {
      const wap = f.wapDikte || 0;
      const ohGew = f.ohGew || 0;
      const ohOngTop = Math.max(0, f.dikteTotaal - wap);
      const wapInBasis = Math.max(0, wap - ohGew);
      if (ohOngTop > 0) {
        layers.push({
          key: "fund",
          label: "Overhoogte · ongewapend",
          mm: ohOngTop,
          kind: "oh-ongew",
          note: "boven 150 mm",
        });
      }
      if (ohGew > 0) {
        layers.push({
          key: "fund",
          label: "Overhoogte · gewapend",
          mm: ohGew,
          kind: "oh-gew",
          wap: true,
          note: "≤150 mm",
        });
      }
      if (wapInBasis > 0) {
        layers.push({
          key: "fund",
          label: "Wapening (fundering)",
          mm: wapInBasis,
          kind: "wapening",
          wap: true,
        });
      }
    } else {
      if (f.oh > 0) {
        layers.push({ key: "fund", label: "Overhoogte", mm: f.oh, kind: "fund" });
      }
      if (f.basis > 0) {
        layers.push({ key: "fund", label: "Fundering", mm: f.basis, kind: "fund" });
      }
    }

    const ogvMm = values.ogvDikte || 0;
    if (ogvMm > 0) {
      if (wapeningOgv) {
        const wapMm = Math.max(0, Math.min(ogvMm, Number(values.wapOgv) || 0));
        const surplus = Math.max(0, ogvMm - wapMm);
        const ohGew = Math.min(surplus, OVERHOOGTE_GEWAP_MAX);
        const ohOng = Math.max(0, surplus - OVERHOOGTE_GEWAP_MAX);
        if (ohOng > 0) {
          layers.push({
            key: "ogv",
            label: "OGV · ongewapend surplus",
            mm: ohOng,
            kind: "oh-ongew",
          });
        }
        if (ohGew > 0) {
          layers.push({
            key: "ogv",
            label: "OGV · zone ≤150 mm",
            mm: ohGew,
            kind: "oh-gew",
            wap: true,
          });
        }
        if (wapMm > 0) {
          layers.push({
            key: "ogv",
            label: "Wapening (OGV)",
            mm: wapMm,
            kind: "wapening",
            wap: true,
          });
        }
      } else {
        layers.push({
          key: "ogv",
          label: ogvLabel(),
          mm: ogvMm,
          kind: "ogv",
        });
      }
    }

    layers.push({
      key: "grond",
      label: "Ondergrond",
      mm: Math.max(80, grondVisualMm()),
      kind: "grond",
      note: (values.eOndergrond || "") + " MPa",
      force: true,
    });
    return layers;
  }

  function renderCutaway() {
    const layers = buildCutawayLayers();
    const root = document.getElementById("cutaway-root");
    if (root && typeof window.RomfixCutaway !== "undefined") {
      try {
        window.RomfixCutaway.render(root, layers, {
          title: "Laagopbouw (gewapende staat) · live",
        });
      } catch (e) {
        root.innerHTML =
          '<p class="cutaway-empty">Doorsnede kon niet getekend worden.</p>';
      }
    }
    renderCutaway3D(layers);
  }

  function renderCutaway3D(layers) {
    const root3 = document.getElementById("cutaway3d-root");
    if (!root3) return;
    if (typeof window.RomfixCutaway3D === "undefined") {
      /* module loads async — retry shortly */
      if (!renderCutaway3D._tries) renderCutaway3D._tries = 0;
      if (renderCutaway3D._tries < 40) {
        renderCutaway3D._tries += 1;
        setTimeout(function () {
          renderCutaway3D(layers || buildCutawayLayers());
        }, 100);
      } else {
        root3.innerHTML =
          '<p class="cutaway-empty">3D-engine niet geladen (netwerk/CDN?).</p>';
      }
      return;
    }
    renderCutaway3D._tries = 0;
    try {
      window.RomfixCutaway3D.render(root3, layers || buildCutawayLayers(), {
        title: "3D laagopbouw",
      });
    } catch (e) {
      root3.innerHTML =
        '<p class="cutaway-empty">3D-doorsnede kon niet getekend worden.</p>';
      console.error(e);
    }
  }

  function mountVisual(gewEl, ongEl, bindClicks) {
    if (!gewEl && !ongEl) return;
    const hPx = visualHeightPx();
    const htmlGew = renderProfielHtml(wapeningFund, wapeningOgv);
    const htmlOng = renderProfielHtml(false, false);

    if (gewEl) {
      gewEl.innerHTML = htmlGew;
      gewEl.style.height = hPx + "px";
      gewEl.dataset.totaalMm = String(visualProfielTotaalMm());
      if (bindClicks) bindProfielClicks(gewEl);
      ensureVisualLegend(gewEl, true);
    }
    if (ongEl) {
      ongEl.innerHTML = htmlOng;
      ongEl.style.height = hPx + "px";
      ongEl.dataset.totaalMm = String(visualProfielTotaalMm());
      if (bindClicks) bindProfielClicks(ongEl);
      ensureVisualLegend(ongEl, false);
    }
    updateVisualColLabels(gewEl, ongEl);
    renderCutaway();
  }

  function ensureVisualLegend(visualEl, showWapLegend) {
    if (!visualEl) return;
    const col = visualEl.closest(".visual-col");
    if (!col) return;
    let legend = col.querySelector(".visual-legend");
    if (!legend) {
      legend = document.createElement("div");
      legend.className = "visual-legend";
      col.appendChild(legend);
    }
    if (!showWapLegend) {
      legend.innerHTML =
        '<span class="visual-legend__item"><span class="visual-legend__swatch visual-legend__swatch--ongew"></span>Wapening uit — geen overhoogte-wapening / geen W-zones</span>';
      return;
    }
    legend.innerHTML =
      '<span class="visual-legend__item"><span class="visual-legend__swatch visual-legend__swatch--wap"></span>Wapening <strong>W</strong> (fundering + OGV)</span>' +
      '<span class="visual-legend__item"><span class="visual-legend__swatch visual-legend__swatch--oh-gew"></span>Overhoogte telt mee <strong>OH+</strong> (fundering + OGV-surplus)</span>' +
      '<span class="visual-legend__item"><span class="visual-legend__swatch visual-legend__swatch--oh-ongew"></span>Overhoogte telt niet mee <strong>OH−</strong></span>' +
      '<span class="visual-legend__item"><span class="visual-legend__swatch visual-legend__swatch--ongew"></span>Ongewapend (ook in OGV)</span>';
  }


  function bootDemoFromQuery() {
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get("demo") === "1" || q.get("demo") === "oh" || !q.has("demo")) {
        /* default demo look so zones are visible without manual sliders */
      }
      if (q.has("oh")) {
        const oh = Number(q.get("oh"));
        if (Number.isFinite(oh)) values.overhoogte = Math.max(0, Math.min(300, Math.round(oh)));
      }
      if (q.has("basis")) {
        const b = Number(q.get("basis"));
        if (Number.isFinite(b)) values.funderingBasis = Math.max(50, Math.min(600, Math.round(b)));
      }
      if (q.get("wap") === "0") {
        wapeningFund = false;
      } else if (q.get("wap") === "1") {
        wapeningFund = true;
      }
      if (q.get("demo") === "1" || q.get("demo") === "oh") {
        values.overhoogte = 250;
        values.funderingBasis = Math.max(values.funderingBasis || 0, 300);
        values.ogvDikte = Math.max(values.ogvDikte || 0, 250);
        values.wapOgv = 150;
        wapeningFund = true;
        wapeningOgv = true;
      }
    } catch (e) {}
  }

  function renderVisual() {
    mountVisual(visualGewEl, visualOngEl, true);
  }

  function renderExpertVisual() {
    mountVisual(
      document.getElementById("expert-visual-gew"),
      document.getElementById("expert-visual-ong"),
      false
    );
  }

  function renderTableInto(targetTable, options) {
    const opts = options || {};
    const bindClicks = opts.bindClicks !== false;
    const highlightId = opts.highlightId !== undefined ? opts.highlightId : selected;
    if (!targetTable) return;
    const tbody = targetTable.querySelector("tbody");
    if (!tbody) return;

    const p = PRESETS[sheet];
    const f = fundMeta(wapeningFund);
    const fundOng = calcAt(false, wapeningOgv);
    const fundGew = calcAt(true, wapeningOgv);
    const ogvOng = calcAt(wapeningFund, false);
    const ogvGew = calcAt(wapeningFund, true);

    const bovenL = bovenActieveLaag();
    const rows = [
      {
        id: "boven",
        laag: "Bovenconstructie · " + (bovenL ? bovenL.label : "—"),
        dikte: (bovenTopDikteSum() || "0") + " mm",
        wapMm: "—",
        ong: null,
        gew: null,
        wap: false,
      },
    ];
    if (bovenStraatzandMm() > 0) {
      rows.push({
        id: "boven",
        laag: "↳ " + BOVEN_STRAATZAND.label,
        dikte: String(bovenStraatzandMm()),
        wapMm: "—",
        ong: null,
        gew: null,
        wap: false,
        sub: true,
      });
    }
    rows.push(
      {
        id: "onder",
        laag: "Onderconstructie",
        dikte: onderconstructieOmschrijving(),
        wapMm: "—",
        ong: null,
        gew: null,
        wap: wapeningFund || wapeningOgv,
        sub: false,
      },
      {
        id: "fund",
        laag: "↳ " + p.labels.fund,
        dikte: f.basis + " + " + f.oh + " = " + f.dikteTotaal,
        wapMm: wapeningFund ? f.wapDikte : "—",
        ong: fundOng.output.D13,
        gew: fundGew.output.E13,
        wap: wapeningFund,
        sub: true,
      },
      {
        id: "ogv",
        laag: "↳ " + p.labels.ogv,
        dikte: String(values.ogvDikte),
        wapMm: wapeningOgv ? values.wapOgv : "—",
        ong: ogvOng.output.D14,
        gew: ogvGew.output.E14,
        wap: wapeningOgv,
        sub: true,
      },
      {
        id: "grond",
        laag: "Ondergrond",
        dikte: "—",
        wapMm: "—",
        ong: values.eOndergrond,
        gew: values.eOndergrond,
        wap: false,
      }
    );

    tbody.innerHTML = rows
      .map(function (r) {
        const fac = r.wap ? factor(r.ong, r.gew) : "—";
        const hasE = r.ong != null;
        return (
          '<tr class="table-row' +
          (r.sub ? " table-row--sub" : "") +
          (highlightId === r.id ? " table-row--selected" : "") +
          '" data-id="' +
          r.id +
          '"' +
          (bindClicks ? ' tabindex="0" role="button"' : "") +
          ">" +
          "<td>" +
          r.laag +
          (r.wap ? ' <span class="wap-badge">W</span>' : "") +
          '</td><td class="num">' +
          r.dikte +
          '</td><td class="num">' +
          r.wapMm +
          '</td><td class="num">' +
          (hasE ? r.ong + " MPa" : "—") +
          '</td><td class="num">' +
          (hasE ? (r.wap ? r.gew : r.ong) + " MPa" : "—") +
          '</td><td class="num factor">' +
          (r.wap ? fac + "×" : "—") +
          "</td></tr>"
        );
      })
      .join("");

    if (bindClicks) {
      tbody.querySelectorAll(".table-row").forEach(function (row) {
        function pick() {
          selectLayer(row.dataset.id);
        }
        row.addEventListener("click", pick);
        row.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pick();
          }
        });
      });
    }

    const pk = pakketMeta();
    let tfoot = targetTable.querySelector("tfoot");
    if (!tfoot) {
      tfoot = document.createElement("tfoot");
      targetTable.appendChild(tfoot);
    }
    tfoot.innerHTML =
      '<tr class="table-total">' +
      "<td><strong>Totale pakketdikte</strong></td>" +
      '<td class="num" colspan="5">' +
      pk.totaal +
      " mm (" +
      pk.omschrijving +
      ") · diepte onderkant " +
      ogvLabel() +
      "</td></tr>";
  }

  function renderTable() {
    if (tableEl && tableBody) {
      renderTableInto(tableEl, { bindClicks: true, highlightId: selected });
    }
  }

  function expertAllFields() {
    return allFieldsForLayer("boven")
      .concat(FIELDS.fund.dikte)
      .concat(FIELDS.fund.materiaal)
      .concat(FIELDS.fund.druklaag)
      .concat([{ key: "eDruklaag", label: "E-modulus druklaag", unit: "MPa", min: 30, max: 600, step: 5 }])
      .concat(FIELDS.fund.wapening)
      .concat(FIELDS.ogv.dikte)
      .concat(FIELDS.ogv.materiaal)
      .concat(FIELDS.ogv.wapening)
      .concat(FIELDS.grond.materiaal);
  }

  function expertWapeningToggleHtml(layerId) {
    const on = wapeningForLayer(layerId);
    return (
      '<label class="toggle toggle--panel">' +
      '<input type="checkbox" id="expert-wap-' +
      layerId +
      '" data-expert-wap="' +
      layerId +
      '"' +
      (on ? " checked" : "") +
      " />" +
      '<span class="toggle-ui"></span>' +
      "<span><strong>Romfix-wapening</strong></span>" +
      '<span class="toggle-status">' +
      (on ? "Aan" : "Uit") +
      "</span></label>"
    );
  }

  function expertFunderingModusHtml() {
    const vast = isFunderingVast();
    return (
      '<div class="field-section">' +
      '<div class="field-section-title">Fundering modus (F13)</div>' +
      '<div class="expert-modus-btns" role="group" aria-label="Fundering modus">' +
      '<button type="button" class="expert-modus-btn' +
      (!vast ? " expert-modus-btn--active" : "") +
      '" data-modus="vrij">Vrij</button>' +
      '<button type="button" class="expert-modus-btn' +
      (vast ? " expert-modus-btn--active" : "") +
      '" data-modus="vast">Vast</button>' +
      "</div>" +
      '<p class="field-note">Vast: D13 = vulmateriaal E. Vrij: volledige Excel-keten.</p></div>'
    );
  }

  function expertStiffnessCard(label, ong, gew, wapOn, detail) {
    const fac = wapOn ? factor(ong, gew) : "—";
    const delta = wapOn ? gew - ong : 0;
    const max = Math.max(ong, gew, 1);
    const pctOng = Math.round((ong / max) * 100);
    const pctGew = wapOn ? Math.round((gew / max) * 100) : pctOng;
    return (
      '<div class="expert-stiff-card' +
      (wapOn ? " expert-stiff-card--live" : "") +
      '">' +
      '<div class="expert-stiff-title"><span>' +
      label +
      "</span>" +
      (wapOn ? '<span class="wap-badge">W</span>' : "") +
      "</div>" +
      '<div class="expert-stiff-values">' +
      '<span class="expert-stiff-ong">' +
      ong +
      "</span>" +
      (wapOn
        ? '<span class="expert-stiff-arrow">→</span><span class="expert-stiff-gew">' + gew + "</span>"
        : "") +
      ' <small>MPa</small></div>' +
      '<div class="expert-stiff-meta">' +
      (wapOn
        ? "Winst: <strong>+" +
          delta +
          " MPa</strong> · factor <strong>" +
          fac +
          "×</strong>"
        : "Wapening uit") +
      (detail ? "<br>" + detail : "") +
      "</div>" +
      '<div class="expert-bar-wrap">' +
      '<div class="expert-bar-ong" style="width:' +
      pctOng +
      '%"></div>' +
      (wapOn
        ? '<div class="expert-bar-gew" style="width:' + pctGew + '%"></div>'
        : "") +
      "</div></div>"
    );
  }

  function expertKpiHtml() {
    const f = fundMeta(wapeningFund);
    const fundOng = calcAt(false, wapeningOgv);
    const fundGew = calcAt(true, wapeningOgv);
    const ogvOng = calcAt(wapeningFund, false);
    const ogvGew = calcAt(wapeningFund, true);
    const pk = pakketMeta();
    const m = (pk.totaal / 1000).toFixed(2).replace(".", ",");
    const activeTab =
      (CONSTRUCTIE_TYPES.find(function (c) {
        return c.sheet === sheet;
      }) || {}).tab || "";
    return (
      '<div class="expert-kpi__pakket">' +
      '<span class="expert-kpi__label">Pakket</span>' +
      '<span class="expert-kpi__value">' +
      pk.totaal +
      ' <small>mm</small> <span class="expert-kpi__sub">(' +
      m +
      " m)</span></span>" +
      '<span class="expert-kpi__chip">' +
      activeTab +
      "</span></div>" +
      '<div class="expert-stiffness">' +
      expertStiffnessCard(
        "Fundering (D13→E13)",
        fundOng.output.D13,
        fundGew.output.E13,
        wapeningFund,
        f.dikteTotaal + " mm · wap. " + (wapeningFund ? f.wapDikte : "—") + " mm"
      ) +
      expertStiffnessCard(
        ogvLabel() + " (D14→E14)",
        ogvOng.output.D14,
        ogvGew.output.E14,
        wapeningOgv,
        values.ogvDikte + " mm · wap. " + (wapeningOgv ? values.wapOgv : "—") + " mm"
      ) +
      "</div>"
    );
  }

  function expertCalcRow(label, val, unit) {
    const u = unit ? " " + unit : "";
    return (
      '<div class="expert-calc-row">' +
      '<span class="expert-calc-key">' +
      label +
      '</span><span class="expert-calc-val">' +
      (val == null || val === "" ? "—" : val) +
      u +
      "</span></div>"
    );
  }

  function expertCalcGroup(title, rows) {
    return (
      '<div class="expert-calc-group">' +
      '<div class="expert-calc-group__title">' +
      title +
      "</div>" +
      rows.join("") +
      "</div>"
    );
  }

  function expertCalcPanelHtml() {
    const fundOng = calcAt(false, wapeningOgv);
    const fundGew = calcAt(true, wapeningOgv);
    const ogvOng = calcAt(wapeningFund, false);
    const ogvGew = calcAt(wapeningFund, true);
    const st = fundGew.state;
    const f = fundMeta(wapeningFund);
    return (
      expertCalcGroup("Invoer diktes", [
        expertCalcRow("B12 · boven", st.B12, "mm"),
        expertCalcRow("B13 · fundering", st.B13, "mm"),
        expertCalcRow(
          "Licht fundering",
          isDruklaagActief() ? fundMeta(wapeningFund).lichtDikte + " mm · E " + values.eLichtFundering : "—",
          ""
        ),
        expertCalcRow(
          "Druklaag",
          isDruklaagActief()
            ? fundMeta(wapeningFund).drukBasis + " mm · E " + values.eDruklaag
            : "—",
          ""
        ),
        expertCalcRow("B14 · " + ogvLabel(), st.B14, "mm"),
        expertCalcRow("C19 · totaal", fundGew.output.C19, "mm"),
        expertCalcRow("C20 · totaal + boven", fundGew.output.C20, "mm"),
      ]) +
      expertCalcGroup("Invoer E & wapening", [
        expertCalcRow("C13 · fundering E", st.C13, "MPa"),
        expertCalcRow("C14 · OGV E", st.C14, "MPa"),
        expertCalcRow("C15 · ondergrond E", st.C31, "MPa"),
        expertCalcRow("B19 · fund. wap.", st.B19, "mm"),
        expertCalcRow("B20 · OGV wap.", st.B20, "mm"),
        expertCalcRow("F13 · modus", values.funderingModus, ""),
      ]) +
      expertCalcGroup("Wapening & factoren", [
        expertCalcRow("Fundering — configuratie", wapeningTypeLabel(values.wapTypeFund), ""),
        expertCalcRow("OGV — configuratie", wapeningTypeLabel(values.wapTypeOgv), ""),
        expertCalcRow("D19 · " + SIF_NAME + " (SIF)", formatFactor(values.sifFundering), ""),
        expertCalcRow("D20 · " + SIF_NAME + " (SIF)", formatFactor(values.sifOgv), ""),
        expertCalcRow("E19 · " + MIF_NAME + " (MIF)", values.mifFundering, ""),
        expertCalcRow("E20 · " + MIF_NAME + " (MIF)", values.mifOgv, ""),
        expertCalcRow(
          MIF_NAME + " — tabel (fund.)",
          mifLookupMeta.fund ? mifLookupMeta.fund.tabel : "—",
          ""
        ),
        expertCalcRow(
          MIF_NAME + " — as onderbouw × E In (fund.)",
          mifLookupMeta.fund
            ? mifLookupMeta.fund.eOnderbouw + " × " + mifLookupMeta.fund.eInfill + " MPa"
            : "—",
          ""
        ),
        expertCalcRow(
          MIF_NAME + " — tabel (OGV)",
          mifLookupMeta.ogv ? mifLookupMeta.ogv.tabel : "—",
          ""
        ),
        expertCalcRow(
          MIF_NAME + " — as onderbouw × E In (OGV)",
          mifLookupMeta.ogv
            ? mifLookupMeta.ogv.eOnderbouw + " × " + mifLookupMeta.ogv.eInfill + " MPa"
            : "—",
          ""
        ),
      ]) +
      expertCalcGroup("Fundering zones (mm)", [
        expertCalcRow("B25 ongew.", Math.round(st.B25), "mm"),
        expertCalcRow("B26 gewap.", Math.round(st.B26), "mm"),
        expertCalcRow("oh ongew.", f.ohOng, "mm"),
        expertCalcRow("oh gewap.", f.ohGew, "mm"),
      ]) +
      expertCalcGroup("Equivalente E — fundering", [
        expertCalcRow("D13 zonder wap.", fundOng.output.D13, "MPa"),
        expertCalcRow("E13 met wap.", fundGew.output.E13, "MPa"),
        expertCalcRow("E25 gewap. keten", Math.round(st.E25), "MPa"),
        expertCalcRow("C26 gewap. zone", Math.round(st.C26), "MPa"),
        expertCalcRow("D46 ongew. onder", Math.round(st.D46), "MPa"),
        expertCalcRow("E46 ongew. boven", Math.round(st.E46), "MPa"),
      ]) +
      expertCalcGroup("OGV-keten & output", [
        expertCalcRow("F46 · Austroads", Math.round(st.F46), "MPa"),
        expertCalcRow("D54 · Thenn", Math.round(st.D54), "MPa"),
        expertCalcRow("F67 · Palmer", (Math.round(st.F67 * 1000) / 1000).toFixed(3), ""),
        expertCalcRow("D28 · gewap. OGV", Math.round(st.D28), "MPa"),
        expertCalcRow("E28 · met wap.", Math.round(st.E28), "MPa"),
        expertCalcRow("D14 zonder wap.", ogvOng.output.D14, "MPa"),
        expertCalcRow("E14 met wap.", ogvGew.output.E14, "MPa"),
      ])
    );
  }

  function expertSliderCard(title, sub, body, layerId) {
    return (
      '<section class="expert-card" data-expert-layer="' +
      (layerId || "") +
      '">' +
      '<div class="expert-card-title">' +
      title +
      "</div>" +
      '<div class="expert-card-sub">' +
      sub +
      "</div>" +
      body +
      "</section>"
    );
  }

  function renderExpertDashboard() {
    if (!expertDashboardEl) return;
    const p = PRESETS[sheet];
    const f = fundMeta(wapeningFund);

    expertDashboardEl.innerHTML =
      '<div class="expert-layout">' +
      '<header class="expert-top">' +
      '<div class="expert-dash-head">' +
      "<h2>Expert dashboard</h2>" +
      "<p>Alle parameters live — profiel, stijfheid en Excel-keten werken direct mee.</p>" +
      expertSheetTabsHtml() +
      "</div>" +
      '<div id="expert-kpi" class="expert-kpi"></div>' +
      "</header>" +
      '<div class="expert-main">' +
      '<section class="expert-panel expert-panel--visual">' +
      '<h3 class="expert-panel__title">Live profiel</h3>' +
      '<p class="expert-panel__sub">Gewapend vs ongewapend · zelfde diktes</p>' +
      '<div class="visual-compare expert-visual-compare">' +
      '<div class="visual-col visual-col--gew">' +
      '<p class="visual-col-label">Gewapend</p>' +
      '<div class="visual" id="expert-visual-gew"></div></div>' +
      '<div class="visual-col visual-col--ong">' +
      '<p class="visual-col-label">Ongewapend</p>' +
      '<div class="visual" id="expert-visual-ong"></div></div></div></section>' +
      '<section class="expert-panel expert-panel--sliders">' +
      '<h3 class="expert-panel__title">Parameters</h3>' +
      '<p class="expert-panel__sub">Diktes, materialen, ' +
      SIF_NAME +
      " (SIF) / " +
      MIF_NAME +
      " (MIF) en wapening</p>" +
      '<div class="expert-slider-grid">' +
      expertSliderCard(
        "Bovenconstructie",
        "E≈" + BOVEN_E_EQUIVALENT + " MPa (vast) · " + bovenOmschrijving(),
        bovenLagenSectionHtml(),
        "boven"
      ) +
      expertSliderCard(
        "Fundering + overhoogte",
        p.labels.fund +
          " · totaal " +
          f.dikteTotaal +
          " mm" +
          (f.druklaagAan ? " · licht " + f.lichtDikte + " + druk " + f.drukBasis : ""),
        expertFunderingModusHtml() +
          sectionHtml("Dikte", FIELDS.fund.dikte, false) +
          (f.druklaagAan
            ? '<div class="field-section"><div class="field-section-title">Licht vulmateriaal</div>' +
              FIELDS.fund.materiaal
                .map(function (fld) {
                  return materiaalFieldHtml(fld);
                })
                .join("") +
              '<p class="field-note">Licht laag: <strong>' +
              f.lichtDikte +
              " mm</strong></p></div>" +
              druklaagSectionHtml(false)
            : materiaalSectionHtml(FIELDS.fund.materiaal, "fund")) +
          '<div class="field-section" data-expert-wap-section="fund">' +
          '<div class="field-section-title">' +
          (f.druklaagAan ? "Wapening (druklaag)" : "Wapening") +
          "</div>" +
          expertWapeningToggleHtml("fund") +
          wapeningTypeHtml("fund", !wapeningFund) +
          wapeningFieldsExceptSif("fund")
            .map(function (fld) {
              return fieldHtml(fld, !wapeningFund);
            })
            .join("") +
          mifDisplayHtml("fund", !wapeningFund) +
          "</div>",
        "fund"
      ) +
      expertSliderCard(
        ogvLabel(),
        p.labels.ogv + " · " + values.ogvDikte + " mm",
        sectionHtml("Dikte", FIELDS.ogv.dikte, false) +
          materiaalSectionHtml(FIELDS.ogv.materiaal, "ogv") +
          '<div class="field-section" data-expert-wap-section="ogv">' +
          '<div class="field-section-title">Wapening</div>' +
          expertWapeningToggleHtml("ogv") +
          wapeningTypeHtml("ogv", !wapeningOgv) +
          wapeningFieldsExceptSif("ogv")
            .map(function (fld) {
              return fieldHtml(fld, !wapeningOgv);
            })
            .join("") +
          mifDisplayHtml("ogv", !wapeningOgv) +
          "</div>",
        "ogv"
      ) +
      expertSliderCard(
        "Ondergrond & constructie",
        "E-ondergrond + Capping / RoadBase",
        materiaalSectionHtml(FIELDS.grond.materiaal) +
          '<div id="expert-grond-extra"></div>' +
          constructieSectionHtml(),
        "grond"
      ) +
      "</div></section></div>" +
      '<section class="expert-panel expert-panel--calc">' +
      '<h3 class="expert-panel__title">Live berekening</h3>' +
      '<p class="expert-panel__sub">Excel-cellen en tussenstappen · werkt direct mee met sliders</p>' +
      '<div id="expert-calc-live" class="expert-calc-grid"></div></section>' +
      '<section class="expert-panel expert-panel--table">' +
      '<h3 class="expert-panel__title">Stijfheidstabel</h3>' +
      '<div class="table-wrap"><table class="table" id="expert-table">' +
      "<thead><tr>" +
      "<th>Laag</th>" +
      '<th class="num">Dikte (mm)</th>' +
      '<th class="num">Wap. (mm)</th>' +
      '<th class="num">Zonder wapening</th>' +
      '<th class="num">Met wapening</th>' +
      '<th class="num">Factor</th>' +
      "</tr></thead><tbody></tbody><tfoot></tfoot></table></div></section></div>";

    expertDashBuilt = true;
    bindExpertDashboardEvents();
    refreshExpertLive();
  }

  function syncExpertFieldDisplays() {
    if (!expertDashboardEl) return;
    expertAllFields().forEach(function (fld) {
      const valEl = document.getElementById("v-" + fld.key);
      const slider = document.getElementById("f-" + fld.key);
      if (valEl) valEl.textContent = values[fld.key] + " " + fld.unit;
      if (slider) slider.value = values[fld.key];
    });
    ["fund", "ogv"].forEach(function (layer) {
      const on = wapeningForLayer(layer);
      const section = expertDashboardEl.querySelector('[data-expert-wap-section="' + layer + '"]');
      if (!section) return;
      section.querySelectorAll(".field").forEach(function (fieldEl) {
        if (fieldEl.querySelector("[data-expert-wap]")) return;
        fieldEl.classList.toggle("field--disabled", !on);
        fieldEl.querySelectorAll("input, select").forEach(function (inp) {
          inp.disabled = !on;
        });
      });
      const toggle = section.querySelector("[data-expert-wap]");
      if (toggle) toggle.checked = on;
      const status = section.querySelector(".toggle-status");
      if (status) status.textContent = on ? "Aan" : "Uit";
    });
    expertDashboardEl.querySelectorAll(".expert-modus-btn").forEach(function (btn) {
      const vast = isFunderingVast();
      const active = (btn.dataset.modus === "vast" && vast) || (btn.dataset.modus === "vrij" && !vast);
      btn.classList.toggle("expert-modus-btn--active", active);
    });
    const constructieEl = document.getElementById("constructie-type");
    if (constructieEl) constructieEl.value = values.constructieType;
    ["fund", "ogv"].forEach(function (layer) {
      const sel = document.getElementById("wap-type-" + layer);
      const note = document.getElementById("wap-type-note-" + layer);
      const typeKey = wapeningTypeKey(layer);
      const sifKey = sifKeyForLayer(layer);
      const cur = wapeningTypeById(values[typeKey]);
      if (sel) sel.value = normalizeWapeningId(values[typeKey] || WAPENING_TYPE_DEFAULT);
      if (note) {
        note.innerHTML =
          sifFieldLabel(layer) +
          ': <strong>' +
          formatFactor(values[sifKey]) +
          "</strong>" +
          (cur ? " · " + cur.product : "");
      }
    });
    renderSheetTabs();
    refreshMifDisplays();
  }

  function refreshExpertFundNote() {
    if (!expertDashboardEl || !wapeningFund) return;
    const wapField = expertDashboardEl.querySelector('[data-key="wapFundering"]');
    if (!wapField) return;
    const note = wapField.closest(".field");
    if (!note) return;
    const fmeta = fundMeta(true);
    const html =
      '<p class="field-note">Werkingsdikte = ' +
      values.wapFundering +
      " + " +
      WAP_FUNDERING_WERKING_EXTRA +
      " = <strong>" +
      fmeta.wapDikte +
      " mm</strong> (max. " +
      fmeta.dikteTotaal +
      " mm).</p>";
    const oldNote = note.querySelector(".field-note");
    if (oldNote) oldNote.outerHTML = html;
    else note.insertAdjacentHTML("beforeend", html);
  }

  function renderExpertTable() {
    renderTableInto(document.getElementById("expert-table"), {
      bindClicks: false,
      highlightId: null,
    });
  }

  function syncExpertCardSubs() {
    if (!expertDashboardEl) return;
    const p = PRESETS[sheet];
    const f = fundMeta(wapeningFund);
    const subs = {
      boven: "E≈" + BOVEN_E_EQUIVALENT + " MPa (vast) · " + bovenOmschrijving(),
      fund: p.labels.fund + " · totaal " + f.dikteTotaal + " mm",
      ogv: p.labels.ogv + " · " + values.ogvDikte + " mm",
    };
    expertDashboardEl.querySelectorAll("[data-expert-layer]").forEach(function (card) {
      const sub = card.querySelector(".expert-card-sub");
      const key = card.dataset.expertLayer;
      if (sub && subs[key]) sub.textContent = subs[key];
    });
  }

  function refreshExpertLive() {
    if (!expertDashboardEl || !expertMode) return;
    syncMifFromWapening();
    invalidateCalcCache();
    const kpi = document.getElementById("expert-kpi");
    if (kpi) kpi.innerHTML = expertKpiHtml();
    const calc = document.getElementById("expert-calc-live");
    if (calc) calc.innerHTML = expertCalcPanelHtml();
    const grondExtra = document.getElementById("expert-grond-extra");
    if (grondExtra) grondExtra.innerHTML = grondPanelExtra();
    syncExpertFieldDisplays();
    syncExpertCardSubs();
    refreshExpertFundNote();
    syncMateriaalEquivalentNotes(expertDashboardEl);
    renderExpertVisual();
    renderExpertTable();
  }

  function bindExpertDashboardEvents() {
    if (!expertDashboardEl || expertEventsBound) return;
    expertEventsBound = true;

    expertDashboardEl.addEventListener("click", function (e) {
      const tab = e.target.closest(".expert-sheet-tab");
      if (tab && tab.dataset.sheet) {
        switchExpertSheet(tab.dataset.sheet);
        return;
      }
      const modus = e.target.closest("[data-modus]");
      if (modus) {
        values.funderingModus = modus.dataset.modus === "vast" ? "vast" : "vrij";
        refreshExpertLive();
      }
    });

    expertDashboardEl.addEventListener("change", function (e) {
      const el = e.target;
      if (el.matches("[data-expert-wap]")) {
        if (el.dataset.expertWap === "fund") wapeningFund = el.checked;
        if (el.dataset.expertWap === "ogv") wapeningOgv = el.checked;
        syncMifFromWapening();
        refreshExpertLive();
        return;
      }
      if (el.id === "constructie-type") {
        values.constructieType = el.value;
        syncBovenDikte();
        syncSheetFromInvoer();
        expertDashBuilt = false;
        render();
        return;
      }
      if (el.matches("[data-boven-toplaag]")) {
        values.bovenToplaag = el.value;
        syncBovenDikte();
        refreshExpertLive();
        return;
      }
      if (el.matches("[data-wap-keuze]") && el.dataset.key) {
        applyFieldValue(el.dataset.key, el.value, expertAllFields());
        return;
      }
      if (el.matches(".wapening-type-select") && el.dataset.layer) {
        applyWapeningType(el.dataset.layer, el.value);
        return;
      }
      if (el.matches(".exit-licht-fundering")) {
        exitLichtFundering();
        return;
      }
      if (el.matches(".materiaal-select") && el.dataset.key && el.value) {
        handleMateriaalSelectChange(el.dataset.key, el.value, expertAllFields());
      }
    });

    expertDashboardEl.addEventListener("input", function (e) {
      const el = e.target;
      if (el.matches('input[type="range"]') && !el.disabled && el.dataset.key) {
        applyFieldValue(el.dataset.key, el.value, expertAllFields());
      }
    });
  }

  function expertAuthenticated() {
    return sessionStorage.getItem(EXPERT_SESSION_KEY) === "1";
  }

  function showExpertLogin() {
    if (!expertLoginEl) return;
    expertLoginEl.hidden = false;
    if (expertLoginErrorEl) expertLoginErrorEl.hidden = true;
    if (expertPasswordEl) {
      expertPasswordEl.value = "";
      expertPasswordEl.focus();
    }
  }

  function hideExpertLogin() {
    if (expertLoginEl) expertLoginEl.hidden = true;
    if (expertLoginErrorEl) expertLoginErrorEl.hidden = true;
  }

  /** Zelfde default als server.js — fallback als /api/expert-verify ontbreekt (static host). */
  const EXPERT_PASSWORD_FALLBACK = "Romfix123!";

  function acceptExpertLogin() {
    sessionStorage.setItem(EXPERT_SESSION_KEY, "1");
    hideExpertLogin();
    setExpertMode(true);
  }

  function submitExpertLogin() {
    if (!expertPasswordEl) return;
    const password = expertPasswordEl.value;
    fetch("/api/expert-verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: password }),
    })
      .then(function (res) {
        if (res.ok) {
          acceptExpertLogin();
          return null;
        }
        /* 404/501: static server zonder API → client-fallback */
        if (res.status === 404 || res.status === 501 || res.status === 405) {
          if (password === EXPERT_PASSWORD_FALLBACK) {
            acceptExpertLogin();
            return null;
          }
        }
        throw new Error("auth");
      })
      .catch(function (err) {
        /* netwerkfout of throw auth */
        if (err && err.message !== "auth" && password === EXPERT_PASSWORD_FALLBACK) {
          acceptExpertLogin();
          return;
        }
        if (password === EXPERT_PASSWORD_FALLBACK && err && err.message === "auth") {
          /* al afgehandeld hierboven in sommige browsers niet — dubbele check */
        }
        if (expertLoginErrorEl) expertLoginErrorEl.hidden = false;
      });
  }

  function setExpertMode(on) {
    expertMode = !!on;
    expertDashBuilt = false;
    expertEventsBound = false;
    if (!expertMode) {
      ensureStandardSheet();
    }
    document.body.classList.toggle("expert-mode", expertMode);
    if (expertToggleEl) {
      expertToggleEl.setAttribute("aria-pressed", expertMode ? "true" : "false");
      expertToggleEl.textContent = expertMode ? "Standaard modus" : "Expert mode";
    }
    if (expertDashboardEl) expertDashboardEl.hidden = !expertMode;
    if (standardViewEl) standardViewEl.hidden = expertMode;
    render();
  }

  function requestExpertMode() {
    if (expertMode) {
      setExpertMode(false);
      return;
    }
    if (expertAuthenticated()) {
      setExpertMode(true);
      return;
    }
    showExpertLogin();
  }

  function render() {
    syncSheetFromInvoer();
    normalizeMateriaalKeuzeAliases();
    syncDruklaagFromFundering();
    syncMifFromWapening();
    invalidateCalcCache();
    if (expertMode) {
      if (!expertDashBuilt) {
        renderExpertDashboard();
      } else {
        refreshExpertLive();
      }
      return;
    }
    expertDashBuilt = false;
    renderPakketSummary();
    renderTable();
    renderLayerTabs();
    renderVisual();
    renderPanel();
  }

  if (expertToggleEl) {
    expertToggleEl.addEventListener("click", requestExpertMode);
  }

  if (expertLoginSubmitEl) {
    expertLoginSubmitEl.addEventListener("click", submitExpertLogin);
  }

  if (expertLoginCancelEl) {
    expertLoginCancelEl.addEventListener("click", hideExpertLogin);
  }

  if (expertPasswordEl) {
    expertPasswordEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") submitExpertLogin();
      if (e.key === "Escape") hideExpertLogin();
    });
  }

  if (expertLoginEl) {
    expertLoginEl.addEventListener("click", function (e) {
      if (e.target === expertLoginEl) hideExpertLogin();
    });
  }

  function setGuideOpen(open) {
    if (!guidePanelEl || !guideToggleEl) return;
    guidePanelEl.hidden = !open;
    guideToggleEl.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (guideToggleEl) {
    guideToggleEl.addEventListener("click", function () {
      setGuideOpen(guidePanelEl && guidePanelEl.hidden);
    });
  }

  if (guidePanelEl) {
    guidePanelEl.querySelectorAll("[data-guide-jump]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.dataset.guideJump) selectLayer(btn.dataset.guideJump);
      });
    });
  }

  function setTableOpen(open) {
    if (!tableWrapEl || !tableToggleEl) return;
    tableWrapEl.hidden = !open;
    tableToggleEl.setAttribute("aria-expanded", open ? "true" : "false");
    tableToggleEl.textContent = open ? "Inklappen" : "Uitklappen";
  }

  if (tableToggleEl) {
    tableToggleEl.addEventListener("click", function () {
      setTableOpen(tableWrapEl && tableWrapEl.hidden);
    });
  }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      renderVisual();
      if (expertMode) renderExpertVisual();
    }, 150);
  });

  loadPreset("roadbase");
  render();
})();