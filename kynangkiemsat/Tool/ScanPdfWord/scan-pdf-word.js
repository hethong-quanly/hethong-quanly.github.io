/* Chụp / nhập trang giấy rồi xuất PDF hoặc Word, xử lý trên máy.
   Camera: getUserMedia toàn màn hình (như app quét nhanh), nhiều trang liên tiếp.
   Điện thoại không cấp camera trực tiếp thì dùng input capture=environment (cùng cách Sổ văn bản).
   Máy scan TWAIN/WIA: người dùng nhập file ảnh hoặc PDF. */
(function () {
  "use strict";
  var C = window.CongCu;
  var MAX = 30;
  var EDGE = 1700;
  var pages = [];
  var exported = false;
  var cur = 0;
  var seq = 0;
  var cornerMode = false;
  var scopeAll = false;
  var stream = null;
  var camMode = "batch";
  var viewUrl = "";
  var thumbUrl = "";
  var drag = null;
  var cornerDrag = null;
  var lastBlob = null;
  var lastName = "";
  var lastMime = "";
  var lastText = "";
  var stopExport = false;
  var renderTimer = 0;

  function $(id) { return document.getElementById(id); }
  function tr(key, vars) {
    if (window.KNKS_I18N && KNKS_I18N.t) return KNKS_I18N.t(key, vars);
    return key;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clamp8(v) { return v < 0 ? 0 : v > 255 ? 255 : v | 0; }
  function setKeyed(el, key, vars) {
    if (!el) return;
    el.dataset.k = key || "";
    el.dataset.vars = vars ? JSON.stringify(vars) : "";
    el.textContent = key ? tr(key, vars) : "";
  }
  function refreshKeyed() {
    document.querySelectorAll("[data-k]").forEach(function (el) {
      if (!el.dataset.k) return;
      var vars = null;
      try { vars = el.dataset.vars ? JSON.parse(el.dataset.vars) : null; } catch (e) {}
      el.textContent = tr(el.dataset.k, vars);
    });
  }
  function pad(n) { return String(n).padStart(2, "0"); }
  function defaultName() {
    var d = new Date();
    return "Scan " + d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + "-" + pad(d.getMinutes());
  }
  function todayLabel() {
    var d = new Date();
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
  }
  function fullCorners() {
    return [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }];
  }
  function isFull(c) {
    var f = fullCorners();
    if (!c || c.length !== 4) return true;
    for (var i = 0; i < 4; i++) {
      if (Math.abs(c[i].x - f[i].x) > 0.02 || Math.abs(c[i].y - f[i].y) > 0.02) return false;
    }
    return true;
  }
  function orderCorners(pts) {
    var used = {};
    function take(score) {
      var best = 0, bi = -1, i, s;
      for (i = 0; i < pts.length; i++) {
        if (used[i]) continue;
        s = score(pts[i]);
        if (bi < 0 || s < best) { best = s; bi = i; }
      }
      used[bi] = 1;
      return { x: pts[bi].x, y: pts[bi].y };
    }
    return [
      take(function (p) { return p.x + p.y; }),
      take(function (p) { return p.y - p.x; }),
      take(function (p) { return -(p.x + p.y); }),
      take(function (p) { return p.x - p.y; })
    ];
  }
  function quadArea(pts) {
    var a = 0, i, p, q;
    for (i = 0; i < 4; i++) {
      p = pts[i]; q = pts[(i + 1) % 4];
      a += p.x * q.y - q.x * p.y;
    }
    return Math.abs(a) / 2;
  }
  function solve8(A, b) {
    var M = A.map(function (row, i) { return row.concat([b[i]]); });
    var n = 8, col, r, piv, c, div, f;
    for (col = 0; col < n; col++) {
      piv = col;
      for (r = col + 1; r < n; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      if (Math.abs(M[piv][col]) < 1e-8) return null;
      if (piv !== col) { var t = M[col]; M[col] = M[piv]; M[piv] = t; }
      div = M[col][col];
      for (c = col; c <= n; c++) M[col][c] /= div;
      for (r = 0; r < n; r++) {
        if (r === col) continue;
        f = M[r][col];
        if (!f) continue;
        for (c = col; c <= n; c++) M[r][c] -= f * M[col][c];
      }
    }
    return M.map(function (row) { return row[n]; });
  }
  function homography(src, dst) {
    var A = [], b = [], i, x, y, u, v;
    for (i = 0; i < 4; i++) {
      x = src[i].x; y = src[i].y; u = dst[i].x; v = dst[i].y;
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    return solve8(A, b);
  }
  function applyH(h, x, y) {
    var w = h[6] * x + h[7] * y + 1;
    return { x: (h[0] * x + h[1] * y + h[2]) / w, y: (h[3] * x + h[4] * y + h[5]) / w };
  }
  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }
  function sample(data, w, h, x, y) {
    if (x < 0) x = 0; if (y < 0) y = 0;
    if (x > w - 1) x = w - 1; if (y > h - 1) y = h - 1;
    var x0 = x | 0, y0 = y | 0;
    var x1 = x0 + 1 < w ? x0 + 1 : x0;
    var y1 = y0 + 1 < h ? y0 + 1 : y0;
    var dx = x - x0, dy = y - y0;
    var i00 = (y0 * w + x0) * 4, i10 = (y0 * w + x1) * 4;
    var i01 = (y1 * w + x0) * 4, i11 = (y1 * w + x1) * 4;
    var o = [0, 0, 0, 255];
    for (var c = 0; c < 3; c++) {
      var v = data[i00 + c] * (1 - dx) * (1 - dy) + data[i10 + c] * dx * (1 - dy) + data[i01 + c] * (1 - dx) * dy + data[i11 + c] * dx * dy;
      o[c] = v | 0;
    }
    return o;
  }
  function warp(src, norm) {
    if (isFull(norm)) return src;
    var pts = norm.map(function (p) { return { x: p.x * (src.width - 1), y: p.y * (src.height - 1) }; });
    var dw = Math.max(dist(pts[0], pts[1]), dist(pts[3], pts[2]));
    var dh = Math.max(dist(pts[0], pts[3]), dist(pts[1], pts[2]));
    var sc = Math.min(1, EDGE / Math.max(dw, dh, 1));
    dw = Math.max(2, Math.round(dw * sc));
    dh = Math.max(2, Math.round(dh * sc));
    var dest = [{ x: 0, y: 0 }, { x: dw, y: 0 }, { x: dw, y: dh }, { x: 0, y: dh }];
    var H = homography(dest, pts);
    if (!H) return bboxCrop(src, norm);
    var sctx = src.getContext("2d", { willReadFrequently: true });
    var sd = sctx.getImageData(0, 0, src.width, src.height).data;
    var out = document.createElement("canvas");
    out.width = dw; out.height = dh;
    var octx = out.getContext("2d");
    var img = octx.createImageData(dw, dh);
    var od = img.data;
    var sw = src.width, sh = src.height;
    for (var y = 0; y < dh; y++) {
      for (var x = 0; x < dw; x++) {
        var p = applyH(H, x + 0.5, y + 0.5);
        var px = sample(sd, sw, sh, p.x, p.y);
        var i = (y * dw + x) * 4;
        od[i] = px[0]; od[i + 1] = px[1]; od[i + 2] = px[2]; od[i + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    return out;
  }
  function bboxCrop(src, norm) {
    var xs = norm.map(function (c) { return c.x * src.width; });
    var ys = norm.map(function (c) { return c.y * src.height; });
    var x = Math.max(0, Math.floor(Math.min.apply(null, xs)));
    var y = Math.max(0, Math.floor(Math.min.apply(null, ys)));
    var x2 = Math.min(src.width, Math.ceil(Math.max.apply(null, xs)));
    var y2 = Math.min(src.height, Math.ceil(Math.max.apply(null, ys)));
    var c = document.createElement("canvas");
    c.width = Math.max(1, x2 - x); c.height = Math.max(1, y2 - y);
    c.getContext("2d").drawImage(src, x, y, c.width, c.height, 0, 0, c.width, c.height);
    return c;
  }
  function detectCorners(canvas) {
    var max = 360;
    var sc = Math.min(1, max / Math.max(canvas.width, canvas.height));
    var sw = Math.max(8, Math.round(canvas.width * sc));
    var sh = Math.max(8, Math.round(canvas.height * sc));
    var c = document.createElement("canvas");
    c.width = sw; c.height = sh;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(canvas, 0, 0, sw, sh);
    var d = ctx.getImageData(0, 0, sw, sh).data;
    var lum = new Float32Array(sw * sh);
    var i, x, y, p;
    for (i = 0; i < lum.length; i++) {
      p = i * 4;
      lum[i] = d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114;
    }
    var border = [];
    var m = Math.max(2, Math.round(Math.min(sw, sh) * 0.06));
    for (y = 0; y < sh; y++) {
      for (x = 0; x < sw; x++) {
        if (x < m || y < m || x >= sw - m || y >= sh - m) border.push(lum[y * sw + x]);
      }
    }
    border.sort(function (a, b) { return a - b; });
    var bg = border[border.length >> 1] || 0;
    if (bg >= 175) return null;
    var thr = bg + Math.max(36, (255 - bg) * 0.35);
    var mask = new Uint8Array(sw * sh);
    for (i = 0; i < lum.length; i++) if (lum[i] > thr) mask[i] = 1;
    var best = largestBlob(mask, sw, sh);
    if (!best || best.length < sw * sh * 0.12) return null;
    var pts = cornerPoints(best, sw, sh);
    if (!pts) return null;
    if (quadArea(pts) < 0.15 || quadArea(pts) > 0.97) return null;
    var cx = 0, cy = 0;
    pts.forEach(function (pt) { cx += pt.x; cy += pt.y; });
    cx /= 4; cy /= 4;
    pts = pts.map(function (pt) {
      return { x: clamp(pt.x + (pt.x - cx) * 0.015, 0, 1), y: clamp(pt.y + (pt.y - cy) * 0.015, 0, 1) };
    });
    return orderCorners(pts);
  }
  function largestBlob(mask, w, h) {
    var seen = new Uint8Array(w * h);
    var best = null;
    var qx = [], qy = [];
    for (var i = 0; i < mask.length; i++) {
      if (!mask[i] || seen[i]) continue;
      qx.length = 0; qy.length = 0;
      var head = 0;
      qx.push(i % w); qy.push((i / w) | 0);
      seen[i] = 1;
      var comp = [i];
      while (head < qx.length) {
        var x = qx[head], y = qy[head]; head++;
        var neigh = [1, 0, -1, 0, 0, 1, 0, -1];
        for (var k = 0; k < 4; k++) {
          var nx = x + neigh[k * 2], ny = y + neigh[k * 2 + 1];
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          var ni = ny * w + nx;
          if (!mask[ni] || seen[ni]) continue;
          seen[ni] = 1;
          comp.push(ni);
          qx.push(nx); qy.push(ny);
        }
      }
      if (!best || comp.length > best.length) best = comp;
    }
    return best;
  }
  function cornerPoints(idxs, w, h) {
    var tlS = 1e9, trS = 1e9, brS = 1e9, blS = 1e9;
    var tl, tr, br, bl, j, i, x, y;
    for (j = 0; j < idxs.length; j++) {
      i = idxs[j]; x = i % w; y = (i / w) | 0;
      if (x + y < tlS) { tlS = x + y; tl = i; }
      if (y - x < trS) { trS = y - x; tr = i; }
      if (-(x + y) < brS) { brS = -(x + y); br = i; }
      if (x - y < blS) { blS = x - y; bl = i; }
    }
    var raw = [tl, tr, br, bl];
    if (raw.some(function (n) { return n == null; })) return null;
    var uniq = {};
    raw.forEach(function (n) { uniq[n] = 1; });
    if (Object.keys(uniq).length < 4) return null;
    return raw.map(function (n) { return { x: (n % w) / (w - 1), y: ((n / w) | 0) / (h - 1) }; });
  }
  function fit(src, maxEdge) {
    var m = Math.max(src.width, src.height);
    if (!maxEdge || m <= maxEdge) return src;
    var sc = maxEdge / m;
    var c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(src.width * sc));
    c.height = Math.max(1, Math.round(src.height * sc));
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(src, 0, 0, c.width, c.height);
    return c;
  }
  function rotateCanvas(src, turns) {
    turns = ((turns % 4) + 4) % 4;
    if (!turns) return src;
    var w = src.width, h = src.height;
    var c = document.createElement("canvas");
    if (turns % 2) { c.width = h; c.height = w; } else { c.width = w; c.height = h; }
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.translate(c.width / 2, c.height / 2);
    ctx.rotate(turns * Math.PI / 2);
    ctx.drawImage(src, -w / 2, -h / 2);
    return c;
  }
  function filterCanvas(src, page) {
    var neutral = (!page.filter || page.filter === "original") && !page.brightness && !page.contrast;
    if (neutral) return src;
    var c = document.createElement("canvas");
    c.width = src.width; c.height = src.height;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    var img = ctx.getImageData(0, 0, c.width, c.height);
    var d = img.data;
    var f = Math.max(0.2, (100 + (page.contrast || 0)) / 100);
    var b = (page.brightness || 0) * 1.25;
    var mode = page.filter || "original";
    var n = d.length / 4;
    var lum = new Float32Array(n);
    var i, p, y, r, g, bl;
    for (i = 0; i < n; i++) {
      p = i * 4;
      lum[i] = d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114;
    }
    if (mode === "magic") magicMap(d, lum);
    else if (mode === "lighten") lightenMap(d, lum);
    if (mode === "bw") {
      var hist = new Array(256);
      for (i = 0; i < 256; i++) hist[i] = 0;
      for (i = 0; i < n; i++) {
        y = clamp8((lum[i] - 128) * f + 128 + b);
        hist[y]++;
      }
      var thr = otsu(hist, n);
      for (i = 0; i < n; i++) {
        y = clamp8((lum[i] - 128) * Math.max(f, 1.35) + 128 + b);
        var v = y >= thr ? 255 : 0;
        p = i * 4; d[p] = d[p + 1] = d[p + 2] = v;
      }
    } else if (mode === "gray" || mode === "magic") {
      for (i = 0; i < n; i++) {
        p = i * 4;
        y = mode === "gray" ? lum[i] : (d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114);
        if (mode === "gray") y = clamp8((y - 128) * f + 128 + b);
        else {
          r = clamp8((d[p] - 128) * f + 128 + b);
          g = clamp8((d[p + 1] - 128) * f + 128 + b);
          bl = clamp8((d[p + 2] - 128) * f + 128 + b);
          d[p] = r; d[p + 1] = g; d[p + 2] = bl;
          continue;
        }
        d[p] = d[p + 1] = d[p + 2] = y;
      }
    } else {
      for (i = 0; i < n; i++) {
        p = i * 4;
        d[p] = clamp8((d[p] - 128) * f + 128 + b);
        d[p + 1] = clamp8((d[p + 1] - 128) * f + 128 + b);
        d[p + 2] = clamp8((d[p + 2] - 128) * f + 128 + b);
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  function magicMap(d, lum) {
    var arr = Array.prototype.slice.call(lum).sort(function (a, b) { return a - b; });
    var lo = arr[Math.floor(arr.length * 0.05)] || 0;
    var hi = arr[Math.floor(arr.length * 0.96)] || 255;
    if (hi - lo < 20) { lo = 0; hi = 255; }
    for (var i = 0; i < lum.length; i++) {
      var t = clamp((lum[i] - lo) / (hi - lo), 0, 1);
      var yn = t < 0.42 ? Math.pow(t / 0.42, 0.9) * 70 : 70 + Math.pow((t - 0.42) / 0.58, 0.65) * 185;
      var p = i * 4;
      var y = Math.max(1, lum[i]);
      var gain = yn / y;
      var r = clamp8(d[p] * gain), g = clamp8(d[p + 1] * gain), b = clamp8(d[p + 2] * gain);
      var wh = yn > 205 ? (yn - 205) / 50 : 0;
      if (wh > 0) {
        r = clamp8(r + (255 - r) * wh);
        g = clamp8(g + (255 - g) * wh);
        b = clamp8(b + (255 - b) * wh);
      }
      d[p] = r; d[p + 1] = g; d[p + 2] = b;
    }
  }
  function lightenMap(d, lum) {
    for (var i = 0; i < lum.length; i++) {
      var y = lum[i];
      var gain = clamp8(y + 42) / Math.max(1, y);
      var p = i * 4;
      d[p] = clamp8(d[p] * gain);
      d[p + 1] = clamp8(d[p + 1] * gain);
      d[p + 2] = clamp8(d[p + 2] * gain);
    }
  }
  function otsu(hist, total) {
    var sum = 0, i, sumB = 0, wB = 0, max = 0, thr = 140;
    for (i = 0; i < 256; i++) sum += i * hist[i];
    for (i = 0; i < 256; i++) {
      wB += hist[i];
      if (!wB) continue;
      var wF = total - wB;
      if (!wF) break;
      sumB += i * hist[i];
      var mB = sumB / wB, mF = (sum - sumB) / wF;
      var v = wB * wF * (mB - mF) * (mB - mF);
      if (v > max) { max = v; thr = i; }
    }
    return thr;
  }
  function geometry(page) {
    var key = page.v + ":" + page.corners.map(function (c) { return c.x.toFixed(4) + "," + c.y.toFixed(4); }).join(";");
    if (page.geo && page.geoKey === key) return page.geo;
    page.geo = warp(page.src, page.corners);
    page.geoKey = key;
    return page.geo;
  }
  function previewOf(page, maxEdge) {
    return filterCanvas(fit(geometry(page), maxEdge || 1100), page);
  }
  function median(a) {
    if (!a.length) return 0;
    a = a.slice().sort(function (x, y) { return x - y; });
    return a[a.length >> 1];
  }
  function pageToMd(content) {
    var items = (content.items || []).filter(function (it) { return it.str != null; });
    var lines = [], cur = null;
    items.forEach(function (it) {
      var y = it.transform[5], h = Math.abs(it.transform[3]) || it.height || 10, x = it.transform[4];
      if (!cur || Math.abs(cur.y - y) > h * 0.5) { cur = { y: y, h: h, parts: [] }; lines.push(cur); }
      cur.parts.push({ x: x, s: it.str, w: it.width || 0 });
      cur.h = Math.max(cur.h, h);
      if (it.hasEOL) cur = null;
    });
    var med = median(lines.map(function (l) { return l.h; }));
    var out = [], prevY = null, prevH = med;
    lines.forEach(function (l) {
      l.parts.sort(function (a, b) { return a.x - b.x; });
      var txt = "", end = null;
      l.parts.forEach(function (p) {
        if (end != null && p.x - end > l.h * 0.25 && !/\s$/.test(txt) && !/^\s/.test(p.s)) txt += " ";
        txt += p.s;
        end = p.x + p.w;
      });
      txt = txt.replace(/\s+/g, " ").trim();
      if (!txt) return;
      var gap = prevY == null ? 0 : Math.abs(prevY - l.y);
      if (prevY != null && gap > Math.max(prevH, l.h) * 1.8) out.push("");
      if (med && l.h >= med * 1.35 && txt.length < 120) {
        if (out.length && out[out.length - 1] !== "") out.push("");
        out.push((l.h >= med * 1.7 ? "# " : "## ") + txt);
        out.push("");
      } else out.push(txt);
      prevY = l.y;
      prevH = l.h;
    });
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function makePage(canvas, extra) {
    extra = extra || {};
    return {
      id: ++seq,
      src: fit(canvas, EDGE),
      corners: detectCorners(canvas) || fullCorners(),
      filter: "original",
      brightness: 0,
      contrast: 0,
      v: 1,
      geo: null,
      geoKey: "",
      textLayer: extra.textLayer || "",
      sourceName: extra.sourceName || "camera"
    };
  }
  function notifyLimit() {
    var vars = { n: MAX };
    var note = $("limitNote");
    if (note) note.hidden = false;
    setKeyed(note, "scan.limit", vars);
    setKeyed($("status"), "scan.limit", vars);
    setKeyed($("editMsg"), "scan.limit", vars);
    setKeyed($("camMsg"), "scan.limit", vars);
  }
  function addPage(canvas, extra) {
    if (pages.length >= MAX) { notifyLimit(); return false; }
    pages.push(makePage(canvas, extra));
    cur = pages.length - 1;
    exported = false;
    return true;
  }
  function replaceCurrent(canvas) {
    var old = pages[cur];
    var p = makePage(canvas);
    exported = false;
    if (old) { p.filter = old.filter; p.brightness = old.brightness; p.contrast = old.contrast; }
    pages[cur] = p;
  }
  function canvasBlob(canvas, type, q) {
    return new Promise(function (ok) { canvas.toBlob(function (b) { ok(b); }, type, q); });
  }
  function showPanel(name) {
    ["start", "edit", "out", "done"].forEach(function (id) {
      $("panel" + id.charAt(0).toUpperCase() + id.slice(1)).hidden = id !== name;
    });
    document.querySelectorAll("#steps li").forEach(function (li) {
      li.classList.toggle("on", li.getAttribute("data-step") === name);
    });
    $("docbar").hidden = name === "done" ? false : false;
  }
  function refreshDoc() {
    var n = pages.length;
    setKeyed($("docCount"), n ? "scan.count" : "scan.countZero", n ? { n: n } : null);
    setKeyed($("docDate"), "scan.dateLine", { date: todayLabel() });
    $("btnToEdit").hidden = !n;
    $("btnToExport").hidden = !n;
    var hasText = pages.some(function (p) { return (p.textLayer || "").replace(/\s/g, "").length >= 20; });
    $("btnTextOnly").hidden = !hasText;
    $("stripStart").hidden = !n;
    if (n) setKeyed($("pageLabel"), "scan.pageLabel", { n: cur + 1, total: n });
  }
  function renderThumbs() {
    ["stripStart", "stripEdit"].forEach(function (id) {
      var el = $(id);
      el.innerHTML = pages.map(function (p, i) {
        return '<div class="thumb' + (i === cur ? " on" : "") + '" data-i="' + i + '" role="button" tabindex="0">' +
          '<img alt="" data-thumb="' + i + '" /><span class="tn">' + (i + 1) + '</span>' +
          '<button type="button" class="x" data-act="del" aria-label="' + tr("scan.delete") + '">×</button></div>';
      }).join("");
      pages.forEach(function (p, i) {
        var img = el.querySelector('[data-thumb="' + i + '"]');
        try {
          var small = previewOf(p, 180);
          img.src = small.toDataURL("image/jpeg", 0.7);
        } catch (e) {}
      });
      bindStrip(el);
    });
  }
  function bindStrip(el) {
    el.querySelectorAll(".thumb").forEach(function (thumb) {
      thumb.addEventListener("pointerdown", onThumbDown);
      var del = thumb.querySelector("[data-act=del]");
      if (del) del.addEventListener("click", function (e) {
        e.stopPropagation();
        askDelete(+thumb.dataset.i);
      });
    });
  }
  function onThumbDown(e) {
    if (e.target.closest("[data-act]")) return;
    var thumb = e.currentTarget;
    drag = { from: +thumb.dataset.i, x: e.clientX, y: e.clientY, moved: false, pointerId: e.pointerId };
    thumb.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e) {
    if (cornerDrag && e.pointerId === cornerDrag.pointerId) {
      moveCorner(e);
      return;
    }
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 10) drag.moved = true;
    var hit = document.elementFromPoint(e.clientX, e.clientY);
    var t = hit && hit.closest && hit.closest(".thumb");
    document.querySelectorAll(".thumb").forEach(function (n) { n.classList.remove("dragover"); });
    if (t) t.classList.add("dragover");
  }
  function onPointerUp(e) {
    if (cornerDrag && e.pointerId === cornerDrag.pointerId) {
      finishCorner();
      return;
    }
    if (!drag || e.pointerId !== drag.pointerId) return;
    var from = drag.from, moved = drag.moved;
    var hit = document.elementFromPoint(e.clientX, e.clientY);
    var t = hit && hit.closest && hit.closest(".thumb");
    var to = t ? +t.dataset.i : from;
    drag = null;
    document.querySelectorAll(".thumb").forEach(function (n) { n.classList.remove("dragover"); });
    if (moved && to !== from && to >= 0) {
      var item = pages.splice(from, 1)[0];
      pages.splice(to, 0, item);
      if (cur === from) cur = to;
      else if (from < cur && to >= cur) cur--;
      else if (from > cur && to <= cur) cur++;
      renderAll();
      return;
    }
    if (!moved) {
      cur = from;
      showPanel("edit");
      renderAll();
    }
  }
  var pendingDelete = -1;
  function askDelete(i) {
    if (i < 0 || i >= pages.length) return;
    pendingDelete = i;
    $("delDialog").hidden = false;
  }
  function closeDelete() {
    pendingDelete = -1;
    $("delDialog").hidden = true;
  }
  function deleteAt(i) {
    if (i < 0 || i >= pages.length) return;
    pages.splice(i, 1);
    exported = false;
    if (cur >= pages.length) cur = Math.max(0, pages.length - 1);
    if (!pages.length) { cornerMode = false; showPanel("start"); }
    renderAll();
  }
  function layoutQuad() {
    var page = pages[cur];
    var layer = $("quadLayer");
    if (!cornerMode || !page) { layer.hidden = true; $("cornerHelp").hidden = true; $("btnCornersDone").hidden = true; $("btnCorners").hidden = false; return; }
    layer.hidden = false;
    $("cornerHelp").hidden = false;
    $("btnCorners").hidden = true;
    $("btnCornersDone").hidden = false;
    var pts = page.corners.map(function (c) { return (c.x * 100) + "," + (c.y * 100); }).join(" ");
    $("maskPoly").setAttribute("points", pts);
    $("linePoly").setAttribute("points", pts);
    layer.querySelectorAll(".handle").forEach(function (h, i) {
      h.style.left = (page.corners[i].x * 100) + "%";
      h.style.top = (page.corners[i].y * 100) + "%";
    });
    setKeyed($("edgeNote"), isFull(page.corners) ? "scan.noEdge" : "scan.edgeOk");
  }
  function showView(canvas) {
    canvasBlob(canvas, "image/jpeg", 0.84).then(function (blob) {
      if (!blob) return;
      if (viewUrl) URL.revokeObjectURL(viewUrl);
      viewUrl = URL.createObjectURL(blob);
      var img = $("view");
      img.alt = tr("scan.previewAlt");
      img.onload = layoutQuad;
      img.src = viewUrl;
    });
  }
  function renderView() {
    var page = pages[cur];
    if (!page) return;
    syncControls();
    if (cornerMode) showView(fit(page.src, 1400));
    else showView(previewOf(page, 1200));
    layoutQuad();
  }
  function syncControls() {
    var page = pages[cur];
    if (!page) return;
    $("bright").value = page.brightness;
    $("contrast").value = page.contrast;
    document.querySelectorAll(".fbtn").forEach(function (b) {
      var on = b.dataset.filter === page.filter;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function renderAll() {
    refreshDoc();
    renderThumbs();
    if (!$("panelEdit").hidden) renderView();
    updateCamCount();
  }
  function scheduleView() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderView, 40);
  }
  function targets() {
    if (scopeAll) return pages;
    return pages[cur] ? [pages[cur]] : [];
  }
  function setFilter(name) {
    targets().forEach(function (p) { p.filter = name; });
    if (cornerMode) cornerMode = false;
    renderAll();
  }
  function onSlide() {
    var page = pages[cur];
    if (!page) return;
    var br = +$("bright").value, ct = +$("contrast").value;
    targets().forEach(function (p) { p.brightness = br; p.contrast = ct; });
    if (!cornerMode) scheduleView();
  }
  function rotateCurrent(turns) {
    var page = pages[cur];
    if (!page) return;
    page.src = rotateCanvas(page.src, turns);
    var pts = page.corners.map(function (pt) { return { x: pt.x, y: pt.y }; });
    for (var i = 0; i < turns; i++) pts = pts.map(function (pt) { return { x: 1 - pt.y, y: pt.x }; });
    page.corners = orderCorners(pts);
    page.v++; page.geo = null;
    setKeyed($("editMsg"), "scan.rotated");
    renderAll();
  }
  function redetect() {
    var page = pages[cur];
    if (!page) return;
    var found = detectCorners(page.src);
    page.corners = found || fullCorners();
    page.v++; page.geo = null;
    cornerMode = true;
    setKeyed($("edgeNote"), found ? "scan.edgeOk" : "scan.noEdge");
    renderAll();
  }
  function moveCorner(e) {
    var img = $("view");
    var r = img.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var x = clamp((e.clientX - r.left) / r.width, 0, 1);
    var y = clamp((e.clientY - r.top) / r.height, 0, 1);
    pages[cur].corners[cornerDrag.i] = { x: x, y: y };
    pages[cur].geo = null;
    layoutQuad();
  }
  function finishCorner() {
    var page = pages[cur];
    if (page && quadArea(page.corners) < 0.02) page.corners = cornerDrag.before;
    if (page) { page.v++; page.geo = null; }
    cornerDrag = null;
    layoutQuad();
  }
  function stopStream() {
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null;
    var v = $("camVideo");
    if (v) v.srcObject = null;
  }
  function updateCamCount() {
    $("camCount").textContent = String(pages.length);
    $("camThumbWrap").hidden = !pages.length;
    $("btnCamDone").disabled = !pages.length;
  }
  function updateCamThumb() {
    updateCamCount();
    var page = pages[pages.length - 1];
    if (!page) return;
    var small = fit(page.src, 160);
    if (thumbUrl) URL.revokeObjectURL(thumbUrl);
    canvasBlob(small, "image/jpeg", 0.7).then(function (blob) {
      if (!blob) return;
      thumbUrl = URL.createObjectURL(blob);
      $("camThumb").src = thumbUrl;
    });
  }
  async function openCamera(mode) {
    camMode = mode || "batch";
    $("cam").hidden = false;
    $("camMsg").textContent = "";
    updateCamCount();
    if (pages.length) updateCamThumb();
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no-cam");
      stopStream();
      var s;
      try {
        s = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } }
        });
      } catch (e1) {
        s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { width: { ideal: 1920 }, height: { ideal: 1080 } } });
      }
      stream = s;
      var v = $("camVideo");
      v.srcObject = s;
      await v.play();
      $("camFallback").hidden = true;
    } catch (e2) {
      stopStream();
      $("camFallback").hidden = false;
    }
  }
  function closeCamera() {
    stopStream();
    $("cam").hidden = true;
    renderAll();
  }
  function grabFrame() {
    var v = $("camVideo");
    if (!v.videoWidth) return null;
    var vw = v.videoWidth, vh = v.videoHeight;
    var rect = v.getBoundingClientRect();
    var sx = 0, sy = 0, sw = vw, sh = vh;
    if (rect.width > 2 && rect.height > 2) {
      var scale = Math.max(rect.width / vw, rect.height / vh);
      sx = ((vw * scale - rect.width) / 2) / scale;
      sy = ((vh * scale - rect.height) / 2) / scale;
      sw = rect.width / scale;
      sh = rect.height / scale;
    }
    sx = clamp(sx, 0, vw - 1); sy = clamp(sy, 0, vh - 1);
    sw = Math.max(1, Math.min(sw, vw - sx));
    sh = Math.max(1, Math.min(sh, vh - sy));
    var c = document.createElement("canvas");
    c.width = Math.round(sw); c.height = Math.round(sh);
    c.getContext("2d").drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  }
  function flash() {
    var el = $("flash");
    el.classList.add("on");
    setTimeout(function () { el.classList.remove("on"); }, 140);
  }
  function afterShot(canvas) {
    if (camMode === "retake" && pages.length) {
      replaceCurrent(canvas);
      closeCamera();
      cornerMode = true;
      showPanel("edit");
      renderAll();
      return;
    }
    if (!addPage(canvas)) return;
    flash();
    updateCamThumb();
  }
  async function shutter() {
    if (stream && $("camVideo").videoWidth) {
      var c = grabFrame();
      if (!c) { setKeyed($("camMsg"), "scan.camWait"); return; }
      flash();
      afterShot(c);
      return;
    }
    $("fileCam").click();
  }
  function kind(file) {
    var n = (file.name || "").toLowerCase();
    var t = file.type || "";
    if (t === "application/pdf" || n.endsWith(".pdf")) return "pdf";
    if (t.indexOf("image/") === 0 || /\.(jpe?g|png|webp|gif|bmp)$/.test(n)) return "image";
    return "";
  }
  function loadImage(file) {
    return new Promise(function (ok, fail) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); ok(img); };
      img.onerror = function () { URL.revokeObjectURL(url); fail(new Error("img")); };
      img.src = url;
    });
  }
  async function fileToCanvas(file) {
    var bmp = null;
    try { bmp = await createImageBitmap(file); } catch (e) { bmp = await loadImage(file); }
    var c = document.createElement("canvas");
    c.width = bmp.width; c.height = bmp.height;
    c.getContext("2d").drawImage(bmp, 0, 0);
    if (bmp.close) bmp.close();
    return c;
  }
  async function pdfToCanvases(file) {
    var pdfjs = await C.pdfjs();
    var data = new Uint8Array(await file.arrayBuffer());
    var doc;
    try { doc = await pdfjs.getDocument({ data: data }).promise; }
    catch (e) {
      if (e && (e.name === "PasswordException" || /password/i.test(String(e && e.message || "")))) {
        var err = new Error("lock"); err.code = "lock"; throw err;
      }
      throw e;
    }
    var out = [];
    for (var i = 1; i <= doc.numPages; i++) {
      if (pages.length + out.length >= MAX) { out.limited = true; break; }
      var page = await doc.getPage(i);
      var textLayer = "";
      try { textLayer = pageToMd(await page.getTextContent()); } catch (e1) { textLayer = ""; }
      var base = page.getViewport({ scale: 1 });
      var scale = Math.min(2, EDGE / Math.max(base.width, base.height));
      var vp = page.getViewport({ scale: scale });
      var c = document.createElement("canvas");
      c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      out.push({ canvas: c, textLayer: textLayer });
    }
    return out;
  }
  async function addFiles(list) {
    setKeyed($("status"), "scan.importing");
    var n = 0, i, f, k;
    for (i = 0; i < list.length; i++) {
      f = list[i]; k = kind(f);
      if (!k) { setKeyed($("status"), "scan.badType", { name: f.name || "" }); continue; }
      try {
        if (k === "pdf") {
          var cs = await pdfToCanvases(f);
          if (cs.limited) notifyLimit();
          cs.forEach(function (item) {
            if (addPage(item.canvas, { textLayer: item.textLayer, sourceName: f.name || "pdf" })) n++;
          });
        } else {
          if (camMode === "retake" && !$("cam").hidden && pages.length && list.length === 1 && f === list[0] && $("fileCam").dataset.retake === "1") {
            replaceCurrent(await fileToCanvas(f));
            $("fileCam").dataset.retake = "";
            closeCamera();
            cornerMode = true;
            showPanel("edit");
            renderAll();
            return;
          }
          if (addPage(await fileToCanvas(f), { sourceName: f.name || "image" })) n++;
        }
      } catch (e) {
        var key = e && e.code === "lock" ? "scan.pdfLock" : (k === "pdf" ? "scan.pdfBad" : "scan.imgBad");
        setKeyed($("status"), key, { name: f.name || "" });
      }
    }
    if (n && $("limitNote").hidden) setKeyed($("status"), "scan.added", { n: n });
    if (!$("cam").hidden) updateCamThumb();
    else if (n) {
      var digital = pages.some(function (p) { return (p.textLayer || "").replace(/\s/g, "").length >= 20; });
      if (digital) showPanel("start");
      else { cur = pages.length - 1; cornerMode = true; showPanel("edit"); }
    }
    renderAll();
  }
  function safeName(raw) {
    var n = String(raw || "").trim().replace(/[\\/:*?"<>|]/g, "").replace(/\.(pdf|docx)$/i, "");
    if (!n) n = defaultName();
    return n.slice(0, 80);
  }
  function formatSize(n) {
    if (n < 1024) return n + " B";
    if (n < 1024 * 1024) return Math.round(n / 1024) + " KB";
    return (n / (1024 * 1024)).toFixed(1) + " MB";
  }
  async function ocrCanvas(canvas) {
    var worker = await C.tesseract(function (m) {
      if (m && /load|initial/i.test(m.status || "")) setKeyed($("exportMsg"), "scan.ocrLoad");
    });
    var r = await worker.recognize(canvas);
    return String((r && r.data && r.data.text) || "").replace(/\u0000/g, "").replace(/[ \t]+\n/g, "\n").trim();
  }
  async function renderOutputs(withOcr) {
    var out = [];
    for (var i = 0; i < pages.length; i++) {
      if (stopExport) throw new Error("stop");
      setKeyed($("exportMsg"), "scan.rendering", { n: i + 1, total: pages.length });
      $("exportFill").style.width = Math.round((i / pages.length) * 100) + "%";
      var toned = filterCanvas(geometry(pages[i]), pages[i]);
      var blob = await canvasBlob(toned, "image/jpeg", 0.86);
      var text = "";
      if (withOcr) {
        setKeyed($("exportMsg"), "scan.ocrRun", { n: i + 1, total: pages.length });
        text = await ocrCanvas(toned);
      }
      out.push({ bytes: new Uint8Array(await blob.arrayBuffer()), w: toned.width, h: toned.height, text: text });
    }
    $("exportFill").style.width = "100%";
    return out;
  }
  async function buildPdf(items, sizeName, marginName) {
    var doc = await PDFLib.PDFDocument.create();
    var margins = { none: 0, narrow: 28, normal: 50 };
    var m = margins[marginName] != null ? margins[marginName] : 28;
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var img = await doc.embedJpg(item.bytes);
      var pw, ph;
      if (sizeName === "letter") { pw = 612; ph = 792; }
      else if (sizeName === "auto") {
        var long = 842;
        if (item.h >= item.w) { ph = long; pw = long * item.w / item.h; }
        else { pw = long; ph = long * item.h / item.w; }
      } else { pw = 595.28; ph = 841.89; }
      if (sizeName !== "auto") {
        if (item.w > item.h && ph > pw) { var t = pw; pw = ph; ph = t; }
        if (item.h >= item.w && pw > ph) { var t2 = pw; pw = ph; ph = t2; }
      }
      var page = doc.addPage([pw, ph]);
      var maxW = Math.max(10, pw - m * 2), maxH = Math.max(10, ph - m * 2);
      var dw = maxW, dh = dw * item.h / item.w;
      if (dh > maxH) { dh = maxH; dw = dh * item.w / item.h; }
      page.drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
    }
    var saved = await doc.save();
    return new Blob([saved], { type: "application/pdf" });
  }
  function xmlEscape(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function fitEmu(w, h) {
    var maxCx = 10466 * 635, maxCy = 15398 * 635;
    var cx = maxCx, cy = Math.round(cx * h / Math.max(1, w));
    if (cy > maxCy) { cy = maxCy; cx = Math.round(cy * w / Math.max(1, h)); }
    return { cx: cx, cy: cy };
  }
  function drawingXml(idx, cx, cy) {
    return '<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">' +
      '<wp:extent cx="' + cx + '" cy="' + cy + '"/>' +
      '<wp:docPr id="' + idx + '" name="page' + idx + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:pic><pic:nvPicPr><pic:cNvPr id="' + idx + '" name="page' + idx + '.jpg"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="rId' + idx + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm>' +
      '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>' +
      '</a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  }
  function textXml(text) {
    return String(text || "").split(/\n/).map(function (line) {
      return '<w:p><w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:sz w:val="26"/></w:rPr><w:t xml:space="preserve">' + xmlEscape(line) + '</w:t></w:r></w:p>';
    }).join("");
  }
  async function buildDocx(items, keepImage) {
    var JSZip = await C.jszip();
    var zip = new JSZip();
    var body = "";
    var rels = "";
    items.forEach(function (item, i) {
      var id = i + 1;
      if (i) body += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      if (keepImage) {
        var box = fitEmu(item.w, item.h);
        body += drawingXml(id, box.cx, box.cy);
        zip.file("word/media/page" + id + ".jpg", item.bytes);
        rels += '<Relationship Id="rId' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/page' + id + '.jpg"/>';
      }
      if (item.text) body += textXml(item.text);
    });
    body += '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/></w:sectPr>';
    var documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><w:body>' +
      body + '</w:body></w:document>';
    zip.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpg" ContentType="image/jpeg"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '</Types>');
    zip.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '</Relationships>');
    zip.file("word/_rels/document.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rels + '</Relationships>');
    zip.file("word/document.xml", documentXml);
    zip.file("docProps/core.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' +
      xmlEscape(safeName($("docName").value)) + '</dc:title></cp:coreProperties>');
    return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  function fillShareLinks() {
    var text = tr("scan.shareText");
    var page = location.href.split("?")[0];
    $("mailLink").href = "mailto:?subject=" + encodeURIComponent(tr("scan.mailSub")) + "&body=" + encodeURIComponent(tr("scan.mailBody"));
    $("tgLink").href = "https://t.me/share/url?url=" + encodeURIComponent(page) + "&text=" + encodeURIComponent(text);
    $("fbLink").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(page);
    $("vbLink").href = "viber://forward?text=" + encodeURIComponent(text + " " + page);
    var payload = "";
    try { payload = btoa(unescape(encodeURIComponent(JSON.stringify({ url: page, title: text })))); } catch (e) {}
    $("zaloLink").href = "https://sp.zalo.me/share_inline?d=" + encodeURIComponent(payload);
    ["tgLink", "fbLink", "zaloLink"].forEach(function (id) {
      $(id).target = "_blank";
      $(id).rel = "noopener";
    });
  }
  function outputKind() {
    var el = document.querySelector('input[name="kind"]:checked');
    return el ? el.value : "pdf";
  }
  function syncOut() {
    var kind = outputKind();
    var word = kind === "word";
    var text = kind === "md" || kind === "txt";
    $("pdfOpts").hidden = kind !== "pdf";
    $("pdfHint").hidden = kind !== "pdf";
    $("wordOpts").hidden = !word;
    $("textOpts").hidden = !text;
    $("keepWrap").hidden = !word || !$("optOcr").checked;
  }
  function showDoneFile(blob, name, mime, preview) {
    lastBlob = blob; lastName = name; lastMime = mime; lastText = preview || "";
    $("doneName").textContent = name;
    $("doneName").dataset.k = "";
    setKeyed($("doneMeta"), "scan.doneMeta", { pages: String(pages.length), size: formatSize(blob.size) });
    $("doneMsg").textContent = "";
    $("btnCopy").hidden = !preview;
    $("textPreview").hidden = !preview;
    $("textPreview").textContent = preview || "";
    fillShareLinks();
    showPanel("done");
    if (window.CongCu && CongCu.download) CongCu.download(blob, name);
    exported = true;
  }
  function toPlain(md) {
    return md.replace(/<!-- (.*?) -->/g, function (_, inner) { return "--- " + inner + " ---"; }).replace(/^#+ /gm, "");
  }
  async function textOfPage(p, label) {
    var layer = p.textLayer || "";
    var thin = layer.replace(/\s/g, "").length < 20;
    var useOcr = $("optTextOcr").checked && (thin || $("optTextForce").checked);
    if (!useOcr) return layer;
    if (stopExport) throw new Error("stop");
    setKeyed($("exportMsg"), "scan.ocrRun", label);
    return ocrCanvas(filterCanvas(geometry(p), p));
  }
  async function exportText(ext) {
    var groups = [];
    var index = {};
    pages.forEach(function (p) {
      var key = p.sourceName || "camera";
      if (index[key] == null) { index[key] = groups.length; groups.push({ name: key, pages: [] }); }
      groups[index[key]].pages.push(p);
    });
    var files = [];
    var preview = [];
    var any = false;
    for (var g = 0; g < groups.length; g++) {
      var parts = [];
      var list = groups[g].pages;
      for (var i = 0; i < list.length; i++) {
        if (stopExport) throw new Error("stop");
        $("exportFill").style.width = Math.round(((g + i / list.length) / groups.length) * 100) + "%";
        var body = await textOfPage(list[i], { n: i + 1, total: list.length });
        if ((body || "").trim()) any = true;
        else body = tr("scan.emptyPage");
        var mark = tr("scan.pageMark", { n: String(i + 1) });
        parts.push("<!-- " + mark + " -->\n\n" + body);
      }
      var md = "# " + C.baseName(groups[g].name) + "\n\n" + parts.join("\n\n") + "\n";
      var out = ext === "txt" ? toPlain(md) : md;
      files.push({ name: C.baseName(groups[g].name) + "." + ext, text: out });
      preview.push(out);
    }
    if (!any) { setKeyed($("exportMsg"), "scan.needOcr"); return; }
    var joined = preview.join("\n");
    var base = safeName($("docName").value);
    var blob, name, mime;
    if (files.length === 1) {
      blob = new Blob([files[0].text], { type: "text/plain;charset=utf-8" });
      name = base + "." + ext;
      mime = "text/plain";
    } else {
      var JSZip = await C.jszip();
      var zip = new JSZip();
      files.forEach(function (f) { zip.file(f.name, f.text); });
      blob = await zip.generateAsync({ type: "blob" });
      name = base + ".zip";
      mime = "application/zip";
    }
    $("exportFill").style.width = "100%";
    showDoneFile(blob, name, mime, joined);
  }
  async function doExport() {
    if (!pages.length) { setKeyed($("exportMsg"), "scan.needPage"); return; }
    var btn = $("btnExport");
    btn.disabled = true;
    stopExport = false;
    $("btnStop").hidden = false;
    $("exportBar").hidden = false;
    try {
      var kind = outputKind();
      if (kind === "md" || kind === "txt") { await exportText(kind); return; }
      var word = kind === "word";
      var ocr = word && $("optOcr").checked;
      var keep = !word || !ocr || $("optKeep").checked;
      var items = await renderOutputs(ocr);
      if (ocr && !keep && !items.some(function (it) { return it.text && it.text.trim(); })) {
        setKeyed($("exportMsg"), "scan.ocrEmpty");
        return;
      }
      var base = safeName($("docName").value);
      var blob, name, mime;
      if (!word) {
        var size = document.querySelector('input[name="psize"]:checked').value;
        var margin = document.querySelector('input[name="pmargin"]:checked').value;
        blob = await buildPdf(items, size, margin);
        name = base + ".pdf";
        mime = "application/pdf";
      } else {
        blob = await buildDocx(items, keep);
        name = base + ".docx";
        mime = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      }
      showDoneFile(blob, name, mime, "");
    } catch (e) {
      if (e && e.message === "stop") setKeyed($("exportMsg"), "scan.stopped");
      else setKeyed($("exportMsg"), "scan.exportFail");
    } finally {
      btn.disabled = false;
      $("btnStop").hidden = true;
    }
  }
  async function doShare() {
    if (!lastBlob) return;
    var file = new File([lastBlob], lastName, { type: lastMime });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: lastName, text: tr("scan.shareText") });
        exported = true;
        setKeyed($("doneMsg"), "scan.shareOk");
        return;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return;
    }
    if (window.CongCu && CongCu.download) CongCu.download(lastBlob, lastName);
    exported = true;
    setKeyed($("doneMsg"), "scan.shareDown");
  }
  function shareDb() {
    return new Promise(function (ok, fail) {
      var req = indexedDB.open("knks-scan-share", 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains("files")) req.result.createObjectStore("files");
      };
      req.onsuccess = function () { ok(req.result); };
      req.onerror = function () { fail(req.error); };
    });
  }
  async function loadShared() {
    if (!/[?&]shared=1(?:&|$)/.test(location.search)) return;
    try { history.replaceState(null, "", location.pathname); } catch (e) {}
    try {
      var db = await shareDb();
      var payload = await new Promise(function (ok) {
        var tx = db.transaction("files", "readwrite");
        var store = tx.objectStore("files");
        var req = store.get("inbox");
        req.onsuccess = function () {
          var val = req.result || [];
          store.delete("inbox");
          ok(val);
        };
        req.onerror = function () { ok([]); };
      });
      db.close();
      if (!payload.length) return;
      var files = payload.map(function (p) { return new File([p.buf], p.name || "share", { type: p.type || "" }); });
      await addFiles(files);
      setKeyed($("status"), "scan.sharedIn", { n: files.length });
    } catch (e) {}
  }
  function boot() {
    if (!$("docName").value) $("docName").value = defaultName();
    C.setupDrop($("drop"), function (files) { camMode = "batch"; addFiles(files); });
    $("btnCam").addEventListener("click", function () { openCamera("batch"); });
    $("btnPick").addEventListener("click", function () { camMode = "batch"; $("filePick").click(); });
    $("filePick").addEventListener("change", function () {
      var list = [].slice.call($("filePick").files || []);
      $("filePick").value = "";
      if (list.length) addFiles(list);
    });
    $("fileCam").addEventListener("change", function () {
      var f = $("fileCam").files && $("fileCam").files[0];
      $("fileCam").value = "";
      if (!f) return;
      if (camMode === "retake") $("fileCam").dataset.retake = "1";
      addFiles([f]);
    });
    $("btnToEdit").addEventListener("click", function () { if (pages.length) { showPanel("edit"); renderAll(); } });
    $("btnToExport").addEventListener("click", function () { if (pages.length) showPanel("out"); });
    $("btnBackStart").addEventListener("click", function () { showPanel("start"); renderAll(); });
    $("btnEditExport").addEventListener("click", function () { showPanel("out"); });
    $("btnBackEdit").addEventListener("click", function () { showPanel("edit"); renderAll(); });
    $("btnShutter").addEventListener("click", shutter);
    $("btnCamClose").addEventListener("click", closeCamera);
    $("btnCamDone").addEventListener("click", function () {
      if (!pages.length) return;
      closeCamera();
      cur = pages.length - 1;
      cornerMode = true;
      showPanel("edit");
      renderAll();
    });
    $("btnCamImport").addEventListener("click", function () { camMode = "batch"; $("filePick").click(); });
    $("btnCorners").addEventListener("click", function () { cornerMode = true; renderView(); });
    $("btnCornersDone").addEventListener("click", function () { cornerMode = false; renderView(); });
    $("btnDetect").addEventListener("click", redetect);
    $("btnRotL").addEventListener("click", function () { rotateCurrent(3); });
    $("btnRotR").addEventListener("click", function () { rotateCurrent(1); });
    $("btnRetake").addEventListener("click", function () { if (pages.length) openCamera("retake"); });
    $("btnAdd").addEventListener("click", function () { openCamera("batch"); });
    $("btnDelete").addEventListener("click", function () { if (pages.length) askDelete(cur); });
    $("delCancel").addEventListener("click", closeDelete);
    $("delOk").addEventListener("click", function () {
      var i = pendingDelete;
      closeDelete();
      deleteAt(i);
    });
    $("delDialog").addEventListener("click", function (e) { if (e.target === $("delDialog")) closeDelete(); });
    document.querySelectorAll(".fbtn").forEach(function (b) {
      b.addEventListener("click", function () { setFilter(b.dataset.filter); });
    });
    $("scopeOne").addEventListener("click", function () {
      scopeAll = false;
      $("scopeOne").setAttribute("aria-pressed", "true");
      $("scopeAll").setAttribute("aria-pressed", "false");
    });
    $("scopeAll").addEventListener("click", function () {
      scopeAll = true;
      $("scopeOne").setAttribute("aria-pressed", "false");
      $("scopeAll").setAttribute("aria-pressed", "true");
      onSlide();
      renderThumbs();
    });
    $("bright").addEventListener("input", onSlide);
    $("contrast").addEventListener("input", onSlide);
    $("bright").addEventListener("change", renderThumbs);
    $("contrast").addEventListener("change", renderThumbs);
    document.querySelectorAll(".handle").forEach(function (h) {
      h.addEventListener("pointerdown", function (e) {
        if (!pages[cur]) return;
        e.preventDefault();
        e.stopPropagation();
        cornerDrag = {
          i: +h.dataset.c,
          pointerId: e.pointerId,
          before: pages[cur].corners.map(function (c) { return { x: c.x, y: c.y }; })
        };
        h.setPointerCapture(e.pointerId);
      });
    });
    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp);
    document.addEventListener("pointercancel", onPointerUp);
    $("outPdf").addEventListener("change", syncOut);
    $("outWord").addEventListener("change", syncOut);
    $("outMd").addEventListener("change", syncOut);
    $("outTxt").addEventListener("change", syncOut);
    $("btnStop").addEventListener("click", function () { stopExport = true; });
    $("btnTextOnly").addEventListener("click", function () {
      $("outMd").checked = true;
      syncOut();
      showPanel("out");
    });
    $("btnCopy").addEventListener("click", function () {
      var t = $("textPreview").textContent || "";
      if (!t) return;
      var done = function () { setKeyed($("doneMsg"), "scan.copyDone"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done);
      else done();
    });
    $("optOcr").addEventListener("change", syncOut);
    $("btnExport").addEventListener("click", doExport);
    $("btnDownload").addEventListener("click", function () { if (lastBlob) C.download(lastBlob, lastName); });
    $("btnShare").addEventListener("click", doShare);
    $("btnAgain").addEventListener("click", function () { showPanel("out"); });
    $("btnMore").addEventListener("click", function () { openCamera("batch"); });
    window.addEventListener("knks-lang", function () { refreshKeyed(); fillShareLinks(); renderAll(); });
    window.addEventListener("beforeunload", function (e) {
      if (pages.length && !exported) { e.preventDefault(); e.returnValue = ""; }
    });
    window.KNKS_HAS_UNSAVED = function () { return pages.length > 0 && !exported; };
    window.addEventListener("pagehide", stopStream);
    showPanel("start");
    refreshDoc();
    syncOut();
    loadShared();
  }
  window.ScanTool = {
    pages: function () {
      return pages.map(function (p) {
        return { filter: p.filter, brightness: p.brightness, contrast: p.contrast, text: (p.textLayer || "").slice(0, 120), corners: p.corners.map(function (c) { return { x: c.x, y: c.y }; }) };
      });
    },
    count: function () { return pages.length; }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
