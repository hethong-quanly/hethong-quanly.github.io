/* So sánh hai văn bản trên trình duyệt: đọc .docx/.pdf/.txt/.md bằng thư viện sẵn có. */
(function () {
  "use strict";

  var C = window.CongCu;
  var $ = function (id) { return document.getElementById(id); };
  var MAX_BYTES = 20 * 1024 * 1024;
  var MAX_LINES = 8000;
  var CONTEXT = 2;
  var W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";

  var state = {
    nameA: "",
    nameB: "",
    rows: [],
    stats: null,
    diffs: [],
    nav: -1
  };

  function t(key, vars) {
    if (window.KNKS_I18N && KNKS_I18N.t) return KNKS_I18N.t(key, vars);
    return key;
  }
  function isEn() {
    return window.KNKS_I18N && KNKS_I18N.isEn && KNKS_I18N.isEn();
  }
  function esc(s) { return C.esc(s); }

  function showErr(msg) {
    var box = $("errBox");
    if (!msg) { box.hidden = true; box.textContent = ""; return; }
    box.hidden = false;
    box.textContent = msg;
  }
  function showStatus(msg) {
    var el = $("status");
    if (!msg) { el.hidden = true; el.textContent = ""; return; }
    el.hidden = false;
    el.textContent = msg;
  }

  function splitLines(text) {
    return String(text || "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  }

  function normKey(s, opt) {
    var x = String(s == null ? "" : s);
    if (opt.ignoreWs) x = x.replace(/\s+/g, " ").trim();
    if (opt.ignoreCase) x = x.toLocaleLowerCase("vi");
    return x;
  }

  function tokenizeWords(line) {
    return String(line || "").match(/\s+|[^\s]+/g) || [];
  }

  /* Myers O(ND) diff trên hai dãy. */
  function myers(a, b, eq) {
    var n = a.length, m = b.length;
    if (!n && !m) return [];
    if (!n) {
      var onlyB = [];
      for (var j0 = 0; j0 < m; j0++) onlyB.push({ t: "ins", j: j0 });
      return onlyB;
    }
    if (!m) {
      var onlyA = [];
      for (var i0 = 0; i0 < n; i0++) onlyA.push({ t: "del", i: i0 });
      return onlyA;
    }
    var max = n + m;
    var off = max;
    var v = new Int32Array(2 * max + 1);
    var trace = [];
    v[off + 1] = 0;
    var d, k, x, y, found = -1;
    for (d = 0; d <= max; d++) {
      trace.push(v.slice());
      for (k = -d; k <= d; k += 2) {
        if (k === -d || (k !== d && v[off + k - 1] < v[off + k + 1])) x = v[off + k + 1];
        else x = v[off + k - 1] + 1;
        y = x - k;
        while (x < n && y < m && eq(a[x], b[y])) { x++; y++; }
        v[off + k] = x;
        if (x >= n && y >= m) { found = d; break; }
      }
      if (found >= 0) break;
    }
    var ops = [];
    x = n; y = m;
    for (d = found; d > 0; d--) {
      var vd = trace[d];
      k = x - y;
      var prevK;
      if (k === -d || (k !== d && vd[off + k - 1] < vd[off + k + 1])) prevK = k + 1;
      else prevK = k - 1;
      var prevX = vd[off + prevK];
      var prevY = prevX - prevK;
      while (x > prevX && y > prevY) {
        ops.push({ t: "eq", i: x - 1, j: y - 1 });
        x--; y--;
      }
      if (x === prevX) { ops.push({ t: "ins", j: y - 1 }); y--; }
      else { ops.push({ t: "del", i: x - 1 }); x--; }
    }
    while (x > 0 && y > 0) {
      ops.push({ t: "eq", i: x - 1, j: y - 1 });
      x--; y--;
    }
    while (x > 0) { x--; ops.push({ t: "del", i: x }); }
    while (y > 0) { y--; ops.push({ t: "ins", j: y }); }
    ops.reverse();
    return ops;
  }

  function wordHtml(aLine, bLine, opt) {
    var ta = tokenizeWords(aLine);
    var tb = tokenizeWords(bLine);
    var ka = ta.map(function (w) { return normKey(w, opt); });
    var kb = tb.map(function (w) { return normKey(w, opt); });
    var ops = myers(ka, kb, function (x, y) { return x === y; });
    var left = "", right = "";
    ops.forEach(function (op) {
      if (op.t === "eq") {
        left += esc(ta[op.i]);
        right += esc(tb[op.j]);
      } else if (op.t === "del") {
        left += '<mark class="del">' + esc(ta[op.i]) + "</mark>";
      } else {
        right += '<mark class="add">' + esc(tb[op.j]) + "</mark>";
      }
    });
    return { left: left || "&nbsp;", right: right || "&nbsp;" };
  }

  function options() {
    return {
      word: $("granWord").checked,
      ignoreWs: $("optWs").checked,
      ignoreCase: $("optCase").checked,
      onlyDiff: $("filterDiff").checked,
      unified: $("viewUni").checked
    };
  }

  function buildRows(textA, textB, opt) {
    var linesA = splitLines(textA);
    var linesB = splitLines(textB);
    if (linesA.length > MAX_LINES || linesB.length > MAX_LINES) {
      throw new Error(t("cmp.errLines", { n: MAX_LINES }));
    }
    var keysA = linesA.map(function (ln) { return normKey(ln, opt); });
    var keysB = linesB.map(function (ln) { return normKey(ln, opt); });
    var ops = myers(keysA, keysB, function (x, y) { return x === y; });
    var rows = [];
    var i = 0;
    while (i < ops.length) {
      var op = ops[i];
      if (op.t === "eq") {
        rows.push({ kind: "eq", a: linesA[op.i], b: linesB[op.j], ia: op.i + 1, ib: op.j + 1 });
        i++;
        continue;
      }
      var dels = [], ins = [];
      while (i < ops.length && ops[i].t !== "eq") {
        if (ops[i].t === "del") dels.push(ops[i]);
        else ins.push(ops[i]);
        i++;
      }
      var n = Math.max(dels.length, ins.length);
      for (var k = 0; k < n; k++) {
        var d = dels[k], s = ins[k];
        if (d && s) {
          rows.push({
            kind: "chg",
            a: linesA[d.i],
            b: linesB[s.j],
            ia: d.i + 1,
            ib: s.j + 1
          });
        } else if (d) {
          rows.push({ kind: "del", a: linesA[d.i], b: "", ia: d.i + 1, ib: "" });
        } else {
          rows.push({ kind: "add", a: "", b: linesB[s.j], ia: "", ib: s.j + 1 });
        }
      }
    }
    var same = 0, added = 0, deleted = 0, changed = 0;
    rows.forEach(function (r) {
      if (r.kind === "eq") same++;
      else if (r.kind === "add") added++;
      else if (r.kind === "del") deleted++;
      else changed++;
    });
    var denom = linesA.length + linesB.length;
    var sim = denom ? Math.round((2000 * same) / denom) / 10 : 100;
    return {
      rows: rows,
      stats: {
        same: same,
        added: added,
        deleted: deleted,
        changed: changed,
        sim: sim,
        linesA: linesA.length,
        linesB: linesB.length
      }
    };
  }

  function visibleRows(rows, onlyDiff) {
    if (!onlyDiff) return rows.map(function (r, idx) { return { row: r, idx: idx, gap: false }; });
    var keep = {};
    rows.forEach(function (r, idx) {
      if (r.kind === "eq") return;
      for (var d = -CONTEXT; d <= CONTEXT; d++) {
        var j = idx + d;
        if (j >= 0 && j < rows.length) keep[j] = 1;
      }
    });
    var out = [];
    var last = -2;
    rows.forEach(function (r, idx) {
      if (!keep[idx]) return;
      if (last >= 0 && idx > last + 1) out.push({ gap: true, idx: idx });
      out.push({ row: r, idx: idx, gap: false });
      last = idx;
    });
    return out;
  }

  function cellHtml(row, side, opt) {
    if (row.kind === "eq") return esc(side === "a" ? row.a : row.b) || "&nbsp;";
    if (row.kind === "chg" && opt.word) {
      var w = wordHtml(row.a, row.b, opt);
      return side === "a" ? w.left : w.right;
    }
    if (side === "a") {
      if (row.kind === "add") return "&nbsp;";
      if (row.kind === "del" || row.kind === "chg") return '<mark class="del">' + (esc(row.a) || "&nbsp;") + "</mark>";
    } else {
      if (row.kind === "del") return "&nbsp;";
      if (row.kind === "add" || row.kind === "chg") return '<mark class="add">' + (esc(row.b) || "&nbsp;") + "</mark>";
    }
    return "&nbsp;";
  }

  function renderStats(st) {
    $("stats").innerHTML =
      '<div class="stat"><b>' + st.same + "</b><span>" + esc(t("cmp.stSame")) + "</span></div>" +
      '<div class="stat"><b>' + st.added + "</b><span>" + esc(t("cmp.stAdd")) + "</span></div>" +
      '<div class="stat"><b>' + st.deleted + "</b><span>" + esc(t("cmp.stDel")) + "</span></div>" +
      '<div class="stat"><b>' + st.changed + "</b><span>" + esc(t("cmp.stChg")) + "</span></div>" +
      '<div class="stat"><b>' + st.sim + "%</b><span>" + esc(t("cmp.stSim")) + "</span></div>";
  }

  function renderReport() {
    var opt = options();
    var vis = visibleRows(state.rows, opt.onlyDiff);
    var html = "";
    if (opt.unified) {
      html += '<table class="diff-table unified"><thead><tr><th></th><th>' + esc(t("cmp.colUni")) + "</th></tr></thead><tbody>";
      vis.forEach(function (item) {
        if (item.gap) {
          html += '<tr class="gap"><td colspan="2">' + esc(t("cmp.gap")) + "</td></tr>";
          return;
        }
        var r = item.row;
        var mark = r.kind === "eq" ? " " : r.kind === "add" ? "+" : r.kind === "del" ? "−" : "~";
        var body;
        if (r.kind === "eq") body = esc(r.a) || "&nbsp;";
        else if (r.kind === "del") body = '<mark class="del">' + (esc(r.a) || "&nbsp;") + "</mark>";
        else if (r.kind === "add") body = '<mark class="add">' + (esc(r.b) || "&nbsp;") + "</mark>";
        else if (opt.word) {
          var w = wordHtml(r.a, r.b, opt);
          body = w.left + "<br>" + w.right;
        } else {
          body = '<mark class="del">' + (esc(r.a) || "&nbsp;") + "</mark><br><mark class=\"add\">" + (esc(r.b) || "&nbsp;") + "</mark>";
        }
        html += '<tr class="' + r.kind + '" data-i="' + item.idx + '"><td class="ln"><span class="uni-mark">' + mark + "</span></td><td>" + body + "</td></tr>";
      });
      html += "</tbody></table>";
    } else {
      html += '<table class="diff-table split-wide"><thead><tr><th></th><th>' + esc(t("cmp.colA")) + "</th><th></th><th>" + esc(t("cmp.colB")) + "</th></tr></thead><tbody>";
      vis.forEach(function (item) {
        if (item.gap) {
          html += '<tr class="gap"><td colspan="4">' + esc(t("cmp.gap")) + "</td></tr>";
          return;
        }
        var r = item.row;
        html += '<tr class="' + r.kind + '" data-i="' + item.idx + '"><td class="ln">' + (r.ia || "") + "</td><td>" + cellHtml(r, "a", opt) +
          '</td><td class="ln">' + (r.ib || "") + "</td><td>" + cellHtml(r, "b", opt) + "</td></tr>";
      });
      html += "</tbody></table>";
      html += '<div class="split-stack">';
      vis.forEach(function (item) {
        if (item.gap) {
          html += '<p class="muted" style="text-align:center;padding:8px">' + esc(t("cmp.gap")) + "</p>";
          return;
        }
        var r = item.row;
        html += '<table class="diff-table" data-i="' + item.idx + '"><tbody>';
        html += '<tr class="' + r.kind + '"><td class="ln">A ' + (r.ia || "·") + "</td><td>" + cellHtml(r, "a", opt) + "</td></tr>";
        html += '<tr class="' + r.kind + '"><td class="ln">B ' + (r.ib || "·") + "</td><td>" + cellHtml(r, "b", opt) + "</td></tr>";
        html += "</tbody></table>";
      });
      html += "</div>";
    }
    $("report").innerHTML = html;
    state.diffs = [];
    state.rows.forEach(function (r, idx) { if (r.kind !== "eq") state.diffs.push(idx); });
    if (state.nav >= state.diffs.length) state.nav = state.diffs.length ? 0 : -1;
    paintNav();
  }

  function isShown(el) {
    if (!el) return false;
    var rects = el.getClientRects();
    return rects.length > 0 && (rects[0].width > 0 || rects[0].height > 0);
  }

  function visibleHit(want) {
    var nodes = $("report").querySelectorAll('[data-i="' + want + '"]');
    for (var i = 0; i < nodes.length; i++) {
      if (isShown(nodes[i])) return nodes[i];
    }
    return null;
  }

  function paintNav() {
    var n = state.diffs.length;
    $("navPos").textContent = n ? t("cmp.navPos", { i: Math.max(state.nav, 0) + (state.nav < 0 ? 0 : 1), n: n }) : t("cmp.navNone");
    var nodes = $("report").querySelectorAll("[data-i]");
    for (var i = 0; i < nodes.length; i++) nodes[i].classList.remove("cur");
    if (state.nav < 0 || !n) return;
    var hit = visibleHit(String(state.diffs[state.nav]));
    if (hit) {
      hit.classList.add("cur");
      hit.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }

  function summaryText() {
    var st = state.stats;
    if (!st) return "";
    var lines = [
      t("cmp.sumTitle"),
      t("cmp.docA") + ": " + (state.nameA || t("cmp.pasted")),
      t("cmp.docB") + ": " + (state.nameB || t("cmp.pasted")),
      t("cmp.stSame") + ": " + st.same,
      t("cmp.stAdd") + ": " + st.added,
      t("cmp.stDel") + ": " + st.deleted,
      t("cmp.stChg") + ": " + st.changed,
      t("cmp.stSim") + ": " + st.sim + "%"
    ];
    state.rows.forEach(function (r, idx) {
      if (r.kind === "eq") return;
      var tag = r.kind === "add" ? t("cmp.lgAdd") : r.kind === "del" ? t("cmp.lgDel") : t("cmp.lgChg");
      lines.push((idx + 1) + ". [" + tag + "] A: " + (r.a || "—") + " | B: " + (r.b || "—"));
    });
    return lines.join("\n");
  }

  function exportTableHtml() {
    var opt = options();
    var vis = visibleRows(state.rows, opt.onlyDiff);
    var html = "";
    if (opt.unified) {
      html += "<table class=\"diff-table unified\"><thead><tr><th></th><th>" + esc(t("cmp.colUni")) + "</th></tr></thead><tbody>";
      vis.forEach(function (item) {
        if (item.gap) {
          html += "<tr class=\"gap\"><td colspan=\"2\">" + esc(t("cmp.gap")) + "</td></tr>";
          return;
        }
        var r = item.row;
        var mark = r.kind === "eq" ? " " : r.kind === "add" ? "+" : r.kind === "del" ? "−" : "~";
        var body;
        if (r.kind === "eq") body = esc(r.a) || "&nbsp;";
        else if (r.kind === "del") body = "<mark class=\"del\">" + (esc(r.a) || "&nbsp;") + "</mark>";
        else if (r.kind === "add") body = "<mark class=\"add\">" + (esc(r.b) || "&nbsp;") + "</mark>";
        else if (opt.word) {
          var w = wordHtml(r.a, r.b, opt);
          body = w.left + "<br>" + w.right;
        } else {
          body = "<mark class=\"del\">" + (esc(r.a) || "&nbsp;") + "</mark><br><mark class=\"add\">" + (esc(r.b) || "&nbsp;") + "</mark>";
        }
        html += "<tr class=\"" + r.kind + "\"><td class=\"ln\"><span class=\"uni-mark\">" + mark + "</span></td><td>" + body + "</td></tr>";
      });
      html += "</tbody></table>";
    } else {
      html += "<table class=\"diff-table split-export\"><thead><tr><th></th><th>" + esc(t("cmp.colA")) + "</th><th></th><th>" + esc(t("cmp.colB")) + "</th></tr></thead><tbody>";
      vis.forEach(function (item) {
        if (item.gap) {
          html += "<tr class=\"gap\"><td colspan=\"4\">" + esc(t("cmp.gap")) + "</td></tr>";
          return;
        }
        var r = item.row;
        html += "<tr class=\"" + r.kind + "\"><td class=\"ln\">" + (r.ia || "") + "</td><td>" + cellHtml(r, "a", opt) +
          "</td><td class=\"ln\">" + (r.ib || "") + "</td><td>" + cellHtml(r, "b", opt) + "</td></tr>";
      });
      html += "</tbody></table>";
    }
    return html;
  }

  function reportHtmlDoc() {
    var st = state.stats || { same: 0, added: 0, deleted: 0, changed: 0, sim: 0 };
    var title = t("cmp.reportTitle");
    return "<!DOCTYPE html><html lang=\"" + (isEn() ? "en" : "vi") + "\"><head><meta charset=\"UTF-8\">" +
      "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
      "<title>" + esc(title) + "</title><style>" +
      "body{font-family:'Times New Roman',Times,serif;margin:24px;color:#111;background:#fff}" +
      "h1{font-family:Arial,sans-serif;font-size:20px;margin:0 0 12px}" +
      "table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.45}" +
      "td,th{border:1px solid #cbd5e1;padding:4px 8px;vertical-align:top;white-space:pre-wrap;word-break:break-word}" +
      "th{background:#0c2340;color:#fff;font-family:Arial,sans-serif;font-size:12px;text-align:left}" +
      "td.ln{width:42px;color:#64748b;font-family:Consolas,monospace;font-size:11px;text-align:right}" +
      "tr.add td{background:#dcfce7}tr.del td{background:#fee2e2}tr.chg td{background:#fef3c7}" +
      "tr.gap td{background:#f1f5f9;color:#64748b;text-align:center;font-family:Arial,sans-serif;font-size:12px}" +
      "mark.add{background:#86efac;color:inherit}mark.del{background:#fca5a5;color:inherit;text-decoration:line-through}" +
      ".meta{font-family:Arial,sans-serif;font-size:13px;margin-bottom:12px;line-height:1.5}" +
      "@media print{body{margin:12px}table{page-break-inside:auto}tr{page-break-inside:avoid}}" +
      "</style></head><body><h1>" + esc(title) + "</h1>" +
      "<p class=\"meta\">" + esc(t("cmp.docA")) + ": " + esc(state.nameA || t("cmp.pasted")) + "<br>" +
      esc(t("cmp.docB")) + ": " + esc(state.nameB || t("cmp.pasted")) + "<br>" +
      esc(t("cmp.stSame")) + ": " + st.same + " · " + esc(t("cmp.stAdd")) + ": " + st.added + " · " +
      esc(t("cmp.stDel")) + ": " + st.deleted + " · " + esc(t("cmp.stChg")) + ": " + st.changed + " · " +
      esc(t("cmp.stSim")) + ": " + st.sim + "%</p>" +
      exportTableHtml() + "</body></html>";
  }

  function decodeXml(s) {
    return String(s || "")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'").replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  }

  function docxWalk(el, parts) {
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 1) continue;
      var name = n.localName;
      if (name === "t") parts.push(n.textContent || "");
      else if (name === "tab") parts.push("\t");
      else if (name === "br" || name === "cr") parts.push("\n");
      else docxWalk(n, parts);
    }
  }

  function docxParagraphs(xml) {
    var d = new DOMParser().parseFromString(xml, "application/xml");
    if (d.getElementsByTagName("parsererror").length) throw new Error(t("cmp.errDocx"));
    var paras = d.getElementsByTagNameNS(W_NS, "p");
    var lines = [];
    for (var i = 0; i < paras.length; i++) {
      var parts = [];
      docxWalk(paras[i], parts);
      lines.push(decodeXml(parts.join("")));
    }
    return lines.join("\n");
  }

  async function readDocx(file) {
    var JSZip = await C.jszip();
    var zip;
    try { zip = await JSZip.loadAsync(file); }
    catch (e) { throw new Error(t("cmp.errDocx")); }
    var doc = zip.file("word/document.xml");
    if (!doc) throw new Error(t("cmp.errDocx"));
    return docxParagraphs(await doc.async("string"));
  }

  function pdfPageText(content) {
    var items = (content.items || []).filter(function (it) { return it.str != null; });
    var lines = [], cur = null;
    items.forEach(function (it) {
      var y = it.transform ? it.transform[5] : 0;
      var h = Math.abs(it.transform && it.transform[3]) || it.height || 10;
      var x = it.transform ? it.transform[4] : 0;
      if (!cur || Math.abs(cur.y - y) > h * 0.5) { cur = { y: y, h: h, parts: [] }; lines.push(cur); }
      cur.parts.push({ x: x, s: it.str, w: it.width || 0 });
      cur.h = Math.max(cur.h, h);
      if (it.hasEOL) cur = null;
    });
    return lines.map(function (l) {
      l.parts.sort(function (a, b) { return a.x - b.x; });
      var txt = "", end = null;
      l.parts.forEach(function (p) {
        if (end != null && p.x - end > l.h * 0.25 && !/\s$/.test(txt) && !/^\s/.test(p.s)) txt += " ";
        txt += p.s;
        end = p.x + p.w;
      });
      return txt.replace(/\s+/g, " ").trim();
    }).filter(Boolean).join("\n");
  }

  async function readPdf(file) {
    var pdfjs = await C.pdfjs();
    var data = await file.arrayBuffer();
    var doc;
    try { doc = await pdfjs.getDocument({ data: data }).promise; }
    catch (e) { throw new Error(t("cmp.errPdf")); }
    var parts = [];
    for (var i = 1; i <= doc.numPages; i++) {
      var page = await doc.getPage(i);
      parts.push(pdfPageText(await page.getTextContent()));
    }
    var text = parts.join("\n\n").trim();
    if (!text) throw new Error(t("cmp.errPdfEmpty"));
    return text;
  }

  function readPlain(file) {
    return new Promise(function (ok, fail) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result || "")); };
      r.onerror = function () { fail(new Error(t("cmp.errRead"))); };
      r.readAsText(file);
    });
  }

  function extOf(name) {
    var m = /\.([^.]+)$/.exec(name || "");
    return m ? m[1].toLowerCase() : "";
  }

  async function readFile(file) {
    if (!file) throw new Error(t("cmp.errRead"));
    if (file.size > MAX_BYTES) throw new Error(t("cmp.errSize"));
    var ext = extOf(file.name);
    if (ext === "doc") throw new Error(t("cmp.errDoc"));
    if (ext === "docx") return readDocx(file);
    if (ext === "pdf") return readPdf(file);
    if (ext === "txt" || ext === "md" || ext === "markdown" || !ext) return readPlain(file);
    throw new Error(t("cmp.errType"));
  }

  async function loadSide(side, file) {
    showErr("");
    showStatus(t("cmp.reading"));
    try {
      var text = await readFile(file);
      $(side === "a" ? "textA" : "textB").value = text;
      $(side === "a" ? "nameA" : "nameB").textContent = file.name;
      if (side === "a") state.nameA = file.name; else state.nameB = file.name;
      showStatus("");
    } catch (e) {
      showStatus("");
      showErr(e && e.message ? e.message : t("cmp.errRead"));
    }
  }

  function samplePair() {
    if (isEn()) {
      return {
        a: "[SAMPLE DATA — not a real document]\n\nDRAFT DECISION (HYPOTHETICAL)\n\nOn internal review dated 12 March 2026;\nConsidering the request of the records unit,\n\nDECIDES:\n\nArticle 1. Assign officer An to review sample file No. 01.\nArticle 2. Time limit: 10 working days from the signing date.\nArticle 3. The clerical unit keeps the file and tracks progress.\n\nRecipients:\n- Filed: records.",
        b: "[SAMPLE DATA — not a real document]\n\nDRAFT DECISION (HYPOTHETICAL)\n\nOn internal review dated 12 March 2026;\nConsidering the request of the records unit and the prosecution team,\n\nDECIDES:\n\nArticle 1. Assign officer An to review sample file No. 01 and sample file No. 02.\nArticle 2. Time limit: 15 working days from the signing date.\nArticle 3. The clerical unit keeps the file and tracks progress.\nArticle 4. Report the result to the office manager.\n\nRecipients:\n- Office manager;\n- Filed: records unit."
      };
    }
    return {
      a: "[DỮ LIỆU MẪU — không phải văn bản thật]\n\nDỰ THẢO QUYẾT ĐỊNH (GIẢ ĐỊNH)\n\nCăn cứ kết quả làm việc nội bộ ngày 12/3/2026;\nXét đề nghị của bộ phận tổng hợp,\n\nQUYẾT ĐỊNH:\n\nĐiều 1. Giao đồng chí Nguyễn Văn An chủ trì rà soát hồ sơ mẫu số 01.\nĐiều 2. Thời hạn hoàn thành: 10 ngày làm việc kể từ ngày ký.\nĐiều 3. Bộ phận văn thư lưu hồ sơ và theo dõi tiến độ.\n\nNơi nhận:\n- Lưu hồ sơ.",
      b: "[DỮ LIỆU MẪU — không phải văn bản thật]\n\nDỰ THẢO QUYẾT ĐỊNH (GIẢ ĐỊNH)\n\nCăn cứ kết quả làm việc nội bộ ngày 12/3/2026;\nXét đề nghị của bộ phận tổng hợp và bộ phận thực hành quyền công tố,\n\nQUYẾT ĐỊNH:\n\nĐiều 1. Giao đồng chí Nguyễn Văn An chủ trì rà soát hồ sơ mẫu số 01 và hồ sơ mẫu số 02.\nĐiều 2. Thời hạn hoàn thành: 15 ngày làm việc kể từ ngày ký.\nĐiều 3. Bộ phận văn thư lưu hồ sơ và theo dõi tiến độ.\nĐiều 4. Báo cáo kết quả cho lãnh đạo văn phòng.\n\nNơi nhận:\n- Lãnh đạo văn phòng;\n- Lưu hồ sơ."
    };
  }

  function runCompare() {
    showErr("");
    var a = $("textA").value;
    var b = $("textB").value;
    if (!String(a).trim() && !String(b).trim()) {
      showErr(t("cmp.errEmpty"));
      $("outCard").hidden = true;
      return;
    }
    try {
      var built = buildRows(a, b, options());
      state.rows = built.rows;
      state.stats = built.stats;
      state.nav = -1;
      $("outCard").hidden = false;
      renderStats(built.stats);
      renderReport();
      if (state.diffs.length) { state.nav = 0; paintNav(); }
    } catch (e) {
      showErr(e && e.message ? e.message : t("cmp.errRead"));
    }
  }

  function bindDrop(zone, input, side) {
    C.setupDrop(zone, function (files) { if (files[0]) loadSide(side, files[0]); });
    zone.addEventListener("click", function (e) {
      if (e.target.closest("button")) return;
      input.click();
    });
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      input.value = "";
      if (f) loadSide(side, f);
    });
  }

  $("btnPickA").onclick = function () { $("fileA").click(); };
  $("btnPickB").onclick = function () { $("fileB").click(); };
  bindDrop($("dropA"), $("fileA"), "a");
  bindDrop($("dropB"), $("fileB"), "b");

  function hideResults() {
    $("outCard").hidden = true;
    $("report").innerHTML = "";
    $("stats").innerHTML = "";
    state.rows = [];
    state.stats = null;
    state.diffs = [];
    state.nav = -1;
  }
  $("btnClearA").onclick = function () {
    $("textA").value = ""; $("nameA").textContent = ""; state.nameA = "";
    hideResults(); showErr(""); showStatus("");
  };
  $("btnClearB").onclick = function () {
    $("textB").value = ""; $("nameB").textContent = ""; state.nameB = "";
    hideResults(); showErr(""); showStatus("");
  };
  $("btnClearAll").onclick = function () {
    $("textA").value = ""; $("nameA").textContent = ""; state.nameA = "";
    $("textB").value = ""; $("nameB").textContent = ""; state.nameB = "";
    hideResults(); showErr(""); showStatus("");
  };
  $("btnSwap").onclick = function () {
    var ta = $("textA").value, tb = $("textB").value;
    $("textA").value = tb; $("textB").value = ta;
    var na = state.nameA, nb = state.nameB;
    state.nameA = nb; state.nameB = na;
    $("nameA").textContent = state.nameA; $("nameB").textContent = state.nameB;
    if (!$("outCard").hidden) runCompare();
  };
  $("btnSample").onclick = function () {
    var s = samplePair();
    $("textA").value = s.a; $("textB").value = s.b;
    state.nameA = t("cmp.sampleName"); state.nameB = t("cmp.sampleName");
    $("nameA").textContent = state.nameA; $("nameB").textContent = state.nameB;
    runCompare();
  };
  $("btnCompare").onclick = runCompare;
  ["granLine", "granWord", "optWs", "optCase", "filterAll", "filterDiff", "viewSplit", "viewUni"].forEach(function (id) {
    $(id).addEventListener("change", function () { if (!$("outCard").hidden) runCompare(); });
  });
  $("btnPrev").onclick = function () {
    if (!state.diffs.length) return;
    state.nav = state.nav <= 0 ? state.diffs.length - 1 : state.nav - 1;
    paintNav();
  };
  $("btnNext").onclick = function () {
    if (!state.diffs.length) return;
    state.nav = state.nav < 0 || state.nav >= state.diffs.length - 1 ? 0 : state.nav + 1;
    paintNav();
  };
  $("btnCopy").onclick = function () {
    var txt = summaryText();
    if (!txt) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { showStatus(t("cmp.copied")); }, function () { fallbackCopy(txt); });
    } else fallbackCopy(txt);
  };
  function fallbackCopy(txt) {
    var ta = document.createElement("textarea");
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); showStatus(t("cmp.copied")); } catch (e) { showErr(t("cmp.errCopy")); }
    ta.remove();
  }
  $("btnHtml").onclick = function () {
    if (!state.stats) return;
    C.download(new Blob([reportHtmlDoc()], { type: "text/html;charset=utf-8" }), isEn() ? "compare-report.html" : "bao-cao-so-sanh.html");
  };
  $("btnPrint").onclick = function () { window.print(); };

  function refreshLang() {
    if ($("nameA").textContent && (state.nameA === "Dữ liệu mẫu" || state.nameA === "Sample data")) {
      state.nameA = t("cmp.sampleName");
      $("nameA").textContent = state.nameA;
    }
    if ($("nameB").textContent && (state.nameB === "Dữ liệu mẫu" || state.nameB === "Sample data")) {
      state.nameB = t("cmp.sampleName");
      $("nameB").textContent = state.nameB;
    }
    if (!$("outCard").hidden && state.stats) {
      renderStats(state.stats);
      renderReport();
    }
  }
  if (window.KNKS_I18N && KNKS_I18N.onChange) KNKS_I18N.onChange(refreshLang);
  window.addEventListener("knks-lang", refreshLang);
})();
