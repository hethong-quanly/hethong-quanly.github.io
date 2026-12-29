/* Tab Bình luận khoa học hình sự — mục lục 209 điều + trình xem pdf.js. */
(function (g) {
  "use strict";

  var DATA = g.KNKS_BINH_LUAN;
  var PDFJS_SRC = "../../static/vendor/pdfjs/pdf.min.js";
  var WORKER_SRC = "../../static/vendor/pdfjs/pdf.worker.min.js";
  var pdfjsLoading = null;
  var viewer = {
    doc: null,
    url: "",
    file: "",
    title: "",
    page: 1,
    pages: 1,
    zoom: 1,
    rendering: false,
    pending: null
  };

  function el(id) { return document.getElementById(id); }

  function fold(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "d")
      .toLowerCase();
  }

  function loadPdfJs() {
    if (g.pdfjsLib) {
      g.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_SRC;
      return Promise.resolve(g.pdfjsLib);
    }
    if (pdfjsLoading) return pdfjsLoading;
    pdfjsLoading = new Promise(function (ok, fail) {
      var s = document.createElement("script");
      s.src = PDFJS_SRC;
      s.onload = function () {
        if (!g.pdfjsLib) { fail(new Error("pdfjs")); return; }
        g.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER_SRC;
        ok(g.pdfjsLib);
      };
      s.onerror = function () { pdfjsLoading = null; fail(new Error("pdfjs")); };
      document.head.appendChild(s);
    });
    return pdfjsLoading;
  }

  function chapterByDieu(n) {
    var list = DATA.chuong;
    for (var i = 0; i < list.length; i++) {
      if (n >= list[i].tu && n <= list[i].den) return list[i];
    }
    return null;
  }

  function articleHaystack(ch, art) {
    var bits = [
      String(art.dieu),
      "dieu " + art.dieu,
      art.ten,
      ch.ten,
      "chuong " + ch.so,
      ch.roman
    ];
    if (g.KNKS_I18N && typeof g.KNKS_I18N.translate === "function") {
      bits.push(g.KNKS_I18N.translate(art.ten));
      bits.push(g.KNKS_I18N.translate(ch.ten));
    }
    return fold(bits.join(" "));
  }

  function matches(ch, art, q) {
    if (!q) return true;
    var n = q.replace(/^dieu\s+/, "").trim();
    if (/^\d+$/.test(n) && String(art.dieu) === n) return true;
    return articleHaystack(ch, art).indexOf(fold(q)) >= 0;
  }

  function renderList() {
    var box = el("bl-list");
    if (!box || !DATA) return;
    var q = (el("bl-q") && el("bl-q").value) || "";
    var html = "";
    var shown = 0;
    DATA.chuong.forEach(function (ch) {
      var arts = ch.dieu.filter(function (a) { return matches(ch, a, q); });
      if (!arts.length) return;
      shown += arts.length;
      var open = q ? " open" : "";
      html += '<details class="bl-ch card"' + open + ">";
      html += "<summary class=\"bl-sum\"><span class=\"bl-sum-title\">Chương " + ch.roman + ". " + ch.ten + "</span>";
      html += '<span class="bl-meta">Điều ' + ch.tu + "–" + ch.den + " · Tổng số trang " + ch.trang + " · " + arts.length + " điều</span>";
      html += '<span class="row bl-actions">';
      html += '<button class="btn" type="button" data-bl-xem="' + ch.so + '">Xem PDF</button>';
      html += '<a class="btn" href="' + ch.file + '" download="' + ch.file.split("/").pop() + '">Tải về</a>';
      html += "</span></summary><div class=\"bl-arts\">";
      arts.forEach(function (a) {
        html += '<button class="bl-art" type="button" data-bl-dieu="' + a.dieu + '">';
        html += '<span class="bl-art-so">Điều ' + a.dieu + "</span>";
        html += '<span class="bl-art-ten">' + a.ten + "</span>";
        html += '<span class="bl-art-trang">Số trang ' + a.trang + "</span>";
        html += "</button>";
      });
      html += "</div></details>";
    });
    box.innerHTML = html || '<p class="muted">Không có điều nào khớp từ khóa.</p>';
    if (el("bl-count")) {
      el("bl-count").textContent = shown + " / " + DATA.tongDieu + " điều";
    }
  }

  function ensureViewer() {
    if (el("bl-viewer")) return;
    var wrap = document.createElement("div");
    wrap.id = "bl-viewer";
    wrap.className = "bl-viewer hide no-print";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "bl-viewer-title");
    wrap.innerHTML =
      '<div class="bl-viewer-bar">' +
        '<button class="btn" type="button" id="bl-prev">Trang trước</button>' +
        '<button class="btn" type="button" id="bl-next">Trang sau</button>' +
        '<label class="bl-jump">Nhảy tới trang <input id="bl-page" type="number" min="1" inputmode="numeric" /></label>' +
        '<span class="bl-pageinfo" id="bl-pageinfo"></span>' +
        '<button class="btn" type="button" id="bl-zoom-out">Thu nhỏ</button>' +
        '<button class="btn" type="button" id="bl-zoom-in">Phóng to</button>' +
        '<a class="btn" id="bl-open-tab" href="#" target="_blank" rel="noopener">Mở tab mới</a>' +
        '<a class="btn" id="bl-dl" href="#" download>Tải PDF</a>' +
        '<button class="btn" type="button" id="bl-close">Đóng</button>' +
      "</div>" +
      '<p class="bl-viewer-title" id="bl-viewer-title"></p>' +
      '<div class="bl-stage" id="bl-stage"><canvas id="bl-canvas"></canvas><p class="muted" id="bl-status"></p></div>';
    document.body.appendChild(wrap);

    el("bl-prev").addEventListener("click", function () { goPage(viewer.page - 1); });
    el("bl-next").addEventListener("click", function () { goPage(viewer.page + 1); });
    el("bl-zoom-in").addEventListener("click", function () { viewer.zoom = Math.min(2.5, viewer.zoom + 0.15); renderPage(); });
    el("bl-zoom-out").addEventListener("click", function () { viewer.zoom = Math.max(0.6, viewer.zoom - 0.15); renderPage(); });
    el("bl-close").addEventListener("click", closeViewer);
    el("bl-page").addEventListener("change", function () { goPage(parseInt(el("bl-page").value, 10) || 1); });
    wrap.addEventListener("click", function (e) { if (e.target === wrap) closeViewer(); });
    document.addEventListener("keydown", function (e) {
      if (wrap.classList.contains("hide")) return;
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowLeft") goPage(viewer.page - 1);
      if (e.key === "ArrowRight") goPage(viewer.page + 1);
    });
    window.addEventListener("resize", function () {
      if (!wrap.classList.contains("hide")) renderPage();
    });
  }

  function setStatus(msg) {
    var s = el("bl-status");
    if (s) s.textContent = msg || "";
  }

  function updateChrome() {
    if (el("bl-page")) {
      el("bl-page").value = String(viewer.page);
      el("bl-page").max = String(viewer.pages);
    }
    if (el("bl-pageinfo")) el("bl-pageinfo").textContent = viewer.page + " / " + viewer.pages;
    if (el("bl-prev")) el("bl-prev").disabled = viewer.page <= 1;
    if (el("bl-next")) el("bl-next").disabled = viewer.page >= viewer.pages;
    if (el("bl-viewer-title")) el("bl-viewer-title").textContent = viewer.title;
    var tab = el("bl-open-tab");
    var dl = el("bl-dl");
    if (tab) tab.href = viewer.url + "#page=" + viewer.page;
    if (dl) {
      dl.href = viewer.url;
      dl.setAttribute("download", viewer.file);
    }
  }

  function goPage(n) {
    if (!viewer.doc) return;
    var p = Math.max(1, Math.min(viewer.pages, n | 0));
    viewer.page = p;
    renderPage();
  }

  function renderPage() {
    if (!viewer.doc) return;
    if (viewer.rendering) { viewer.pending = viewer.page; return; }
    viewer.rendering = true;
    var pageNo = viewer.page;
    viewer.doc.getPage(pageNo).then(function (page) {
      var stage = el("bl-stage");
      var canvas = el("bl-canvas");
      var base = page.getViewport({ scale: 1 });
      var fit = Math.max(280, (stage.clientWidth || 320) - 16) / base.width;
      var viewport = page.getViewport({ scale: fit * viewer.zoom });
      var ctx = canvas.getContext("2d", { alpha: false });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = Math.floor(viewport.width) + "px";
      canvas.style.height = Math.floor(viewport.height) + "px";
      return page.render({ canvasContext: ctx, viewport: viewport }).promise;
    }).then(function () {
      setStatus("");
      updateChrome();
    }).catch(function () {
      setStatus("Không mở được trang PDF.");
    }).then(function () {
      viewer.rendering = false;
      if (viewer.pending != null) {
        var nxt = viewer.pending;
        viewer.pending = null;
        viewer.page = nxt;
        renderPage();
      }
    });
  }

  function openViewer(url, file, page, title) {
    ensureViewer();
    viewer.url = url;
    viewer.file = file;
    viewer.title = title || file;
    viewer.zoom = 1;
    viewer.page = page || 1;
    el("bl-viewer").classList.remove("hide");
    document.body.classList.add("bl-lock");
    setStatus("Đang mở PDF…");
    updateChrome();
    loadPdfJs().then(function (pdfjs) {
      if (viewer.doc && viewer.url === url && viewer.doc._knksUrl === url) {
        viewer.pages = viewer.doc.numPages;
        viewer.page = Math.max(1, Math.min(viewer.pages, viewer.page));
        renderPage();
        return null;
      }
      return pdfjs.getDocument({ url: url }).promise;
    }).then(function (doc) {
      if (!doc) return;
      viewer.doc = doc;
      viewer.doc._knksUrl = url;
      viewer.pages = doc.numPages;
      viewer.page = Math.max(1, Math.min(viewer.pages, viewer.page));
      renderPage();
    }).catch(function () {
      setStatus("Không mở được tệp PDF.");
    });
  }

  function closeViewer() {
    var wrap = el("bl-viewer");
    if (wrap) wrap.classList.add("hide");
    document.body.classList.remove("bl-lock");
  }

  function openChapter(so, page, title) {
    var ch = DATA.chuong.filter(function (c) { return c.so === so; })[0];
    if (!ch) return;
    openViewer(ch.file, ch.file.split("/").pop(), page || 1, title || ("Chương " + ch.roman + ". " + ch.ten));
  }

  function openArticle(n) {
    var ch = chapterByDieu(n);
    if (!ch) return;
    var art = ch.dieu.filter(function (a) { return a.dieu === n; })[0];
    if (!art) return;
    openChapter(ch.so, art.trang, "Điều " + art.dieu + ". " + art.ten);
  }

  function mount() {
    var pane = el("pane-binhluan");
    if (!pane || !DATA) return;
    pane.innerHTML =
      '<div class="card">' +
        '<p class="kicker">Bình luận khoa học hình sự</p>' +
        '<p class="muted" id="bl-note">Bộ bình luận theo Bộ luật Hình sự số 36/2026/QH16 (hiệu lực 01/3/2027), Phần thứ hai – Các tội phạm (hiện gồm 7 chương, 209 điều; số điều theo Bộ luật Hình sự 2026, khác với Bộ luật Hình sự 2015; các chương còn lại sẽ tiếp tục bổ sung).</p>' +
        '<input id="bl-q" placeholder="Tìm số Điều hoặc tên tội danh, không cần dấu…" />' +
        '<p class="muted" id="bl-count"></p>' +
      "</div>" +
      '<div id="bl-list"></div>';
    renderList();
    el("bl-q").addEventListener("input", renderList);
    pane.addEventListener("click", function (e) {
      var xem = e.target.closest("[data-bl-xem]");
      if (xem) {
        e.preventDefault();
        e.stopPropagation();
        openChapter(parseInt(xem.getAttribute("data-bl-xem"), 10), 1);
        return;
      }
      var dl = e.target.closest("a[download]");
      if (dl) { e.stopPropagation(); return; }
      var art = e.target.closest("[data-bl-dieu]");
      if (art) openArticle(parseInt(art.getAttribute("data-bl-dieu"), 10));
    });
    if (g.KNKS_I18N && g.KNKS_I18N.onChange) {
      g.KNKS_I18N.onChange(function () { renderList(); });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  g.KNKS_BINH_LUAN_UI = { openArticle: openArticle, openChapter: openChapter, renderList: renderList };
})(window);
