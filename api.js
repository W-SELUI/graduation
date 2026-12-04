/* =========================================================
   API — talks to the Google Apps Script backend.
   If config.apiUrl is empty, a DEMO backend stored in this
   browser's localStorage is used instead (staff PIN: 1234).
   ========================================================= */
(function () {
  const CFG = window.EVENT;
  const DEMO = !CFG.apiUrl;
  const DEMO_PIN = "1234";

  /* ---------- helpers shared by pages ---------- */
  const ID_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
  function makeId(len = 6) {
    let s = "";
    const arr = new Uint32Array(len);
    crypto.getRandomValues(arr);
    for (let i = 0; i < len; i++) s += ID_CHARS[arr[i] % ID_CHARS.length];
    return s;
  }
  // What goes inside each QR code
  function qrPayload(id) {
    return "INV:" + id;
  }
  // Read an ID back out of a scanned QR (accepts INV:ID, a ticket URL, or a bare ID)
  function parseQr(text) {
    if (!text) return null;
    text = String(text).trim();
    let m = text.match(/^INV:([A-Z0-9]{4,12})$/i);
    if (m) return m[1].toUpperCase();
    m = text.match(/[?&]t=([A-Z0-9]{4,12})/i);
    if (m) return m[1].toUpperCase();
    if (/^[A-Z0-9]{6}$/i.test(text)) return text.toUpperCase();
    return null;
  }

  /* ---------- real backend ---------- */
  async function realGet(params) {
    const url = CFG.apiUrl + "?" + new URLSearchParams(params).toString();
    const r = await fetch(url, { method: "GET" });
    return r.json();
  }
  async function realPost(body) {
    // No custom headers -> "simple" request, so Apps Script accepts it without CORS preflight
    const r = await fetch(CFG.apiUrl, { method: "POST", body: JSON.stringify(body) });
    return r.json();
  }

  /* ---------- demo backend (same behaviour as Code.gs) ---------- */
  const DB_KEY = "demo_db_" + CFG.slug;
  function load() {
    try {
      return JSON.parse(localStorage.getItem(DB_KEY)) || { guests: [], now: -1 };
    } catch (e) {
      return { guests: [], now: -1 };
    }
  }
  function save(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function pub(g) {
    return {
      id: g.id, name: g.name, partySize: g.partySize, attending: g.attending,
      checkedIn: g.checkedIn, arrived: g.arrived, checkinTime: g.checkinTime,
    };
  }
  function clean(v, max) {
    return String(v == null ? "" : v).trim().slice(0, max);
  }
  function demoCheckin(db, p) {
    const g = db.guests.find((x) => x.id === p.id);
    if (!g) return { ok: false, error: "not_found", id: p.id, opId: p.opId };
    if (g.checkedIn) return { ok: true, status: "already", guest: pub(g), opId: p.opId };
    g.checkedIn = true;
    g.arrived = Math.max(1, parseInt(p.count, 10) || g.partySize || 1);
    g.checkinTime = p.time || new Date().toISOString();
    g.checkedInBy = clean(p.by, 40);
    return { ok: true, status: "checked_in", guest: pub(g), opId: p.opId };
  }
  function demoWalkin(db, p) {
    if (p.opId) {
      const dup = db.guests.find((x) => x.ref === p.opId);
      if (dup) return { ok: true, status: "checked_in", guest: pub(dup), opId: p.opId };
    }
    const g = {
      id: makeId(), name: clean(p.name, 80) || "Walk-in guest", phone: "",
      partySize: Math.max(1, parseInt(p.count, 10) || 1), attending: "Yes", message: "",
      rsvpTime: "", checkedIn: true, arrived: Math.max(1, parseInt(p.count, 10) || 1),
      checkinTime: p.time || new Date().toISOString(), checkedInBy: clean(p.by, 40),
      source: "Walk-in", ref: p.opId || "",
    };
    db.guests.push(g);
    return { ok: true, status: "checked_in", guest: pub(g), opId: p.opId };
  }
  async function demo(p) {
    await wait(250);
    const db = load();
    const needPin = ["list", "checkin", "walkin", "undo", "setNow", "sync", "addGuest"];
    if (needPin.includes(p.action) && p.pin !== DEMO_PIN) return { ok: false, error: "bad_pin" };
    let res;
    switch (p.action) {
      case "lookup": {
        const g = db.guests.find((x) => x.id === String(p.id || "").toUpperCase());
        res = g ? { ok: true, guest: pub(g) } : { ok: false, error: "not_found" };
        break;
      }
      case "now":
        res = { ok: true, index: db.now };
        break;
      case "rsvp":
      case "addGuest": {
        let g = p.id ? db.guests.find((x) => x.id === p.id) : null;
        const data = {
          name: clean(p.name, 80), phone: clean(p.phone, 30),
          partySize: Math.min(50, Math.max(1, parseInt(p.partySize, 10) || 1)),
          attending: p.attending === "No" ? "No" : "Yes", message: clean(p.message, 500),
          rsvpTime: new Date().toISOString(),
        };
        if (!data.name) return { ok: false, error: "name_required" };
        if (g) Object.assign(g, data);
        else {
          g = Object.assign({ id: makeId(), checkedIn: false, arrived: 0, checkinTime: "",
            checkedInBy: "", source: p.action === "addGuest" ? "Added by host" : "RSVP", ref: "" }, data);
          db.guests.push(g);
        }
        res = { ok: true, id: g.id, guest: pub(g) };
        break;
      }
      case "list":
        res = { ok: true, guests: db.guests.map((g) => Object.assign({}, g)), now: db.now };
        break;
      case "checkin":
        res = demoCheckin(db, p);
        break;
      case "walkin":
        res = demoWalkin(db, p);
        break;
      case "undo": {
        const g = db.guests.find((x) => x.id === p.id);
        if (!g) res = { ok: false, error: "not_found" };
        else {
          g.checkedIn = false; g.arrived = 0; g.checkinTime = ""; g.checkedInBy = "";
          res = { ok: true, guest: pub(g) };
        }
        break;
      }
      case "setNow":
        db.now = parseInt(p.index, 10);
        if (isNaN(db.now)) db.now = -1;
        res = { ok: true, index: db.now };
        break;
      case "sync":
        res = { ok: true, results: (p.ops || []).map((op) => (op.op === "walkin" ? demoWalkin(db, op) : demoCheckin(db, op))) };
        break;
      default:
        res = { ok: false, error: "unknown_action" };
    }
    save(db);
    return JSON.parse(JSON.stringify(res));
  }

  function call(params, method) {
    if (DEMO) return demo(params);
    return method === "GET" ? realGet(params) : realPost(params);
  }

  window.API = {
    demo: DEMO,
    makeId, qrPayload, parseQr,
    lookup: (id) => call({ action: "lookup", id }, "GET"),
    now: () => call({ action: "now" }, "GET"),
    rsvp: (data) => call(Object.assign({ action: "rsvp" }, data), "POST"),
    addGuest: (pin, data) => call(Object.assign({ action: "addGuest", pin }, data), "POST"),
    list: (pin) => call({ action: "list", pin }, "POST"),
    checkin: (pin, id, count, by) => call({ action: "checkin", pin, id, count, by }, "POST"),
    walkin: (pin, name, count, by) => call({ action: "walkin", pin, name, count, by }, "POST"),
    undo: (pin, id) => call({ action: "undo", pin, id }, "POST"),
    setNow: (pin, index) => call({ action: "setNow", pin, index }, "POST"),
    sync: (pin, ops) => call({ action: "sync", pin, ops }, "POST"),
  };
})();
