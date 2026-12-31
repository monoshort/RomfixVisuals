const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.resolve(__dirname, "public");
const dataDir = path.resolve(__dirname, "data");
const pdfDir = path.join(dataDir, "pdfs");
const leadFile = path.join(dataDir, "leads.ndjson");
const eventFile = path.join(dataDir, "events.ndjson");
const saltFile = path.join(dataDir, "visitor.salt");
const port = 5173;
const MAX_JSON_BYTES = 4096;
const MAX_LEAD_BYTES = 4 * 1024 * 1024;
const EXPERT_PASSWORD = process.env.ROMFIX_EXPERT_PASSWORD || "Romfix2026!";
const LEAD_TO = process.env.ROMFIX_LEAD_TO || "p.schmal@romfix.nl";
const LEAD_MAIL = process.env.ROMFIX_LEAD_MAIL === "1";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

function readBody(req, max) {
  return new Promise(function (resolve, reject) {
    const chunks = [];
    let size = 0;
    req.on("data", function (chunk) {
      size += chunk.length;
      if (size > max) {
        reject(new Error("body_too_large"));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", function () {
      resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", reject);
  });
}

function clip(value, max) {
  return String(value == null ? "" : value)
    .replace(/[\r\n\t]/g, " ")
    .trim()
    .slice(0, max);
}

function passwordOk(value) {
  const given = Buffer.from(String(value || ""));
  const want = Buffer.from(EXPERT_PASSWORD);
  if (given.length !== want.length) return false;
  return crypto.timingSafeEqual(given, want);
}

function safeFilePath(urlPath) {
  const rel = path.posix
    .normalize(urlPath)
    .replace(/^(\.\.\/)+/, "")
    .replace(/^\//, "");
  const file = path.resolve(root, ...rel.split("/").filter(Boolean));
  if (file !== root && !file.startsWith(root + path.sep)) return null;
  return file;
}

function ensureData() {
  fs.mkdirSync(pdfDir, { recursive: true });
}

function readLeads() {
  try {
    return fs
      .readFileSync(leadFile, "utf8")
      .split("\n")
      .filter(Boolean)
      .map(function (line) {
        return JSON.parse(line);
      });
  } catch (e) {
    return [];
  }
}

function publicLead(lead) {
  return {
    id: lead.id,
    at: lead.at,
    kind: lead.kind,
    contact: !!lead.contact,
    project: lead.project || "",
    location: lead.location || "",
    name: lead.name || "",
    phone: lead.phone || "",
    email: lead.email || "",
    summary: lead.summary || {},
    hasPdf: !!lead.pdf,
    mail: lead.mail || "uit",
  };
}

function sidOf(value) {
  const sid = clip(value, 24).toLowerCase();
  return /^[a-z0-9]{12,24}$/.test(sid) ? sid : "";
}

function hostOf(value) {
  const host = clip(value, 80).toLowerCase();
  if (!/^(?:[a-z0-9-]+\.)+[a-z]{2,24}$/.test(host)) return "";
  if (host === "rekentool.romfix.nl" || host === "www.rekentool.romfix.nl" || host === "localhost") return "";
  return host;
}

function clientIp(req) {
  const ip = String((req.socket && req.socket.remoteAddress) || "").replace(/^::ffff:/, "");
  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("10.") || ip.startsWith("192.168.") || ip.startsWith("172.")) {
    return "";
  }
  return ip;
}

function visitorKey(req) {
  const ip = clientIp(req);
  if (!ip) return "";
  ensureData();
  if (!fs.existsSync(saltFile)) fs.writeFileSync(saltFile, crypto.randomBytes(16).toString("hex"), { mode: 0o600 });
  const salt = fs.readFileSync(saltFile, "utf8").trim();
  const day = new Date().toISOString().slice(0, 10);
  return crypto.createHmac("sha256", salt).update(ip + "|" + day).digest("hex").slice(0, 16);
}

function readEvents() {
  try {
    const rows = fs
      .readFileSync(eventFile, "utf8")
      .split("\n")
      .filter(Boolean)
      .map(function (line) {
        return JSON.parse(line);
      });
    if (rows.length > 8000) {
      const kept = rows.slice(-8000);
      fs.writeFileSync(eventFile, kept.map(function (row) { return JSON.stringify(row); }).join("\n") + "\n", { mode: 0o600 });
      return kept;
    }
    return rows;
  } catch (e) {
    return [];
  }
}

function saveEvent(req, data) {
  ensureData();
  const sid = sidOf(data.sid);
  const names = ["bezoek", "laag", "wapening", "taal", "deel", "pdf", "print", "mail", "expert"];
  const name = names.indexOf(data.name) >= 0 ? data.name : "";
  if (!sid || !name) return false;
  const cut = new Date(Date.now() - 3600 * 1000).toISOString();
  const recent = readEvents().slice(-1500).filter(function (row) {
    return row.sid === sid && row.at >= cut;
  });
  if (recent.length >= 50) return false;
  const langs = ["nl", "en", "da", "de", "pap"];
  const row = {
    at: new Date().toISOString(),
    sid: sid,
    name: name,
    detail: clip(data.detail, 80),
    lang: langs.indexOf(data.lang) >= 0 ? data.lang : "nl",
    device: data.wide ? "computer" : "telefoon",
    ref: name === "bezoek" ? hostOf(data.ref) : "",
    who: visitorKey(req),
  };
  fs.appendFileSync(eventFile, JSON.stringify(row) + "\n", { mode: 0o600 });
  return true;
}

function pushStep(steps, step) {
  const last = steps[steps.length - 1];
  if (last && last.name === step.name && last.detail === step.detail) {
    last.at = step.at;
    last.n = (last.n || 1) + 1;
    return;
  }
  step.n = 1;
  steps.push(step);
  if (steps.length > 30) {
    steps.splice(1, steps.length - 30);
  }
}

function dayKey(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Amsterdam",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function verkeerBody() {
  const today = dayKey(new Date().toISOString());
  const groups = {};
  const daden = {};
  let bezoeken = 0;
  let vandaag = 0;
  readEvents().forEach(function (ev) {
    const sid = sidOf(ev.sid);
    const name = String(ev.name || "");
    if (!sid || !name) return;
    const at = String(ev.at || "");
    const day = dayKey(at);
    if (name === "bezoek") {
      bezoeken += 1;
      if (day === today) vandaag += 1;
    }
    if (day === today) daden[name] = (daden[name] || 0) + 1;
    const key = ev.who ? "w:" + ev.who : "s:" + sid;
    if (!groups[key]) {
      groups[key] = {
        sids: {},
        at: at,
        last: at,
        lang: ev.lang || "",
        device: ev.device || "",
        ref: ev.ref || "",
        steps: [],
        leads: [],
      };
    }
    const g = groups[key];
    g.sids[sid] = true;
    if (at && at < g.at) g.at = at;
    if (at && at >= g.last) {
      g.last = at;
      if (ev.lang) g.lang = ev.lang;
      if (ev.device) g.device = ev.device;
    }
    if (!g.ref && ev.ref) g.ref = ev.ref;
    pushStep(g.steps, { at: at, name: name, detail: ev.detail || "" });
  });
  const sidToKey = {};
  Object.keys(groups).forEach(function (key) {
    Object.keys(groups[key].sids).forEach(function (sid) {
      sidToKey[sid] = key;
    });
  });
  const leads = readLeads();
  let contact = 0;
  leads.forEach(function (lead) {
    if (lead.contact) contact += 1;
    const pub = publicLead(lead);
    const sid = sidOf(lead.sid);
    if (sid && sidToKey[sid]) {
      groups[sidToKey[sid]].leads.push(pub);
      return;
    }
    groups["lead:" + (pub.id || pub.at)] = {
      at: pub.at,
      last: pub.at,
      lang: "",
      device: "",
      ref: "",
      steps: [{ at: pub.at, name: pub.kind, detail: (pub.summary && pub.summary.titel) || "", n: 1 }],
      leads: [pub],
    };
  });
  const cards = Object.keys(groups).map(function (key) {
    const card = groups[key];
    delete card.sids;
    return card;
  });
  cards.sort(function (a, b) {
    return String(b.last).localeCompare(String(a.last));
  });
  const actie = Object.keys(daden).map(function (name) {
    return { name: name, n: daden[name] };
  });
  actie.sort(function (a, b) { return b.n - a.n; });
  const bezoekers = {};
  Object.keys(sidToKey).forEach(function (sid) {
    bezoekers[sidToKey[sid]] = true;
  });
  return {
    ok: true,
    today: today,
    counts: {
      bezoeken: bezoeken,
      bezoekers: Object.keys(bezoekers).length,
      vandaag: vandaag,
      aanvragen: leads.length,
      contact: contact,
    },
    daden: actie,
    cards: cards.slice(0, 100),
  };
}

function json(res, code, body) {
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

function saveLead(data) {
  ensureData();
  const contact = !!data.contact;
  const kind = ["pdf", "print", "mail", "expert"].indexOf(data.kind) >= 0 ? data.kind : "pdf";
  const id = Date.now().toString(36) + crypto.randomBytes(4).toString("hex");
  let pdfName = "";
  if (kind !== "expert" && data.pdf) {
    const raw = String(data.pdf).replace(/^data:application\/pdf;base64,/, "");
    const buf = Buffer.from(raw, "base64");
    if (buf.length > 0 && buf.length < 3 * 1024 * 1024 && buf.slice(0, 4).toString() === "%PDF") {
      pdfName = id + ".pdf";
      fs.writeFileSync(path.join(pdfDir, pdfName), buf, { mode: 0o600 });
    }
  }
  const summary = data.summary && typeof data.summary === "object" ? data.summary : {};
  const lead = {
    id: id,
    at: new Date().toISOString(),
    kind: kind,
    contact: contact,
    project: contact ? clip(data.project, 80) : "",
    location: contact ? clip(data.location, 80) : "",
    name: contact ? clip(data.name, 60) : "",
    phone: contact ? clip(data.phone, 40) : "",
    email: contact ? clip(data.email, 80) : "",
    summary: {
      titel: clip(summary.titel, 120),
      pakketMm: summary.pakketMm == null ? "" : clip(summary.pakketMm, 20),
      gewapend: clip(summary.gewapend, 40),
      ongewapend: clip(summary.ongewapend, 40),
    },
    pdf: pdfName,
    mail: "uit",
    to: LEAD_TO,
    sid: sidOf(data.sid),
  };
  if (LEAD_MAIL && contact) {
    lead.mail = "niet-verstuurd";
  }
  fs.appendFileSync(leadFile, JSON.stringify(lead) + "\n", { mode: 0o600 });
  return lead;
}

http
  .createServer(async function (req, res) {
    const pathOnly = (req.url || "/").split("?")[0] || "/";
    const url = pathOnly === "/" ? "/index.html" : pathOnly;

    if (url === "/api/expert-verify" && req.method === "POST") {
      try {
        const raw = await readBody(req, MAX_JSON_BYTES);
        const data = JSON.parse(raw || "{}");
        const ok = passwordOk(data.password);
        json(res, ok ? 200 : 401, { ok: ok });
      } catch (e) {
        json(res, e && e.message === "body_too_large" ? 413 : 400, { ok: false });
      }
      return;
    }

    if (url === "/api/bezoek" && req.method === "POST") {
      try {
        const raw = await readBody(req, MAX_JSON_BYTES);
        const data = JSON.parse(raw || "{}");
        saveEvent(req, data);
        res.writeHead(204);
        res.end();
      } catch (e) {
        json(res, e && e.message === "body_too_large" ? 413 : 400, { ok: false });
      }
      return;
    }

    if (url === "/api/verkeer" && req.method === "POST") {
      try {
        const raw = await readBody(req, MAX_JSON_BYTES);
        const data = JSON.parse(raw || "{}");
        if (!passwordOk(data.password)) {
          json(res, 401, { ok: false });
          return;
        }
        json(res, 200, verkeerBody());
      } catch (e) {
        json(res, e && e.message === "body_too_large" ? 413 : 400, { ok: false });
      }
      return;
    }

    if (url === "/api/lead" && req.method === "POST") {
      try {
        const raw = await readBody(req, MAX_LEAD_BYTES);
        const data = JSON.parse(raw || "{}");
        const lead = saveLead(data);
        json(res, 200, { ok: true, id: lead.id, mail: lead.mail });
      } catch (e) {
        json(res, e && e.message === "body_too_large" ? 413 : 400, { ok: false });
      }
      return;
    }

    if (url === "/api/leads" && req.method === "POST") {
      try {
        const raw = await readBody(req, MAX_JSON_BYTES);
        const data = JSON.parse(raw || "{}");
        if (!passwordOk(data.password)) {
          json(res, 401, { ok: false });
          return;
        }
        json(res, 200, {
          ok: true,
          mail: LEAD_MAIL ? "aan" : "uit",
          leads: readLeads().map(publicLead).reverse(),
        });
      } catch (e) {
        json(res, e && e.message === "body_too_large" ? 413 : 400, { ok: false });
      }
      return;
    }

    if (url === "/api/lead-pdf" && req.method === "POST") {
      try {
        const raw = await readBody(req, MAX_JSON_BYTES);
        const data = JSON.parse(raw || "{}");
        if (!passwordOk(data.password)) {
          res.writeHead(401);
          res.end("Unauthorized");
          return;
        }
        const id = clip(data.id, 40).replace(/[^a-z0-9]/gi, "");
        const lead = readLeads().find(function (row) {
          return row.id === id;
        });
        const file = lead && lead.pdf ? path.join(pdfDir, path.basename(lead.pdf)) : "";
        if (!file || !file.startsWith(pdfDir + path.sep) || !fs.existsSync(file)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        res.writeHead(200, { "Content-Type": "application/pdf", "Cache-Control": "no-store" });
        fs.createReadStream(file).pipe(res);
      } catch (e) {
        res.writeHead(e && e.message === "body_too_large" ? 413 : 400);
        res.end("Bad request");
      }
      return;
    }

    const file = safeFilePath(url);
    if (!file) {
      res.writeHead(403);
      res.end("Forbidden");
      return;
    }

    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(file);
      const headers = {
        "Content-Type": types[ext] || "application/octet-stream",
      };
      if (ext === ".html" || ext === ".js" || ext === ".css") {
        headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
        headers.Pragma = "no-cache";
      }
      res.writeHead(200, headers);
      res.end(data);
    });
  })
  .listen(port, "0.0.0.0", function () {
    console.log("RomfixVisuals: http://localhost:" + port);
  });
