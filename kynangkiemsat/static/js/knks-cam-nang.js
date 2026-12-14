/* Cẩm nang tra cứu — lazy panel. Legal text stays Vietnamese. */
(function () {
  var PAGE = 30;
  var base = (function () {
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].src || "";
      if (src.indexOf("knks-cam-nang.js") !== -1) return new URL("../../Data/cam-nang/", src).href;
    }
    return new URL("../../Data/cam-nang/", location.href).href;
  })();
  var manifest = null;
  var shards = {};
  var openBtn = null;
  var state = { id: "", items: [], shown: PAGE, q: "" };

  var NOTICE = "BẢN THỬ NGHIỆM NỘI BỘ. Chưa phê duyệt phát hành; phải đối chiếu pháp luật hiện hành và kiểm soát bí mật nhà nước.";
  var EMPTY = "Mục này chưa có nội dung nào trong Cẩm nang tra cứu nghiệp vụ kiểm sát, bản 01/11/2026, khớp đúng nội dung của mục.";
  var EDITION = "Cẩm nang tra cứu nghiệp vụ kiểm sát — bản 01/11/2026.";

  function en() {
    return !!(window.KNKS_I18N && KNKS_I18N.isEn && KNKS_I18N.isEn());
  }
  function tr(s) {
    if (!en() || !window.KNKS_I18N || !KNKS_I18N.translate) return s;
    return KNKS_I18N.translate(s);
  }
  /* Chỉ dùng bản Anh viết tay. Không dịch từng từ phần còn lại của Cẩm nang. */
  function trExact(s) {
    if (!s || !en() || !window.KNKS_I18N || !KNKS_I18N.isPhraseCovered || !KNKS_I18N.isPhraseCovered(s)) return s;
    return KNKS_I18N.translate(s);
  }
  var NQ164_NOTE = "Từ 03/12/2026, Nghị quyết 164/2024/QH15 hết hiệu lực.";
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function fold(s) {
    return String(s || "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }
  function css() {
    if (document.getElementById("knks-cn-css")) return;
    var el = document.createElement("style");
    el.id = "knks-cn-css";
    el.textContent = [
      ".knks-cn-back{position:fixed;inset:0;z-index:80;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center}",
      "@media(min-width:760px){.knks-cn-back{align-items:center;padding:24px}}",
      ".knks-cn{background:#fff;color:#0f172a;width:min(760px,100%);max-height:min(92vh,100%);display:flex;flex-direction:column;border-radius:16px 16px 0 0;box-shadow:0 16px 50px rgba(0,0,0,.25)}",
      "@media(min-width:760px){.knks-cn{border-radius:16px;max-height:86vh}}",
      ".knks-cn header{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;padding:14px 14px 8px}",
      ".knks-cn header h2{margin:0;font-size:17px;line-height:1.35;color:var(--navy,#0f2744)}",
      ".knks-cn .knks-cn-note{margin:0 14px 8px;padding:8px 10px;border-radius:10px;background:#fffbeb;border:1px solid #fcd34d;font-size:13px;line-height:1.45}",
      ".knks-cn .knks-cn-tools{display:flex;gap:8px;align-items:center;padding:0 14px 8px}",
      ".knks-cn input{flex:1;min-width:0;font:inherit;padding:8px 10px;border-radius:10px;border:1px solid var(--line,#e2e8f0)}",
      ".knks-cn .knks-cn-list{overflow:auto;padding:0 14px 16px;-webkit-overflow-scrolling:touch}",
      ".knks-cn article{border-top:1px solid var(--line,#e2e8f0);padding:12px 0}",
      ".knks-cn .k{font-size:11px;font-weight:700;letter-spacing:.02em;color:#64748b;margin:0 0 4px}",
      ".knks-cn h3{margin:0 0 6px;font-size:15px;line-height:1.4}",
      ".knks-cn .b{white-space:pre-wrap;font-size:14px;line-height:1.5;margin:0 0 8px}",
      ".knks-cn .s{font-size:13px;color:#334155;margin:0 0 6px}",
      ".knks-cn .src-l{font-size:12px;font-weight:700;color:#64748b}"
    ].join("");
    document.head.appendChild(el);
  }
  function cardTitle(btn) {
    var card = btn && btn.closest ? btn.closest(".card") : null;
    if (!card) return tr("Tài liệu tham khảo");
    var nodes = card.querySelectorAll("p");
    for (var i = 0; i < nodes.length; i++) {
      var st = nodes[i].getAttribute("style") || "";
      if (st.indexOf("font-weight:800") !== -1) return nodes[i].textContent.trim();
    }
    var k = card.querySelector(".kicker");
    return k ? k.textContent.trim() : tr("Tài liệu tham khảo");
  }
  function loadManifest() {
    if (manifest) return Promise.resolve(manifest);
    return fetch(base + "manifest.json", { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : { counts: {}, notice: NOTICE, edition: "01/11/2026" }; })
      .then(function (m) { manifest = m || { counts: {} }; return manifest; })
      .catch(function () { manifest = { counts: {}, notice: NOTICE, edition: "01/11/2026" }; return manifest; });
  }
  function loadShard(id) {
    if (shards[id]) return Promise.resolve(shards[id]);
    return fetch(base + id + ".json")
      .then(function (r) {
        if (r.status === 404) return { items: [] };
        if (!r.ok) throw new Error("load");
        return r.json();
      })
      .then(function (data) {
        shards[id] = data && data.items ? data.items : [];
        return shards[id];
      });
  }
  function filtered() {
    var q = fold(state.q);
    if (!q) return state.items;
    return state.items.filter(function (it) {
      return fold(it.title + " " + it.body + " " + it.source + " " + it.section).indexOf(q) !== -1;
    });
  }
  function shell() {
    var root = document.getElementById("knks-cn");
    if (root) return root;
    css();
    root = document.createElement("div");
    root.id = "knks-cn";
    root.className = "knks-cn-back";
    root.innerHTML = '<div class="knks-cn" role="dialog" aria-modal="true"><header><h2></h2><button class="btn" type="button" data-cn-close="1" data-i18n="common.close" data-no-i18n>Đóng</button></header><p class="knks-cn-note"></p><div class="knks-cn-tools"><input type="search" data-cn-q="1" /><span class="muted" data-cn-n="1"></span></div><div class="knks-cn-list" data-cn-list="1"></div></div>';
    document.body.appendChild(root);
    root.addEventListener("click", function (e) {
      if (e.target === root || e.target.closest("[data-cn-close]")) close();
      var more = e.target.closest("[data-cn-more]");
      if (more) { state.shown += PAGE; paintList(); }
    });
    root.querySelector("[data-cn-q]").addEventListener("input", function (e) {
      state.q = e.target.value || "";
      state.shown = PAGE;
      paintList();
    });
    return root;
  }
  function paintChrome() {
    var root = document.getElementById("knks-cn");
    if (!root) return;
    root.querySelector("h2").textContent = cardTitle(openBtn);
    var closeBtn = root.querySelector("[data-cn-close]");
    if (!closeBtn.hasAttribute("data-i18n-orig")) closeBtn.textContent = "Đóng";
    if (window.KNKS_I18N && KNKS_I18N.apply) KNKS_I18N.apply(closeBtn);
    else closeBtn.textContent = en() ? "Close" : "Đóng";
    var note = manifest && manifest.notice ? manifest.notice : NOTICE;
    var edition = manifest && manifest.edition ? manifest.edition : "01/11/2026";
    root.querySelector(".knks-cn-note").textContent = tr(note) + " " + tr("Cẩm nang tra cứu nghiệp vụ kiểm sát") + " — " + tr("Bản " + edition) + ".";
    var input = root.querySelector("[data-cn-q]");
    input.setAttribute("placeholder", tr("Tìm trong danh sách"));
    input.setAttribute("aria-label", tr("Tìm trong danh sách"));
  }
  function paintList() {
    var box = document.querySelector("#knks-cn [data-cn-list]");
    var nEl = document.querySelector("#knks-cn [data-cn-n]");
    if (!box) return;
    var rows = filtered();
    var nLabel = en()
      ? (rows.length + (rows.length === 1 ? " entry" : " entries"))
      : (rows.length + " nội dung");
    if (nEl) nEl.textContent = nLabel;
    if (!state.items.length) {
      box.innerHTML = '<p class="muted">' + esc(tr(EMPTY)) + "</p>";
      return;
    }
    if (!rows.length) {
      box.innerHTML = '<p class="muted">' + esc(tr("Không có nội dung khớp từ khóa.")) + "</p>";
      return;
    }
    var slice = rows.slice(0, state.shown);
    var html = slice.map(function (it) {
      var link = "";
      if (it.url && /^https?:\/\//i.test(it.url) && !/vbpl\.vn|vbpl\.moj\.gov\.vn/i.test(it.url)) {
        link = '<p><a href="' + esc(it.url) + '" target="_blank" rel="noopener noreferrer">' + esc(tr("Mở liên kết")) + "</a></p>";
      }
      var body = it.body || "";
      var bodyHtml = esc(trExact(body));
      if (body.indexOf(NQ164_NOTE) === 0) {
        var nl = body.indexOf("\n");
        var head = nl < 0 ? body : body.slice(0, nl);
        var rest = nl < 0 ? "" : body.slice(nl + 1);
        bodyHtml = esc(trExact(head)) + (rest ? "\n" + esc(trExact(rest)) : "");
      }
      return '<article><p class="k" data-no-i18n>' + esc(trExact(it.section || "")) + '</p><h3 data-no-i18n>' + esc(trExact(it.title || "")) + '</h3><div class="b" data-no-i18n>' + bodyHtml + '</div><p class="s"><span class="src-l">' + esc(tr("Nguồn")) + '</span><br><span data-no-i18n>' + esc(trExact(it.source || "")) + "</span></p>" + link + "</article>";
    }).join("");
    if (rows.length > slice.length) {
      html += '<p><button class="btn" type="button" data-cn-more="1">' + esc(tr("Xem thêm")) + "</button></p>";
    }
    box.innerHTML = html;
  }
  function showMessage(msg) {
    var box = document.querySelector("#knks-cn [data-cn-list]");
    if (box) box.innerHTML = '<p class="muted">' + esc(tr(msg)) + "</p>";
  }
  function close() {
    var root = document.getElementById("knks-cn");
    if (root) root.remove();
    openBtn = null;
    document.removeEventListener("keydown", onKey);
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  function open(btn) {
    openBtn = btn;
    state.id = btn.getAttribute("data-cam-nang");
    state.q = "";
    state.shown = PAGE;
    state.items = [];
    shell();
    paintChrome();
    showMessage("Đang tải tài liệu tham khảo.");
    document.addEventListener("keydown", onKey);
    loadManifest().then(function (m) {
      paintChrome();
      var n = m.counts ? m.counts[state.id] : 0;
      if (!n) {
        state.items = [];
        paintList();
        return;
      }
      return loadShard(state.id).then(function (items) {
        state.items = items;
        paintList();
      });
    }).catch(function () {
      showMessage("Không tải được tài liệu tham khảo.");
      var box = document.querySelector("#knks-cn [data-cn-list]");
      if (box) box.innerHTML += '<p><button class="btn" type="button" id="knks-cn-retry">' + esc(tr("Thử lại")) + "</button></p>";
      var retry = document.getElementById("knks-cn-retry");
      if (retry) retry.addEventListener("click", function () { open(btn); });
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-cam-nang]") : null;
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    open(b);
  });
  function bindLang() {
    if (bindLang.done || !window.KNKS_I18N || !KNKS_I18N.onChange) return;
    bindLang.done = true;
    KNKS_I18N.onChange(function () {
      if (document.getElementById("knks-cn")) { paintChrome(); paintList(); }
    });
  }
  bindLang();
  document.addEventListener("DOMContentLoaded", bindLang);
  setTimeout(bindLang, 800);
})();
