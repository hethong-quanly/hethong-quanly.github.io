(function () {
  "use strict";
  var DATA = window.KNKS_HDSD;
  if (!DATA) return;

  function en() { return !!(window.KNKS_I18N && KNKS_I18N.isEn && KNKS_I18N.isEn()); }
  function L(pair) {
    if (!pair) return "";
    if (typeof pair === "string") return pair;
    return en() ? (pair.en || pair.vi || "") : (pair.vi || "");
  }
  function fold(s) {
    return String(s || "").toLowerCase().replace(/đ/g, "d").normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function toolById(id) {
    return (DATA.tools || []).filter(function (t) { return t.id === id; })[0] || null;
  }
  function ui(vi, eng) { return en() ? eng : vi; }

  function pairText(pair) {
    if (!pair) return "";
    if (typeof pair === "string") return pair;
    return [pair.vi || "", pair.en || ""].join(" ");
  }
  function blockSearch(ch, b) {
    var stepsVi = (b.steps && b.steps.vi) || [];
    var stepsEn = (b.steps && b.steps.en) || [];
    return fold([
      pairText(ch.title), pairText(ch.lead),
      pairText(b.title), pairText(b.purpose), pairText(b.tip),
      stepsVi.join(" "), stepsEn.join(" ")
    ].join(" "));
  }
  function chapterSearch(ch) {
    return fold(pairText(ch.title) + " " + pairText(ch.lead));
  }

  function renderToc() {
    var nav = document.getElementById("tocNav");
    var html = "";
    DATA.chapters.forEach(function (ch) {
      html += '<a href="#' + ch.id + '" data-toc="' + ch.id + '">' + esc(L(ch.title)) + "</a>";
      (ch.blocks || []).forEach(function (b) {
        html += '<a class="sub" href="#' + b.id + '" data-toc="' + b.id + '">' + esc(L(b.title)) + "</a>";
      });
    });
    nav.innerHTML = html;
  }

  function catalogTable() {
    var rows = (DATA.tools || []).filter(function (t) { return t.id !== "tro-ly-ao"; });
    var html = '<div class="hd-table-wrap"><table class="hd-table"><thead><tr><th>' +
      esc(ui("Công cụ", "Tool")) + "</th><th>" + esc(ui("Tệp mở", "File")) +
      "</th></tr></thead><tbody>";
    rows.forEach(function (t) {
      html += "<tr><td>" + esc(en() ? t.en : t.vi) + "</td><td>" + esc(t.href.replace("../../", "")) + "</td></tr>";
    });
    html += "</tbody></table></div>";
    return html;
  }

  function renderContent() {
    var box = document.getElementById("hdContent");
    var html = "";
    DATA.chapters.forEach(function (ch) {
      html += '<section class="hd-sec" id="' + ch.id + '" data-search="' + esc(chapterSearch(ch)) + '">';
      html += "<h2>" + esc(L(ch.title)) + "</h2><p>" + esc(L(ch.lead)) + "</p>";
      if (ch.id === "cong-cu") {
        html += '<p class="hd-label">' + esc(ui("Danh mục công cụ đang hiện trên trang chủ", "Tools currently shown on the home page")) + "</p>";
        html += catalogTable();
      }
      (ch.blocks || []).forEach(function (b) {
        var tool = b.toolId ? toolById(b.toolId) : null;
        var href = b.href || (tool && tool.href) || "";
        var steps = (b.steps && (en() ? b.steps.en : b.steps.vi)) || [];
        html += '<article class="hd-block" id="' + b.id + '" data-search="' + esc(blockSearch(ch, b)) + '">';
        html += "<h3>" + esc(L(b.title)) + "</h3>";
        html += '<p class="hd-label">' + esc(ui("Công dụng", "Purpose")) + "</p><p>" + esc(L(b.purpose)) + "</p>";
        html += '<p class="hd-label">' + esc(ui("Cách thao tác", "Steps")) + "</p><ol>";
        steps.forEach(function (s) { html += "<li>" + esc(s) + "</li>"; });
        html += "</ol>";
        if (b.tip) html += '<p class="hd-tip"><strong>' + esc(ui("Mẹo dùng nhanh", "Quick tip")) + ":</strong> " + esc(L(b.tip)) + "</p>";
        if (href) {
          var label = b.openLabel ? L(b.openLabel) : ui("Mở công cụ", "Open tool");
          html += '<a class="hd-open" href="' + esc(href) + '" data-open-tool="' + esc(b.toolId || "") + '" data-open-href="' + esc(href) + '">' + esc(label) + "</a>";
        }
        html += "</article>";
      });
      html += "</section>";
    });
    box.innerHTML = html;
  }

  function clearMarks(root) {
    root.querySelectorAll("mark.hd-hit").forEach(function (m) {
      var t = document.createTextNode(m.textContent);
      m.parentNode.replaceChild(t, m);
      t.parentNode.normalize();
    });
  }

  function markText(root, q) {
    if (!q) return;
    var tokens = q.split(" ").filter(Boolean);
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var raw = node.nodeValue;
      var folded = fold(raw);
      if (!folded) return;
      var hit = tokens.some(function (tok) { return folded.indexOf(tok) >= 0; });
      if (!hit) return;
      var html = esc(raw);
      tokens.forEach(function (tok) {
        if (tok.length < 2) return;
        var re = new RegExp("(" + tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
        html = html.replace(re, "<mark class=\"hd-hit\">$1</mark>");
      });
      if (html !== esc(raw)) {
        var span = document.createElement("span");
        span.innerHTML = html;
        node.parentNode.replaceChild(span, node);
      }
    });
  }

  function applySearch() {
    var qEl = document.getElementById("hdQ");
    var q = fold(qEl.value);
    var empty = document.getElementById("hdEmpty");
    var status = document.getElementById("hdStatus");
    var shown = 0;
    document.querySelectorAll(".hd-sec").forEach(function (sec) {
      clearMarks(sec);
      var any = false;
      sec.querySelectorAll(".hd-block").forEach(function (bl) {
        var ok = !q || (bl.getAttribute("data-search") || "").indexOf(q) >= 0 ||
          q.split(" ").every(function (tok) { return (bl.getAttribute("data-search") || "").indexOf(tok) >= 0; });
        bl.classList.toggle("is-dim", !ok);
        if (ok) { any = true; shown++; if (q) markText(bl, q); }
      });
      var chapOk = !q || any || (sec.getAttribute("data-search") || "").indexOf(q) >= 0;
      sec.classList.toggle("is-dim", !chapOk);
    });
    empty.hidden = !(q && shown === 0);
    if (q) {
      status.hidden = false;
      status.textContent = en()
        ? (shown + " matching section" + (shown === 1 ? "" : "s"))
        : (shown + " mục khớp");
    } else {
      status.hidden = true;
    }
  }

  function openHref(href, toolId) {
    try {
      if (toolId && window.parent && window.parent !== window && typeof window.parent.openTool === "function") {
        window.parent.openTool(toolId);
        return;
      }
    } catch (e) {}
    location.href = href;
  }

  function bind() {
    document.getElementById("btnPrint").addEventListener("click", function () { window.print(); });
    document.getElementById("tocToggle").addEventListener("click", function () {
      var toc = document.getElementById("hdToc");
      var open = toc.classList.toggle("open");
      this.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.getElementById("tocNav").addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      document.getElementById("hdToc").classList.remove("open");
    });
    document.getElementById("hdQ").addEventListener("input", applySearch);
    document.getElementById("hdContent").addEventListener("click", function (e) {
      var a = e.target.closest("[data-open-href]");
      if (!a) return;
      e.preventDefault();
      openHref(a.getAttribute("data-open-href"), a.getAttribute("data-open-tool"));
    });
  }

  function paint() {
    renderToc();
    renderContent();
    applySearch();
  }

  function start() {
    bind();
    var tries = 0;
    (function waitI18n() {
      if (window.KNKS_I18N || tries > 40) { paint(); return; }
      tries++;
      setTimeout(waitI18n, 50);
    })();
    window.addEventListener("knks-lang", paint);
    window.addEventListener("knks-i18n", paint);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
