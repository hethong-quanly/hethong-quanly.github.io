/* Tạo sơ đồ tư duy trên máy. AI chỉ dùng khi người dùng bấm «Dùng AI nhận diện»
   hoặc khi «Tạo sơ đồ» gặp đoạn văn không có dàn ý và ô xác nhận đã được đánh.
   Proxy: cùng POST /api/chat với Trợ lý ảo (ai-proxy/worker.js). Không đổi Worker. */
(function (global) {
  "use strict";

  var PROXY = "https://morning-night-5d0eknks-ai-proxy.mrphuc2009.workers.dev/api/chat";
  var AI_MAX = 12000;
  var MAX_NODES = 180;
  var FONT = '"Be Vietnam Pro","Noto Sans SC","Noto Sans CJK SC","PingFang SC","Microsoft YaHei","Segoe UI",sans-serif';
  var V_GAP = 16;
  var H_GAP = 58;
  var PAD = 36;
  var PNG_SCALE = 3;
  var W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  var CENTER_RE = /^(?:tên\s*trung\s*tâm|ten\s*trung\s*tam|central\s*topic|cent(?:er|re))\s*[:：\-–]\s*(.+)$/i;

  var AI_SYSTEM = [
    "You convert the user's notes into a mind-map tree.",
    "Return ONLY one JSON object. No markdown fence. No commentary.",
    'Schema: {"title": string, "children": [{"text": string, "children": [...]}]}',
    "Rules:",
    "- Use ONLY information that appears in the user's text. Do not invent facts, names, dates, places, legal conclusions, or branches the text does not support.",
    "- You may only regroup and shorten. Do not add advice or new content.",
    "- Keep every label in the same language as the input.",
    "- Each label is a short phrase, at most 80 characters.",
    "- Nest children at most 4 levels below the title.",
    "- Each node has at most 8 children. If there are more points, group them under headings taken from the text.",
    "- title is the central topic, taken from the first line or the obvious subject already in the text.",
    "- children is always an array. Use [] when there is no sub-point.",
    "- Output the JSON object only."
  ].join("\n");

  var THEMES = {
    emerald: { root: "#065f46", branches: ["#059669", "#0d9488", "#0284c7", "#7c3aed", "#d97706", "#e11d48", "#4f46e5", "#65a30d"] },
    ocean: { root: "#0c4a6e", branches: ["#0369a1", "#0891b2", "#2563eb", "#7c3aed", "#0f766e", "#db2777", "#4f46e5", "#0284c7"] },
    plum: { root: "#6b2140", branches: ["#9f1239", "#7c3aed", "#c026d3", "#be185d", "#1d4ed8", "#0f766e", "#b45309", "#4338ca"] },
    amber: { root: "#92400e", branches: ["#d97706", "#ea580c", "#059669", "#0284c7", "#7c3aed", "#be123c", "#4d7c0f", "#b45309"] }
  };

  var seq = 1;
  var aiTrunc = false;
  var measureCanvas;
  var fontPromise = null;
  var mapTimer = 0;
  var state = {
    tree: null,
    mode: "both",
    theme: "emerald",
    bg: "white",
    selected: null,
    source: "local",
    statusKey: "",
    statusVars: null,
    statusExtras: [],
    layout: null
  };

  function $(id) { return document.getElementById(id); }
  function t(key, vars) {
    if (global.KNKS_I18N && global.KNKS_I18N.t) return global.KNKS_I18N.t(key, vars);
    return key;
  }
  function uid() { return "n" + (seq++); }
  function node(text) { return { id: uid(), text: text, collapsed: false, children: [] }; }
  function clean(s) {
    s = String(s || "");
    try { s = s.normalize("NFC"); } catch (e) {}
    return s.replace(/[ \t]+/g, " ").trim();
  }
  function clip(s, max) {
    s = clean(s);
    if (s.length <= max) return s;
    var cut = s.slice(0, max);
    var sp = cut.lastIndexOf(" ");
    if (sp > 24) cut = cut.slice(0, sp);
    return cut.replace(/[\s,;:.–-]+$/g, "") + "…";
  }
  function countNodes(n) {
    if (!n) return 0;
    var c = 1;
    (n.children || []).forEach(function (k) { c += countNodes(k); });
    return c;
  }
  function walk(n, fn) {
    if (!n) return;
    fn(n);
    (n.children || []).forEach(function (k) { walk(k, fn); });
  }
  function findParent(tree, id) {
    function rec(n, p) {
      if (n.id === id) return p;
      for (var i = 0; i < (n.children || []).length; i++) {
        var r = rec(n.children[i], n);
        if (r !== undefined) return r;
      }
      return undefined;
    }
    return rec(tree, null);
  }

  function isRoman(s) {
    if (!s || !/^[IVXLCDM]+$/i.test(s)) return false;
    return /^M{0,4}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/.test(s.toUpperCase());
  }
  function isOutlineRoman(s) {
    if (!isRoman(s)) return false;
    if (s.length === 1) return /^[IVX]$/i.test(s);
    return true;
  }

  function classify(line) {
    var raw = String(line || "").replace(/\u00a0/g, " ").replace(/\t/g, "  ").replace(/^\uFEFF/, "");
    var indent = (raw.match(/^ */) || [""])[0].length;
    var body = raw.trim();
    if (!body || /^(-{3,}|\*{3,}|_{3,})$/.test(body)) return null;
    var m;
    if ((m = /^(#{1,6})\s+(.+)$/.exec(body))) {
      return { kind: "heading", level: m[1].length, text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^(\d+(?:\.\d+)+)\.?\s+(.+)$/.exec(body))) {
      return { kind: "dotted", depth: m[1].split(".").length, text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^([IVXLCDM]+)[.)]\s+(.+)$/.exec(body)) && isOutlineRoman(m[1])) {
      return { kind: "roman", text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^([ivxlcdm]{2,})[.)]\s+(.+)$/.exec(body)) && isOutlineRoman(m[1])) {
      return { kind: "roman", text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^(\d+)[.)]\s+(.+)$/.exec(body))) {
      return { kind: "decimal", text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^([A-Za-z])\)\s*(.+)$/.exec(body))) {
      return { kind: "letter", text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^([A-Za-z])\.\s+(.+)$/.exec(body)) && !(m[1] === m[1].toUpperCase() && isOutlineRoman(m[1]))) {
      return { kind: "letter", text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^\(([A-Za-z]|\d+)\)\s*(.+)$/.exec(body))) {
      return { kind: "paren", text: clean(m[2]), indent: indent, bullet: "" };
    }
    if ((m = /^\+\)\s*(.+)$/.exec(body)) || (m = /^(\+|＋)\s+(.+)$/.exec(body))) {
      return { kind: "bullet", text: clean(m[m.length - 1]), indent: indent, bullet: "+" };
    }
    if ((m = /^([-*•·▪►–—])\s+(.+)$/.exec(body))) {
      return { kind: "bullet", text: clean(m[2]), indent: indent, bullet: "-" };
    }
    return { kind: "plain", text: clean(body), indent: indent, bullet: "" };
  }

  function looksStructured(items) {
    var markers = 0;
    var shorts = 0;
    var indents = {};
    items.forEach(function (it) {
      if (it.kind !== "plain") markers++;
      if (it.text.length <= 90) shorts++;
      indents[it.indent] = 1;
    });
    if (markers >= 2) return true;
    if (markers === 1 && items.length >= 2) {
      var only = null;
      var longPlain = false;
      items.forEach(function (it) {
        if (it.kind !== "plain") only = it;
        else if (it.text.length > 90) longPlain = true;
      });
      if (only && only.kind === "heading" && longPlain && items.length === 2) return false;
      return true;
    }
    return items.length >= 2 && Object.keys(indents).length >= 2 && shorts === items.length;
  }

  function absRank(it) {
    if (it.kind === "heading") return it.level - 1;
    if (it.kind === "roman") return 0;
    if (it.kind === "decimal") return 1;
    if (it.kind === "dotted") return it.depth;
    if (it.kind === "letter" || it.kind === "paren") return 8;
    return null;
  }

  function peelTitle(items) {
    for (var i = 0; i < items.length && i < 6; i++) {
      var m = CENTER_RE.exec(items[i].text);
      if (m && (items[i].kind === "plain" || items[i].kind === "heading")) {
        var title = clean(m[1]);
        items.splice(i, 1);
        return title;
      }
    }
    if (!items.length) return null;
    var first = items[0];
    var rest = items.slice(1);
    var restStructured = rest.some(function (it) { return it.kind !== "plain" || it.indent > first.indent; });
    if (first.kind === "plain" && restStructured) {
      items.shift();
      return first.text;
    }
    if (first.kind === "heading" && first.level === 1 && !rest.some(function (it) { return it.kind === "heading" && it.level === 1; })) {
      items.shift();
      return first.text;
    }
    return null;
  }

  function buildForest(items) {
    var root = node("");
    var stack = [{ node: root, rank: -1, indent: -1, bullet: "" }];
    var truncated = false;
    var count = 0;
    items.forEach(function (it) {
      if (count >= MAX_NODES) { truncated = true; return; }
      var rank = absRank(it);
      var top;
      if (rank != null) {
        while (stack.length > 1) {
          top = stack[stack.length - 1];
          if (top.rank == null || top.rank >= rank) stack.pop();
          else break;
        }
      } else {
        while (stack.length > 1) {
          top = stack[stack.length - 1];
          if (it.bullet === "+" && top.bullet === "-" && it.indent >= top.indent) break;
          if (top.rank != null) {
            if (it.indent < top.indent) { stack.pop(); continue; }
            break;
          }
          if (it.indent <= top.indent) { stack.pop(); continue; }
          break;
        }
      }
      var n = node(it.text);
      stack[stack.length - 1].node.children.push(n);
      stack.push({ node: n, rank: rank, indent: it.indent, bullet: it.bullet || "" });
      count++;
    });
    return { children: root.children, truncated: truncated };
  }

  function sentenceTree(text) {
    var parts = [];
    var buf = "";
    var s = String(text || "").replace(/\r/g, "");
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === "\n") {
        if (buf.trim()) parts.push(buf.trim());
        buf = "";
        continue;
      }
      buf += ch;
      if (".!?;…".indexOf(ch) >= 0) {
        var nxt = s.charAt(i + 1);
        if (!nxt || nxt === " " || nxt === "\n") {
          if (buf.trim()) parts.push(buf.trim());
          buf = "";
          if (nxt === " ") i++;
        }
      }
    }
    if (buf.trim()) parts.push(buf.trim());
    parts = parts.map(clean).filter(function (p) { return p.length > 1; });
    if (parts.length <= 1) {
      var one = parts[0] || clean(text);
      if (!one) return null;
      var bits = one.split(/[,;]\s+/).map(clean).filter(function (x) { return x.length > 1; });
      parts = bits.length >= 2 ? bits : [one];
    }
    var tree = node(clip(parts[0], 80));
    var truncated = parts.length > 13;
    for (var k = 1; k < parts.length && k <= 12; k++) tree.children.push(node(clip(parts[k], 80)));
    return { tree: tree, truncated: truncated };
  }

  function stripFence(text) {
    var t = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var m = /^\s*```[a-zA-Z0-9_-]*\n([\s\S]*?)\n```\s*$/.exec(t);
    return m ? m[1] : t;
  }

  function parseOutline(text, opt) {
    opt = opt || {};
    var defaultTitle = opt.defaultTitle || "Sơ đồ tư duy";
    var src = stripFence(text);
    var items = [];
    src.split("\n").forEach(function (line) {
      var it = classify(line);
      if (it) items.push(it);
    });
    if (!items.length) return { structured: false, how: "empty", tree: null, nodeCount: 0, truncated: false };
    var structured = looksStructured(items);
    var title = peelTitle(items);
    if (!items.length) {
      var only = title ? node(title) : null;
      return { structured: false, how: "title", tree: only, nodeCount: only ? 1 : 0, truncated: false };
    }
    if (!structured) {
      var sent = sentenceTree(src);
      return {
        structured: false,
        how: "sentences",
        tree: sent && sent.tree,
        nodeCount: sent ? countNodes(sent.tree) : 0,
        truncated: !!(sent && sent.truncated)
      };
    }
    var forest = buildForest(items);
    var tree;
    if (title) {
      tree = node(clip(title, 80));
      tree.children = forest.children;
    } else if (forest.children.length === 1) {
      tree = forest.children[0];
    } else {
      tree = node(defaultTitle);
      tree.children = forest.children;
    }
    return { structured: true, how: "outline", tree: tree, nodeCount: countNodes(tree), truncated: forest.truncated };
  }

  function parseAiJson(raw) {
    var s = String(raw || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
    s = s.replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
    var brace = s.indexOf("{");
    var bracket = s.indexOf("[");
    var start = brace < 0 ? bracket : (bracket < 0 ? brace : Math.min(brace, bracket));
    if (start < 0) throw new Error("bad");
    var open = s.charAt(start);
    var end = s.lastIndexOf(open === "{" ? "}" : "]");
    if (end <= start) throw new Error("bad");
    s = s.slice(start, end + 1).replace(/[“”]/g, '"');
    try { return JSON.parse(s); }
    catch (e) { return JSON.parse(s.replace(/,\s*([}\]])/g, "$1")); }
  }

  function asNode(raw, depth, isRoot) {
    if (typeof raw === "string") raw = { text: raw, children: [] };
    if (!raw || typeof raw !== "object") return null;
    var text = isRoot ? (raw.title || raw.text || raw.name || raw.label || "") : (raw.text || raw.title || raw.name || raw.label || "");
    text = clip(text, 80);
    var src = raw.children || raw.nodes || raw.items || [];
    if (!Array.isArray(src)) src = [];
    var children = [];
    if (depth < 4) {
      if (src.length > 8) aiTrunc = true;
      for (var i = 0; i < src.length && children.length < 8; i++) {
        var c = asNode(src[i], depth + 1, false);
        if (c) children.push(c);
      }
    } else if (src.length) aiTrunc = true;
    if (!text) return null;
    return { id: uid(), text: text, collapsed: false, children: children };
  }

  function normalizeAi(raw, fallbackTitle) {
    aiTrunc = false;
    var obj = typeof raw === "string" ? parseAiJson(raw) : raw;
    if (Array.isArray(obj)) obj = { title: fallbackTitle || "", children: obj };
    if (!obj || typeof obj !== "object") throw new Error("bad");
    var title = clip(obj.title || obj.text || obj.name || "", 80) || fallbackTitle || "";
    var tree = asNode({ title: title, children: obj.children || obj.nodes || obj.items || [] }, 0, true);
    if (!tree) throw new Error("bad");
    tree._aiTruncated = aiTrunc;
    return tree;
  }

  function weakOverlap(tree, source) {
    var src = String(source || "").toLowerCase();
    var bad = 0;
    var total = 0;
    walk(tree, function (n) {
      total++;
      var label = String(n.text || "").toLowerCase().replace(/…$/g, "").trim();
      if (!label || src.indexOf(label) >= 0) return;
      var words = label.split(/[^0-9a-zà-ỹđ]+/i).filter(function (w) { return w.length >= 3; });
      if (!words.length) return;
      if (!words.some(function (w) { return src.indexOf(w) >= 0; })) bad++;
    });
    return total >= 3 && bad / total >= 0.5;
  }

  function measureCtx() {
    if (!measureCanvas) measureCanvas = document.createElement("canvas");
    return measureCanvas.getContext("2d");
  }
  function textWidth(text, size, weight) {
    var ctx = measureCtx();
    ctx.font = weight + " " + size + "px " + FONT;
    return ctx.measureText(text).width;
  }
  function wrapText(text, maxW, size, weight) {
    var lines = [];
    var cur = "";
    function width(s) { return textWidth(s, size, weight); }
    function push(s) {
      var t = String(s || "").replace(/\s+/g, " ").trim();
      if (t) lines.push(t);
    }
    Array.from(String(text || "")).forEach(function (ch) {
      if (width(cur + ch) <= maxW) { cur += ch; return; }
      var sp = cur.lastIndexOf(" ");
      if (sp > 0) {
        push(cur.slice(0, sp));
        cur = cur.slice(sp + 1) + ch;
      } else {
        if (cur.trim()) push(cur);
        cur = /\s/.test(ch) ? "" : ch;
      }
      while (cur && width(cur) > maxW) {
        var cut = cur;
        while (cut.length > 1 && width(cut) > maxW) cut = cut.slice(0, -1);
        push(cut);
        cur = cur.slice(cut.length);
      }
    });
    push(cur);
    if (!lines.length) lines = [""];
    if (lines.length > 3) {
      lines = lines.slice(0, 3);
      var last = lines[2];
      while (last.length > 1 && width(last + "…") > maxW) last = last.slice(0, -1);
      lines[2] = last.replace(/[\s,;]+$/, "") + "…";
    }
    return lines;
  }

  function metrics(n, isRoot) {
    var size = isRoot ? 16 : 13.5;
    var weight = isRoot ? 700 : 600;
    var maxW = isRoot ? 220 : 172;
    var lines = wrapText(n.text || "", maxW, size, weight);
    var tw = 0;
    lines.forEach(function (ln) { tw = Math.max(tw, textWidth(ln, size, weight)); });
    var padX = isRoot ? 18 : 12;
    var padY = isRoot ? 12 : 8;
    var lineH = Math.round(size * 1.35);
    n._lines = lines;
    n._size = size;
    n._weight = weight;
    n._lineH = lineH;
    n._w = Math.max(isRoot ? 96 : 64, Math.ceil(tw) + padX * 2);
    n._h = lines.length * lineH + padY * 2;
    n._root = !!isRoot;
  }

  function visibleKids(n) { return n.collapsed ? [] : (n.children || []); }

  function prep(n, theme, color, isRoot) {
    metrics(n, !!isRoot);
    n._color = isRoot ? theme.root : color;
    n._fill = isRoot ? theme.root : "#ffffff";
    n._ink = isRoot ? "#ffffff" : "#14202b";
    if (n.collapsed) return;
    (n.children || []).forEach(function (k, i) {
      prep(k, theme, isRoot ? theme.branches[i % theme.branches.length] : color, false);
    });
  }

  function measureSub(n) {
    var kids = visibleKids(n);
    if (!kids.length) { n._sub = n._h; return n._sub; }
    var sum = 0;
    kids.forEach(function (k) { sum += measureSub(k); });
    sum += V_GAP * (kids.length - 1);
    n._sub = Math.max(n._h, sum);
    return n._sub;
  }

  function place(n, cx, top, dir) {
    n._x = cx;
    n._y = top + n._sub / 2;
    var kids = visibleKids(n);
    if (!kids.length) return;
    var sum = 0;
    kids.forEach(function (k) { sum += k._sub; });
    sum += V_GAP * (kids.length - 1);
    var y = n._y - sum / 2;
    kids.forEach(function (k) {
      place(k, cx + dir * (n._w / 2 + H_GAP + k._w / 2), y, dir);
      y += k._sub + V_GAP;
    });
  }

  function stackHeight(arr) {
    if (!arr.length) return 0;
    var s = 0;
    arr.forEach(function (k) { s += measureSub(k); });
    return s + V_GAP * (arr.length - 1);
  }

  function normalizeBounds(root) {
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    function box(n) {
      var extra = (n.children && n.children.length) ? 11 : 2;
      minX = Math.min(minX, n._x - n._w / 2 - extra);
      maxX = Math.max(maxX, n._x + n._w / 2 + extra);
      minY = Math.min(minY, n._y - n._h / 2 - 4);
      maxY = Math.max(maxY, n._y + n._h / 2 + 4);
      visibleKids(n).forEach(box);
    }
    box(root);
    var dx = PAD - minX;
    var dy = PAD - minY;
    function shift(n) {
      n._x += dx;
      n._y += dy;
      visibleKids(n).forEach(shift);
    }
    shift(root);
    return { width: Math.ceil(maxX - minX + PAD * 2), height: Math.ceil(maxY - minY + PAD * 2) };
  }

  function layoutBoth(root, theme) {
    prep(root, theme, theme.root, true);
    var kids = visibleKids(root);
    var mid = Math.ceil(kids.length / 2);
    var right = kids.slice(0, mid);
    var left = kids.slice(mid);
    var rh = stackHeight(right);
    var lh = stackHeight(left);
    root._sub = Math.max(root._h, rh, lh);
    root._x = 0;
    root._y = 0;
    function side(arr, dir) {
      if (!arr.length) return;
      var y = -stackHeight(arr) / 2;
      arr.forEach(function (k) {
        place(k, dir * (root._w / 2 + H_GAP + k._w / 2), y, dir);
        y += k._sub + V_GAP;
      });
    }
    side(right, 1);
    side(left, -1);
    return normalizeBounds(root);
  }

  function layoutLtr(root, theme) {
    prep(root, theme, theme.root, true);
    measureSub(root);
    place(root, 0, 0, 1);
    return normalizeBounds(root);
  }

  function layoutNow() {
    if (!state.tree) { state.layout = null; return null; }
    var theme = THEMES[state.theme] || THEMES.emerald;
    state.layout = state.mode === "ltr" ? layoutLtr(state.tree, theme) : layoutBoth(state.tree, theme);
    return state.layout;
  }

  function svgEl(name) { return document.createElementNS("http://www.w3.org/2000/svg", name); }

  function linkPath(parent, child) {
    var dir = child._x >= parent._x ? 1 : -1;
    var x1 = parent._x + dir * parent._w / 2;
    var y1 = parent._y;
    var x2 = child._x - dir * child._w / 2;
    var y2 = child._y;
    var dx = Math.max(28, Math.abs(x2 - x1) * 0.42);
    return "M " + x1 + " " + y1 + " C " + (x1 + dir * dx) + " " + y1 + ", " + (x2 - dir * dx) + " " + y2 + ", " + x2 + " " + y2;
  }

  function eachLink(n, fn) {
    visibleKids(n).forEach(function (k) {
      fn(n, k);
      eachLink(k, fn);
    });
  }

  function sideDir(n) {
    if (!state.tree || n === state.tree) return 1;
    if (state.mode === "ltr") return 1;
    return n._x >= state.tree._x ? 1 : -1;
  }

  function buildSvg(opt) {
    opt = opt || {};
    var box = state.layout;
    var svg = svgEl("svg");
    svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    svg.setAttribute("width", box.width);
    svg.setAttribute("height", box.height);
    svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    svg.setAttribute("role", "img");
    svg.setAttribute("data-i18n-aria", "mm.mapAria");
    svg.setAttribute("aria-label", t("mm.mapAria"));
    if (opt.background && opt.background !== "transparent") {
      var bg = svgEl("rect");
      bg.setAttribute("width", "100%");
      bg.setAttribute("height", "100%");
      bg.setAttribute("fill", opt.background);
      svg.appendChild(bg);
    }
    eachLink(state.tree, function (p, c) {
      var path = svgEl("path");
      path.setAttribute("d", linkPath(p, c));
      path.setAttribute("fill", "none");
      path.setAttribute("stroke", c._color);
      path.setAttribute("stroke-width", "2.25");
      path.setAttribute("stroke-linecap", "round");
      svg.appendChild(path);
    });
    function drawNode(n) {
      var g = svgEl("g");
      g.setAttribute("class", "mm-node");
      g.setAttribute("data-id", n.id);
      var rect = svgEl("rect");
      var x = n._x - n._w / 2;
      var y = n._y - n._h / 2;
      rect.setAttribute("x", x);
      rect.setAttribute("y", y);
      rect.setAttribute("width", n._w);
      rect.setAttribute("height", n._h);
      rect.setAttribute("rx", n._root ? 16 : 12);
      rect.setAttribute("fill", n._fill);
      rect.setAttribute("stroke", n._color);
      rect.setAttribute("stroke-width", n.id === state.selected && opt.interactive ? 3 : (n._root ? 0 : 1.75));
      g.appendChild(rect);
      var text = svgEl("text");
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "middle");
      text.setAttribute("fill", n._ink);
      text.setAttribute("font-family", FONT);
      text.setAttribute("font-size", n._size);
      text.setAttribute("font-weight", n._weight);
      var start = n._y - ((n._lines.length - 1) * n._lineH) / 2;
      n._lines.forEach(function (ln, i) {
        var ts = svgEl("tspan");
        ts.setAttribute("x", n._x);
        ts.setAttribute("y", start + i * n._lineH);
        ts.setAttribute("dominant-baseline", "middle");
        ts.textContent = ln;
        text.appendChild(ts);
      });
      g.appendChild(text);
      if (n.children && n.children.length) {
        var dir = sideDir(n);
        var badge = svgEl("g");
        badge.setAttribute("class", "mm-badge");
        var bx = n._x + dir * (n._w / 2);
        var c = svgEl("circle");
        c.setAttribute("cx", bx);
        c.setAttribute("cy", n._y);
        c.setAttribute("r", "9");
        c.setAttribute("fill", n._color);
        badge.appendChild(c);
        var lab = svgEl("text");
        lab.setAttribute("x", bx);
        lab.setAttribute("y", n._y);
        lab.setAttribute("text-anchor", "middle");
        lab.setAttribute("dominant-baseline", "middle");
        lab.setAttribute("fill", "#fff");
        lab.setAttribute("font-size", "12");
        lab.setAttribute("font-weight", "700");
        lab.textContent = n.collapsed ? "+" : "–";
        badge.appendChild(lab);
        if (opt.interactive) {
          badge.style.cursor = "pointer";
          badge.addEventListener("click", function (ev) {
            ev.stopPropagation();
            n.collapsed = !n.collapsed;
            renderMap();
            renderEditor();
          });
        }
        g.appendChild(badge);
      }
      if (opt.interactive) {
        g.addEventListener("click", function () {
          state.selected = n.id;
          renderMap();
          var row = document.querySelector('[data-ed="' + n.id + '"]');
          if (row) {
            row.scrollIntoView({ block: "nearest" });
            var inp = row.querySelector("input");
            if (inp) inp.focus();
          }
        });
      }
      svg.appendChild(g);
      if (!n.collapsed) (n.children || []).forEach(drawNode);
    }
    drawNode(state.tree);
    return svg;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCanvas(scale, background) {
    var box = state.layout;
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.ceil(box.width * scale));
    canvas.height = Math.max(1, Math.ceil(box.height * scale));
    var ctx = canvas.getContext("2d");
    ctx.scale(scale, scale);
    if (background && background !== "transparent") {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, box.width, box.height);
    }
    ctx.lineCap = "round";
    eachLink(state.tree, function (p, c) {
      var dir = c._x >= p._x ? 1 : -1;
      var x1 = p._x + dir * p._w / 2;
      var y1 = p._y;
      var x2 = c._x - dir * c._w / 2;
      var y2 = c._y;
      var dx = Math.max(28, Math.abs(x2 - x1) * 0.42);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.bezierCurveTo(x1 + dir * dx, y1, x2 - dir * dx, y2, x2, y2);
      ctx.strokeStyle = c._color;
      ctx.lineWidth = 2.25;
      ctx.stroke();
    });
    function draw(n) {
      var x = n._x - n._w / 2;
      var y = n._y - n._h / 2;
      ctx.save();
      ctx.shadowColor = "rgba(15, 23, 42, 0.12)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;
      roundRect(ctx, x, y, n._w, n._h, n._root ? 16 : 12);
      ctx.fillStyle = n._fill;
      ctx.fill();
      ctx.restore();
      if (!n._root) {
        roundRect(ctx, x, y, n._w, n._h, 12);
        ctx.strokeStyle = n._color;
        ctx.lineWidth = 1.75;
        ctx.stroke();
      }
      ctx.fillStyle = n._ink;
      ctx.font = n._weight + " " + n._size + "px " + FONT;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      var start = n._y - ((n._lines.length - 1) * n._lineH) / 2;
      n._lines.forEach(function (ln, i) { ctx.fillText(ln, n._x, start + i * n._lineH); });
      if (n.children && n.children.length) {
        var dir = sideDir(n);
        var bx = n._x + dir * (n._w / 2);
        ctx.beginPath();
        ctx.arc(bx, n._y, 9, 0, Math.PI * 2);
        ctx.fillStyle = n._color;
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "700 12px " + FONT;
        ctx.fillText(n.collapsed ? "+" : "–", bx, n._y);
      }
      if (!n.collapsed) (n.children || []).forEach(draw);
    }
    draw(state.tree);
    return new Promise(function (ok, fail) {
      canvas.toBlob(function (blob) { blob ? ok(blob) : fail(new Error("png")); }, "image/png");
    });
  }

  function ensureFonts() {
    if (!fontPromise) {
      if (document.fonts && document.fonts.load) {
        fontPromise = Promise.all([
          document.fonts.load('700 16px "Be Vietnam Pro"'),
          document.fonts.load('600 14px "Be Vietnam Pro"'),
          document.fonts.load('700 16px "Noto Sans SC"'),
          document.fonts.load('600 14px "Noto Sans SC"'),
          document.fonts.ready
        ]).catch(function () {});
      } else fontPromise = Promise.resolve();
    }
    return fontPromise;
  }

  function fileBase() {
    var raw = (state.tree && state.tree.text) || "so-do-tu-duy";
    var s = raw.normalize ? raw.normalize("NFD") : raw;
    s = s.replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48);
    return s || "so-do-tu-duy";
  }
  function downloadBlob(blob, name) {
    if (global.CongCu && CongCu.download) CongCu.download(blob, name);
    else {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }
  }

  function needMap() {
    if (state.tree && state.layout) return true;
    setStatus("mm.noMap");
    return false;
  }
  function currentBg() {
    return state.bg === "transparent" ? "transparent" : "#ffffff";
  }
  function exportSvgString(background) {
    if (!state.tree) return "";
    layoutNow();
    var svg = buildSvg({ interactive: false, background: background });
    var xml = new XMLSerializer().serializeToString(svg);
    if (xml.indexOf("xmlns=") < 0) xml = xml.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + xml;
  }
  function exportPng(opt) {
    opt = opt || {};
    return ensureFonts().then(function () {
      if (!state.tree) throw new Error("empty");
      layoutNow();
      return drawCanvas(opt.scale || PNG_SCALE, opt.background || currentBg());
    });
  }
  function exportPdf() {
    return exportPng({ scale: PNG_SCALE, background: "#ffffff" }).then(function (blob) {
      var loader = global.CongCu ? CongCu.loadScript(CongCu.VENDOR + "pdf-lib.min.js") : Promise.resolve();
      return loader.then(function () { return blob.arrayBuffer(); });
    }).then(function (buf) {
      return global.PDFLib.PDFDocument.create().then(function (doc) {
        return doc.embedPng(buf).then(function (img) {
          var w = img.width / PNG_SCALE;
          var h = img.height / PNG_SCALE;
          var page = doc.addPage([w, h]);
          page.drawImage(img, { x: 0, y: 0, width: w, height: h });
          return doc.save();
        });
      });
    }).then(function (bytes) {
      return new Blob([bytes], { type: "application/pdf" });
    });
  }

  function setStatus(key, vars, extras) {
    state.statusKey = key || "";
    state.statusVars = vars || null;
    state.statusExtras = extras || [];
    paintStatus();
  }
  function paintStatus() {
    var el = $("status");
    if (!el) return;
    if (!state.statusKey) { el.textContent = ""; return; }
    var parts = [t(state.statusKey, state.statusVars)];
    state.statusExtras.forEach(function (x) { parts.push(t(x.key, x.vars)); });
    el.textContent = parts.filter(Boolean).join(" ");
  }
  function paintBadge() {
    var b = $("modeBadge");
    if (!b) return;
    if (!state.tree) { b.hidden = true; return; }
    b.hidden = false;
    b.textContent = state.source === "ai" ? t("mm.badgeAi") : t("mm.badgeLocal");
  }
  function setExportEnabled(on) {
    ["btnPng", "btnSvg", "btnPdf", "btnShare"].forEach(function (id) {
      var b = $(id);
      if (b) b.disabled = !on;
    });
  }
  function renderMap() {
    var host = $("mapView");
    var empty = $("mapEmpty");
    if (!host) return;
    layoutNow();
    if (!state.tree || !state.layout) {
      host.hidden = true;
      host.innerHTML = "";
      if (empty) empty.hidden = false;
      setExportEnabled(false);
      return;
    }
    if (empty) empty.hidden = true;
    host.hidden = false;
    host.innerHTML = "";
    host.appendChild(buildSvg({ interactive: true, background: null }));
    setExportEnabled(true);
  }
  function renderEditor() {
    var card = $("editorCard");
    var host = $("editor");
    if (!host) return;
    host.innerHTML = "";
    if (!state.tree) { if (card) card.hidden = true; return; }
    if (card) card.hidden = false;
    host.appendChild(drawRows(state.tree, 0));
  }
  function drawRows(n, depth) {
    var wrap = document.createElement("div");
    var row = document.createElement("div");
    row.className = "ed-row" + (n.id === state.selected ? " on" : "");
    row.setAttribute("data-ed", n.id);
    row.style.marginLeft = Math.min(depth, 6) * 8 + "px";
    if (n.children && n.children.length) {
      var toggle = mini(n.collapsed ? "mm.expand" : "mm.collapse", n.collapsed ? "▸" : "▾", function () {
        n.collapsed = !n.collapsed;
        renderMap();
        renderEditor();
      });
      row.appendChild(toggle);
    }
    var inp = document.createElement("input");
    inp.type = "text";
    inp.value = n.text;
    inp.setAttribute("data-no-i18n", "");
    inp.addEventListener("input", function () {
      n.text = inp.value;
      clearTimeout(mapTimer);
      mapTimer = setTimeout(renderMap, 50);
    });
    inp.addEventListener("focus", function () {
      state.selected = n.id;
      var rows = hostRows();
      for (var i = 0; i < rows.length; i++) rows[i].classList.toggle("on", rows[i].getAttribute("data-ed") === n.id);
    });
    row.appendChild(inp);
    row.appendChild(mini("mm.add", "+", function () {
      n.children = n.children || [];
      n.collapsed = false;
      var child = node(t("mm.newNode"));
      n.children.push(child);
      state.selected = child.id;
      renderMap();
      renderEditor();
    }));
    if (depth > 0) {
      var del = mini("mm.del", "×", function () {
        var parent = findParent(state.tree, n.id);
        if (!parent) return;
        parent.children = parent.children.filter(function (c) { return c !== n; });
        state.selected = parent.id;
        renderMap();
        renderEditor();
      });
      del.classList.add("danger");
      row.appendChild(del);
    }
    wrap.appendChild(row);
    if (!n.collapsed && n.children && n.children.length) {
      var kids = document.createElement("div");
      kids.className = "ed-kids";
      n.children.forEach(function (c) { kids.appendChild(drawRows(c, depth + 1)); });
      wrap.appendChild(kids);
    }
    return wrap;
  }
  function hostRows() {
    var host = $("editor");
    return host ? host.querySelectorAll(".ed-row") : [];
  }
  function mini(key, symbol, fn) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "ed-mini";
    b.textContent = symbol;
    b.setAttribute("aria-label", t(key));
    b.addEventListener("click", fn);
    return b;
  }
  function renderAll() {
    return ensureFonts().then(function () {
      renderMap();
      renderEditor();
      paintBadge();
    });
  }

  function byokHeaders() {
    try {
      var c = JSON.parse(localStorage.getItem("knks.ai.v2") || "{}");
      var key = String(c.key || "").trim();
      var prov = String(c.provider || "").toLowerCase();
      if (key && key.length < 400 && (prov === "groq" || prov === "gemini")) {
        return { "X-User-Provider": prov, "X-User-Api-Key": key };
      }
    } catch (e) {}
    return {};
  }

  function callAi(text) {
    var sent = text.length > AI_MAX ? text.slice(0, AI_MAX) : text;
    var headers = { "Content-Type": "application/json" };
    var extra = byokHeaders();
    Object.keys(extra).forEach(function (k) { headers[k] = extra[k]; });
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 45000);
    return fetch(PROXY, {
      method: "POST",
      headers: headers,
      signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify({
        system: AI_SYSTEM,
        messages: [{ role: "user", content: sent }],
        temperature: 0.1,
        max_tokens: 2048
      })
    }).then(function (r) {
      return r.text().then(function (body) {
        var data = {};
        try { data = JSON.parse(body); } catch (e) { data = {}; }
        if (!r.ok) {
          var err = new Error(data.error || ("HTTP " + r.status));
          err.status = r.status;
          throw err;
        }
        if (!data.content) {
          var empty = new Error("bad");
          empty.status = 502;
          throw empty;
        }
        return { content: data.content, cut: text.length > AI_MAX };
      });
    }).then(function (res) { clearTimeout(timer); return res; }, function (err) {
      clearTimeout(timer);
      throw err;
    });
  }

  function failAi(err) {
    var status = err && err.status;
    var msg = err && err.message || "";
    if (err && err.name === "AbortError") { setStatus("mm.errNet"); return; }
    if (status === 429 || /429|hết lượt/i.test(msg)) { setStatus("mm.errLimit"); return; }
    if (status === 403) { setStatus("mm.errOrigin"); return; }
    if (status === 413) { setStatus("mm.errBig"); return; }
    if (!status) { setStatus("mm.errNet"); return; }
    if (msg === "bad") { setStatus("mm.aiFail", { msg: t("mm.badJson") }); return; }
    var safe = (global.KNKS_I18N && KNKS_I18N.isEn && KNKS_I18N.isEn()) ? ("HTTP " + status) : msg;
    setStatus("mm.aiFail", { msg: safe || ("HTTP " + status) });
  }

  function applyTree(tree, source, how, extras) {
    state.tree = tree;
    state.source = source;
    state.selected = tree.id;
    var list = extras || [];
    if (tree._aiTruncated) list.push({ key: "mm.truncated" });
    return renderAll().then(function () {
      var key = source === "ai" ? "mm.aiOkMsg" : (how === "sentences" ? "mm.sentenceOk" : "mm.localOk");
      setStatus(key, { n: countNodes(tree) }, list);
      var map = $("mapView");
      if (map && map.scrollIntoView) map.scrollIntoView({ block: "nearest" });
    });
  }

  function busy(on) {
    ["btnBuild", "btnLocal", "btnAi", "btnImport"].forEach(function (id) {
      var b = $(id);
      if (b) b.disabled = !!on;
    });
  }

  function onLocal() {
    var text = ($("src").value || "").trim();
    if (!text) { setStatus("mm.needText"); return Promise.resolve(); }
    var parsed = parseOutline(text, { defaultTitle: t("mm.defaultTitle") });
    if (!parsed.tree) { setStatus("mm.needText"); return Promise.resolve(); }
    var extras = parsed.truncated ? [{ key: "mm.truncated" }] : [];
    return applyTree(parsed.tree, "local", parsed.how, extras);
  }

  function onAi() {
    var text = ($("src").value || "").trim();
    if (!text) { setStatus("mm.needText"); return Promise.resolve(); }
    if (!$("aiOk").checked) {
      setStatus("mm.consentNeed");
      try { $("aiOk").focus(); } catch (e) {}
      return Promise.resolve();
    }
    setStatus("mm.aiSending");
    busy(true);
    return callAi(text).then(function (res) {
      var tree;
      try { tree = normalizeAi(res.content, t("mm.defaultTitle")); }
      catch (e) { failAi({ status: 502, message: "bad" }); return; }
      var extras = [];
      if (res.cut) extras.push({ key: "mm.tooLong", vars: { n: AI_MAX } });
      if (tree._aiTruncated) extras.push({ key: "mm.truncated" });
      if (weakOverlap(tree, text)) extras.push({ key: "mm.overlap" });
      return applyTree(tree, "ai", "ai", extras);
    }).catch(failAi).then(function () { busy(false); });
  }

  function onBuild() {
    var text = ($("src").value || "").trim();
    if (!text) { setStatus("mm.needText"); return; }
    var parsed = parseOutline(text, { defaultTitle: t("mm.defaultTitle") });
    if (parsed.structured && parsed.tree) {
      applyTree(parsed.tree, "local", parsed.how, parsed.truncated ? [{ key: "mm.truncated" }] : []);
      return;
    }
    if ($("aiOk").checked) { onAi(); return; }
    state.tree = null;
    state.selected = null;
    renderMap();
    renderEditor();
    paintBadge();
    setStatus("mm.proseAsk");
  }

  function directChild(el, name) {
    if (!el) return null;
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 1 && n.localName === name) return n;
    }
    return null;
  }
  function wAttr(el, name) {
    if (!el) return null;
    return el.getAttributeNS(W_NS, name) || el.getAttribute("w:" + name) || el.getAttribute(name);
  }
  function paraText(p) {
    var out = "";
    (function walk(el) {
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType !== 1) continue;
        if (n.localName === "t") out += n.textContent;
        else if (n.localName === "tab") out += " ";
        else if (n.localName === "br" || n.localName === "cr") out += " ";
        else if (n.localName !== "pPr") walk(n);
      }
    })(p);
    return clean(out);
  }
  function paraLine(p) {
    var text = paraText(p);
    if (!text) return "";
    var pPr = directChild(p, "pPr");
    var numPr = directChild(pPr, "numPr");
    var ilvlEl = directChild(numPr, "ilvl");
    var ind = directChild(pPr, "ind");
    var ilvl = ilvlEl ? parseInt(wAttr(ilvlEl, "val") || "0", 10) : null;
    var left = ind ? parseInt(wAttr(ind, "left") || wAttr(ind, "start") || "0", 10) : 0;
    if (isNaN(left)) left = 0;
    var level = ilvl != null && !isNaN(ilvl) ? ilvl : Math.round(left / 720);
    if (level < 0) level = 0;
    var pad = new Array(level + 1).join("  ");
    var marked = /^(#{1,6}\s|[-*+•]\s|\d+(?:\.\d+)*[.)]\s|[IVXLCDM]+[.)]\s|[A-Za-z]\)\s|\+\)\s)/i.test(text);
    if (numPr && !marked) text = "- " + text;
    return pad + text;
  }
  function docxOutline(file) {
    return CongCu.jszip().then(function (JSZip) { return JSZip.loadAsync(file); }).then(function (zip) {
      var doc = zip.file("word/document.xml");
      if (!doc) throw new Error("bad");
      return doc.async("string");
    }).then(function (xml) {
      var d = new DOMParser().parseFromString(xml, "application/xml");
      var body = d.getElementsByTagNameNS(W_NS, "body")[0];
      if (!body) throw new Error("bad");
      var lines = [];
      function blocks(el) {
        for (var n = el.firstChild; n; n = n.nextSibling) {
          if (n.nodeType !== 1) continue;
          if (n.localName === "p") { var line = paraLine(n); if (line) lines.push(line); }
          else if (n.localName === "tbl") {
            var ps = n.getElementsByTagNameNS(W_NS, "p");
            for (var i = 0; i < ps.length; i++) { var tl = paraLine(ps[i]); if (tl) lines.push(tl); }
          } else if (n.localName === "sdt") blocks(n);
        }
      }
      blocks(body);
      return lines.join("\n");
    });
  }

  function readIncoming(file) {
    var name = file.name || "";
    if (/\.doc$/i.test(name) && !/\.docx$/i.test(name)) { setStatus("mm.docxOld"); return; }
    var finish = function (text) {
      $("src").value = text || "";
      onLocal();
    };
    if (/\.docx$/i.test(name)) {
      docxOutline(file).then(finish).catch(function () { setStatus("mm.fileBad"); });
      return;
    }
    if (/\.(txt|md|markdown)$/i.test(name) || /^text\//.test(file.type || "")) {
      var reader = file.text ? file.text() : new Promise(function (ok, fail) {
        var fr = new FileReader();
        fr.onload = function () { ok(String(fr.result || "")); };
        fr.onerror = fail;
        fr.readAsText(file);
      });
      reader.then(finish).catch(function () { setStatus("mm.fileBad"); });
      return;
    }
    setStatus("mm.fileBad");
  }

  function boot() {
    if (!$("src")) return;
    var drop = $("drop");
    if (global.CongCu && drop) CongCu.setupDrop(drop, function (files) { if (files && files[0]) readIncoming(files[0]); });
    $("btnBuild").addEventListener("click", onBuild);
    $("btnLocal").addEventListener("click", function () { onLocal(); });
    $("btnAi").addEventListener("click", function () { onAi(); });
    $("btnImport").addEventListener("click", function () { $("file").click(); });
    $("file").addEventListener("change", function () {
      var f = $("file").files && $("file").files[0];
      $("file").value = "";
      if (f) readIncoming(f);
    });
    document.querySelectorAll("[data-layout]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.mode = btn.getAttribute("data-layout") === "ltr" ? "ltr" : "both";
        document.querySelectorAll("[data-layout]").forEach(function (b) { b.classList.toggle("on", b === btn); });
        renderMap();
      });
    });
    $("theme").addEventListener("change", function () { state.theme = $("theme").value; renderMap(); });
    $("bg").addEventListener("change", function () { state.bg = $("bg").value; });
    $("btnFit").addEventListener("click", function () {
      $("mapView").classList.toggle("fit");
      $("btnFit").classList.toggle("on", $("mapView").classList.contains("fit"));
    });
    $("btnPng").addEventListener("click", function () {
      if (!needMap()) return;
      var name = fileBase() + ".png";
      exportPng().then(function (blob) { downloadBlob(blob, name); setStatus("mm.exported", { name: name }); }).catch(function () { setStatus("mm.noMap"); });
    });
    $("btnSvg").addEventListener("click", function () {
      if (!needMap()) return;
      ensureFonts().then(function () {
        var name = fileBase() + ".svg";
        var xml = exportSvgString(currentBg());
        downloadBlob(new Blob([xml], { type: "image/svg+xml" }), name);
        setStatus("mm.exported", { name: name });
      });
    });
    $("btnPdf").addEventListener("click", function () {
      if (!needMap()) return;
      var name = fileBase() + ".pdf";
      exportPdf().then(function (blob) { downloadBlob(blob, name); setStatus("mm.exported", { name: name }); }).catch(function () { setStatus("mm.noMap"); });
    });
    $("btnShare").addEventListener("click", function () {
      if (!needMap()) return;
      exportPng({ scale: 2, background: currentBg() }).then(function (blob) {
        var name = fileBase() + ".png";
        var file = new File([blob], name, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file], title: name }).then(function () { setStatus("mm.shared"); }, function (err) {
            if (err && err.name === "AbortError") return;
            downloadBlob(blob, name);
            setStatus("mm.shareFail");
          });
        }
        downloadBlob(blob, name);
        setStatus("mm.shareFail");
      });
    });
    global.addEventListener("knks-lang", function () {
      paintStatus();
      paintBadge();
      renderEditor();
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  global.SoDo = {
    parse: parseOutline,
    normalizeAi: normalizeAi,
    systemPrompt: function () { return AI_SYSTEM; },
    proxy: PROXY,
    exportPng: exportPng,
    exportSvg: function (background) { return ensureFonts().then(function () { return exportSvgString(background || currentBg()); }); },
    exportPdf: exportPdf,
    getTree: function () { return state.tree; },
    layoutSize: function () { return state.layout; }
  };
})(window);
