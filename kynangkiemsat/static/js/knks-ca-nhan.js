/* Góc cá nhân — lưu cục bộ trên trình duyệt, không gửi lên mạng. */
(function (g) {
  "use strict";
  var KEY = "knks-ca-nhan";
  var APP = "knks-goc-ca-nhan";
  var VER = 1;
  var RECENT_MAX = 8;

  function empty() {
    return { v: VER, pins: [], recent: [], notes: [] };
  }

  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function isId(s) {
    return typeof s === "string" && /^[a-z0-9][a-z0-9._-]{0,80}$/i.test(s);
  }

  function asPins(arr) {
    if (!Array.isArray(arr)) return null;
    var out = [];
    var seen = {};
    for (var i = 0; i < arr.length; i++) {
      var id = arr[i];
      if (!isId(id) || seen[id]) continue;
      seen[id] = 1;
      out.push(id);
    }
    return out;
  }

  function asRecent(arr) {
    if (!Array.isArray(arr)) return null;
    var out = [];
    var seen = {};
    for (var i = 0; i < arr.length && out.length < RECENT_MAX; i++) {
      var it = arr[i];
      var id = typeof it === "string" ? it : (it && it.id);
      if (!isId(id) || seen[id]) continue;
      seen[id] = 1;
      var at = it && typeof it.at === "number" && isFinite(it.at) ? it.at : Date.now();
      out.push({ id: id, at: at });
    }
    return out;
  }

  function asNotes(arr) {
    if (!Array.isArray(arr)) return null;
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var n = arr[i];
      if (!n || typeof n !== "object") return null;
      if (!isId(String(n.id || ""))) return null;
      var title = String(n.title == null ? "" : n.title).slice(0, 200);
      var group = String(n.group == null ? "" : n.group).slice(0, 40);
      var body = String(n.body == null ? "" : n.body).slice(0, 20000);
      var updatedAt = typeof n.updatedAt === "number" && isFinite(n.updatedAt) ? n.updatedAt : Date.now();
      out.push({
        id: String(n.id),
        title: title,
        group: group,
        body: body,
        pinned: !!n.pinned,
        updatedAt: updatedAt
      });
    }
    return out;
  }

  function normalize(raw) {
    if (!raw || typeof raw !== "object") return empty();
    var pins = asPins(raw.pins);
    var recent = asRecent(raw.recent);
    var notes = asNotes(raw.notes);
    if (!pins || !recent || !notes) return empty();
    return { v: VER, pins: pins, recent: recent, notes: notes };
  }

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      return normalize(raw);
    } catch (e) {
      return empty();
    }
  }

  function save(state) {
    var next = normalize(state);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {}
    try { g.dispatchEvent(new CustomEvent("knks-ca-nhan", { detail: next })); } catch (e) {}
    return next;
  }

  function uid() {
    return "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function visibleFilter(ids, isHidden) {
    if (typeof isHidden !== "function") return ids;
    return ids.filter(function (id) { return !isHidden(id); });
  }

  var api = {
    KEY: KEY,
    APP: APP,
    VER: VER,
    RECENT_MAX: RECENT_MAX,
    load: load,
    save: save,
    pins: function () { return load().pins.slice(); },
    isPinned: function (id) { return load().pins.indexOf(id) >= 0; },
    togglePin: function (id) {
      if (!isId(id)) return load();
      var s = load();
      var i = s.pins.indexOf(id);
      if (i >= 0) s.pins.splice(i, 1);
      else s.pins.push(id);
      return save(s);
    },
    setPins: function (ids) {
      var s = load();
      s.pins = asPins(ids) || [];
      return save(s);
    },
    recent: function () { return load().recent.slice(); },
    touchRecent: function (id) {
      if (!isId(id)) return load();
      var s = load();
      s.recent = s.recent.filter(function (r) { return r.id !== id; });
      s.recent.unshift({ id: id, at: Date.now() });
      if (s.recent.length > RECENT_MAX) s.recent = s.recent.slice(0, RECENT_MAX);
      return save(s);
    },
    clearRecent: function () {
      var s = load();
      s.recent = [];
      return save(s);
    },
    notes: function () { return load().notes.slice(); },
    upsertNote: function (note) {
      var s = load();
      var id = note && note.id && isId(String(note.id)) ? String(note.id) : uid();
      var next = {
        id: id,
        title: String(note && note.title != null ? note.title : "").slice(0, 200),
        group: String(note && note.group != null ? note.group : "").slice(0, 40),
        body: String(note && note.body != null ? note.body : "").slice(0, 20000),
        pinned: !!(note && note.pinned),
        updatedAt: Date.now()
      };
      var found = false;
      s.notes = s.notes.map(function (n) {
        if (n.id !== id) return n;
        found = true;
        return next;
      });
      if (!found) s.notes.unshift(next);
      save(s);
      return next;
    },
    deleteNote: function (id) {
      var s = load();
      s.notes = s.notes.filter(function (n) { return n.id !== id; });
      return save(s);
    },
    toggleNotePin: function (id) {
      var s = load();
      s.notes = s.notes.map(function (n) {
        if (n.id !== id) return n;
        return { id: n.id, title: n.title, group: n.group, body: n.body, pinned: !n.pinned, updatedAt: Date.now() };
      });
      return save(s);
    },
    exportPayload: function () {
      var s = load();
      return {
        app: APP,
        v: VER,
        exportedAt: new Date().toISOString(),
        pins: s.pins.slice(),
        recent: s.recent.slice(),
        notes: s.notes.slice()
      };
    },
    validateImport: function (raw) {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        return { ok: false, error: "format" };
      }
      if (raw.app !== APP) return { ok: false, error: "app" };
      if (raw.v !== VER && raw.v !== 1) return { ok: false, error: "version" };
      var pins = asPins(raw.pins);
      var recent = asRecent(raw.recent);
      var notes = asNotes(raw.notes);
      if (!pins || !recent || !notes) return { ok: false, error: "fields" };
      return { ok: true, data: { v: VER, pins: pins, recent: recent, notes: notes } };
    },
    applyImport: function (raw) {
      var v = api.validateImport(raw);
      if (!v.ok) return v;
      save(v.data);
      return v;
    },
    visiblePins: function (isHidden) {
      return visibleFilter(load().pins, isHidden);
    }
  };

  g.KNKS_CA_NHAN = api;
})(typeof window !== "undefined" ? window : globalThis);
