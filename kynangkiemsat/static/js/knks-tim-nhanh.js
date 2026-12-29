/* Tìm kiếm nhanh toàn app — tải nguồn lớn khi người dùng mở ô tìm. */
(function (g) {
  "use strict";

  var LIMIT = 4;
  var opts = null;
  var ready = false;
  var loading = null;
  var docs = [];
  var expanded = {};
  var lastQ = "";

  function tr(k, vars) {
    if (opts && opts.tr) return opts.tr(k, vars);
    if (g.KNKS_I18N && KNKS_I18N.t) return KNKS_I18N.t(k, vars);
    return k;
  }
  function en() { return !!(g.KNKS_I18N && KNKS_I18N.isEn && KNKS_I18N.isEn()); }
  function fold(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/đ/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  function matchQ(hay, q) {
    if (!q) return false;
    var tokens = hay.split(" ").filter(Boolean);
    return q.split(" ").filter(Boolean).every(function (p) {
      if (/^\d+$/.test(p)) return tokens.indexOf(p) >= 0 || hay.indexOf(p) >= 0;
      if (p.length <= 3) return tokens.indexOf(p) >= 0 || tokens.some(function (t) { return t.indexOf(p) === 0; });
      return hay.indexOf(p) >= 0;
    });
  }
  function tx(s) {
    if (!s) return "";
    if (!en() || !g.KNKS_I18N || !KNKS_I18N.translate) return s;
    return KNKS_I18N.translate(s) || s;
  }
  function loadScript(src) {
    return new Promise(function (resolve) {
      if (document.querySelector('script[src="' + src + '"]')) { resolve(); return; }
      var el = document.createElement("script");
      el.src = src;
      el.async = false;
      el.onload = function () { resolve(); };
      el.onerror = function () { resolve(); };
      document.head.appendChild(el);
    });
  }
  function loadLibrary() {
    return new Promise(function (resolve) {
      var frame = document.getElementById("qs-vb-store");
      if (!frame) {
        frame = document.createElement("iframe");
        frame.id = "qs-vb-store";
        frame.title = "library";
        frame.hidden = true;
        frame.setAttribute("aria-hidden", "true");
        frame.src = "Tool/CoSoVanBanPhapLuat/index.html";
        document.body.appendChild(frame);
      }
      var tries = 0;
      function read() {
        try {
          var w = frame.contentWindow;
          if (w && w.VanBanPl && w.VanBanPl.DOCS && w.VanBanPl.DOCS.length) {
            docs = w.VanBanPl.DOCS.slice();
            resolve();
            return true;
          }
        } catch (e) {}
        return false;
      }
      if (read()) return;
      frame.addEventListener("load", function onLoad() {
        if (read()) frame.removeEventListener("load", onLoad);
      });
      var timer = setInterval(function () {
        tries++;
        if (read() || tries > 60) {
          clearInterval(timer);
          resolve();
        }
      }, 120);
    });
  }
  function ensureSources() {
    if (ready) return Promise.resolve();
    if (loading) return loading;
    loading = Promise.all([
      loadScript("Tool/TraCuuLinhVuc/muc-luc.js"),
      loadScript("Tool/TuDienThuatNgu/tu-dien-data.js"),
      loadScript("Tool/KiemSatAnHs/binh-luan-muc-luc.js"),
      loadLibrary(),
      en() ? loadScript("i18n/pack-vbpl.js") : Promise.resolve(),
      en() ? loadScript("i18n/pack-binh-luan.js") : Promise.resolve()
    ]).then(function () { ready = true; });
    return loading;
  }

  function visibleTools() {
    var list = (opts && opts.tools) || [];
    return list.filter(function (t) { return t && !t.hidden; });
  }
  function toolTitle(t) {
    if (opts && opts.toolText) return opts.toolText(t, "title");
    return t.title;
  }
  function toolDesc(t) {
    if (opts && opts.toolText) return opts.toolText(t, "desc");
    return t.desc || "";
  }

  function searchTools(q) {
    return visibleTools().filter(function (t) {
      return matchQ(fold([t.id, t.title, t.desc, toolTitle(t), toolDesc(t), t.badge].join(" ")), q);
    }).map(function (t) {
      return { group: "tools", title: toolTitle(t), sub: toolDesc(t), open: { tool: t.id } };
    });
  }
  function searchDocs(q) {
    return docs.filter(function (d) {
      return matchQ(fold([d.soHieu, d.tenVanBan, d.loai, d.trichYeu, d.mang].join(" ")), q);
    }).map(function (d) {
      var title = (d.soHieu ? d.soHieu + " — " : "") + (d.tenVanBan || "");
      return {
        group: "docs",
        title: en() ? tx(title) : title,
        sub: en() ? tx(d.loai || "") : (d.loai || ""),
        open: { tool: "co-so-van-ban-pl", extra: "open=vb:" + d.id }
      };
    });
  }
  function searchLinhVuc(q) {
    var cat = g.KNKS_TRA_CUU;
    if (!cat) return [];
    var out = [];
    (cat.toi || []).forEach(function (t) {
      var hay = fold([t.dieu, t.ten, t.tenEn, t.keys, "dieu " + t.dieu].join(" "));
      if (!matchQ(hay, q)) return;
      out.push({
        group: "linhvuc",
        title: (en() ? "Article " : "Điều ") + t.dieu + " — " + (en() ? (t.tenEn || t.ten) : t.ten),
        sub: tr("qs.groupLinhVuc"),
        open: { tool: "tra-cuu-linh-vuc", extra: "id=" + encodeURIComponent(t.id) }
      });
    });
    (cat.tranhChap || []).forEach(function (t) {
      var hay = fold([t.ten, t.tenEn, t.keys, (t.kw || []).join(" ")].join(" "));
      if (!matchQ(hay, q)) return;
      out.push({
        group: "linhvuc",
        title: en() ? (t.tenEn || t.ten) : t.ten,
        sub: tr("qs.groupLinhVuc"),
        open: { tool: "tra-cuu-linh-vuc", extra: "id=" + encodeURIComponent(t.id) }
      });
    });
    return out;
  }
  function searchTuDien(q) {
    var data = g.KNKS_TU_DIEN;
    if (!data) return [];
    return (data.muc || []).filter(function (item) {
      return matchQ(fold([item.abbr, item.abbrEn, item.ten, item.tenEn, item.keys, item.giai, item.giaiEn].join(" ")), q);
    }).map(function (item) {
      var abbr = item.abbr || "";
      var ten = en() ? (item.tenEn || item.ten) : item.ten;
      return {
        group: "tudien",
        title: (abbr ? abbr + " — " : "") + ten,
        sub: tr("qs.groupTuDien"),
        open: { tool: "tu-dien-thuat-ngu", extra: "id=" + encodeURIComponent(item.id) }
      };
    });
  }
  function searchBinhLuan(q) {
    var data = g.KNKS_BINH_LUAN;
    if (!data) return [];
    var out = [];
    (data.chuong || []).forEach(function (ch) {
      (ch.dieu || []).forEach(function (a) {
        var hay = fold([a.dieu, a.ten, ch.ten, "dieu " + a.dieu].join(" "));
        if (!matchQ(hay, q)) return;
        out.push({
          group: "binhluan",
          title: (en() ? "Article " : "Điều ") + a.dieu + " — " + tx(a.ten),
          sub: tr("qs.groupBinhLuan"),
          open: { tool: "kiem-sat-an-hs", extra: "tab=binhluan&dieu=" + a.dieu }
        });
      });
    });
    return out;
  }

  function groupsOf(q) {
    return [
      { id: "tools", label: tr("qs.groupTools"), items: searchTools(q) },
      { id: "docs", label: tr("qs.groupDocs"), items: searchDocs(q) },
      { id: "linhvuc", label: tr("qs.groupLinhVuc"), items: searchLinhVuc(q) },
      { id: "tudien", label: tr("qs.groupTuDien"), items: searchTuDien(q) },
      { id: "binhluan", label: tr("qs.groupBinhLuan"), items: searchBinhLuan(q) }
    ];
  }

  function panel() { return document.getElementById("qs-panel"); }
  function input() { return document.getElementById("qs-q"); }

  function render(q) {
    var box = panel();
    if (!box) return;
    lastQ = q;
    if (!q) {
      box.classList.remove("open");
      box.innerHTML = "";
      return;
    }
    box.classList.add("open");
    if (!ready) {
      box.innerHTML = '<p class="qs-status">' + tr("qs.loading") + "</p>";
      return;
    }
    var html = "";
    var any = false;
    groupsOf(q).forEach(function (g) {
      if (!g.items.length) return;
      any = true;
      var showAll = !!expanded[g.id];
      var list = showAll ? g.items : g.items.slice(0, LIMIT);
      html += '<section class="qs-group" data-qs-group="' + g.id + '"><h3>' + g.label + " · " + g.items.length + "</h3>";
      list.forEach(function (it, idx) {
        html += '<button type="button" class="qs-item" data-qs-open="' + g.id + ":" + idx + '">';
        html += "<strong>" + escapeHtml(it.title) + "</strong>";
        if (it.sub) html += "<span>" + escapeHtml(it.sub) + "</span>";
        html += "</button>";
      });
      if (!showAll && g.items.length > LIMIT) {
        html += '<button type="button" class="qs-more" data-qs-more="' + g.id + '">' + tr("qs.more") + "</button>";
      }
      html += "</section>";
    });
    if (!any) html = '<p class="qs-status">' + tr("qs.empty") + "</p>";
    box.innerHTML = html;
    box._groups = groupsOf(q);
  }

  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function runSearch() {
    var qEl = input();
    var q = fold(qEl && qEl.value);
    var clear = document.getElementById("qs-clear");
    var closeBtn = document.getElementById("qs-close");
    if (clear) clear.hidden = !(qEl && qEl.value);
    if (closeBtn) closeBtn.hidden = !(qEl && qEl.value);
    if (!q) { render(""); return; }
    render(q);
    ensureSources().then(function () {
      if (fold(input() && input().value) === q) render(q);
    });
  }

  function openHit(hit) {
    if (!hit || !opts || !opts.openTool) return;
    closePanel(true);
    opts.openTool(hit.open.tool, hit.open.extra || "");
  }

  function closePanel(clear) {
    var box = panel();
    var qEl = input();
    if (box) { box.classList.remove("open"); box.innerHTML = ""; }
    if (clear && qEl) qEl.value = "";
    var clr = document.getElementById("qs-clear");
    var closeBtn = document.getElementById("qs-close");
    if (clr) clr.hidden = true;
    if (closeBtn) closeBtn.hidden = true;
    expanded = {};
  }

  function focusSearch() {
    var qEl = input();
    if (!qEl) return;
    qEl.focus();
    qEl.select();
    ensureSources();
    if (qEl.value) runSearch();
  }

  function bind() {
    var qEl = input();
    if (!qEl || qEl._qsBound) return;
    qEl._qsBound = true;
    qEl.addEventListener("focus", function () { ensureSources(); if (qEl.value) runSearch(); });
    qEl.addEventListener("input", runSearch);
    document.getElementById("qs-clear").addEventListener("click", function () {
      qEl.value = "";
      closePanel(false);
      qEl.focus();
    });
    document.getElementById("qs-close").addEventListener("click", function () { closePanel(true); });
    panel().addEventListener("click", function (e) {
      var more = e.target.closest("[data-qs-more]");
      if (more) {
        e.preventDefault();
        e.stopPropagation();
        expanded[more.getAttribute("data-qs-more")] = true;
        render(fold(qEl.value));
        return;
      }
      var btn = e.target.closest("[data-qs-open]");
      if (!btn) return;
      var parts = btn.getAttribute("data-qs-open").split(":");
      var gid = parts[0];
      var idx = Number(parts[1]);
      var groups = panel()._groups || [];
      var g = groups.filter(function (x) { return x.id === gid; })[0];
      if (!g) return;
      var showAll = !!expanded[gid];
      var list = showAll ? g.items : g.items.slice(0, LIMIT);
      openHit(list[idx]);
    });
    document.addEventListener("click", function (e) {
      var wrap = document.getElementById("qs-wrap");
      if (!wrap) return;
      var path = typeof e.composedPath === "function" ? e.composedPath() : [];
      if (path.indexOf(wrap) >= 0 || wrap.contains(e.target)) return;
      closePanel(false);
    });
  }

  function onKey(e) {
    var dash = document.getElementById("dashboard-page");
    var dashOn = dash && dash.classList.contains("visible-layout");
    var inTool = document.getElementById("os-workspace") && document.getElementById("os-workspace").classList.contains("visible");
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k") {
      if (!dashOn || inTool) return;
      e.preventDefault();
      focusSearch();
      return;
    }
    if (e.key === "/" && dashOn && !inTool) {
      var tag = (e.target && e.target.tagName) || "";
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable)) return;
      e.preventDefault();
      focusSearch();
      return;
    }
    if (e.key === "Escape") {
      var box = panel();
      if (box && box.classList.contains("open")) {
        e.preventDefault();
        e.stopPropagation();
        closePanel(true);
      }
    }
  }

  g.KNKS_TIM = {
    init: function (o) {
      opts = o || {};
      bind();
      document.addEventListener("keydown", onKey, true);
    },
    refresh: function () { if (input() && input().value) runSearch(); },
    close: closePanel,
    isOpen: function () {
      var box = panel();
      return !!(box && box.classList.contains("open"));
    },
    fold: fold
  };
})(window);
