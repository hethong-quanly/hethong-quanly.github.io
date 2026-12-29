(function () {
  "use strict";
  var STORE = window.KNKS_CA_NHAN;
  var toastTimer = null;
  var TOOLS = [
    { id: "hoi-dap-nghiep-vu", vi: "Hỏi đáp nghiệp vụ", en: "Professional Q&A" },
    { id: "giai-quyet-kn-tc", vi: "Giải quyết khiếu nại, tố cáo", en: "Complaints and denunciations" },
    { id: "kiem-sat-thads", vi: "Kiểm sát thi hành án dân sự, hành chính", en: "Civil and administrative judgment enforcement" },
    { id: "kiem-sat-thahs", vi: "Kiểm sát thi hành án hình sự", en: "Criminal judgment execution" },
    { id: "kiem-sat-an-hs", vi: "Kiểm sát án hình sự", en: "Criminal case supervision" },
    { id: "kiem-sat-an-ds", vi: "Kỹ năng kiểm sát án dân sự, KDTM, hành chính, lao động", en: "Civil, commercial, administrative and labour cases" },
    { id: "nghiep-vu-van-phong", vi: "Nghiệp vụ văn phòng", en: "Office professional skills" },
    { id: "co-so-van-ban-pl", vi: "Thư viện Pháp luật", en: "Legal Library" },
    { id: "tra-cuu-linh-vuc", vi: "Tra cứu tội danh & tranh chấp", en: "Offenses & disputes index" },
    { id: "tu-dien-thuat-ngu", vi: "Từ điển thuật ngữ & viết tắt", en: "Glossary & abbreviations" },
    { id: "goc-ca-nhan", vi: "Góc cá nhân", en: "Personal workspace" },
    { id: "huong-dan-su-dung", vi: "Hướng dẫn sử dụng", en: "User guide" },
    { id: "khoi-kien-cong-ich", vi: "Khởi kiện công ích", en: "Public-interest lawsuits" },
    { id: "tinh-lai-suat", vi: "Tính lãi suất", en: "Interest calculator" },
    { id: "tinh-an-phi", vi: "Án phí, lệ phí và phí THADS", en: "Court fees and enforcement fees" },
    { id: "tinh-tuoi-thoi-han", vi: "Tính tuổi — Tính thời hạn", en: "Age and time-limit calculator" },
    { id: "huong-dan-so-do-tu-duy", vi: "Tạo sơ đồ tư duy", en: "Mind-map guide" },
    { id: "an-danh-tool", vi: "Ẩn danh văn bản", en: "Anonymize documents" },
    { id: "file-renamer-tool", vi: "Đổi tên file hàng loạt", en: "Batch file rename" },
    { id: "docx-to-md-tool", vi: "Word sang Markdown", en: "Word to Markdown" },
    { id: "scan-pdf-word", vi: "Scan, PDF sang Word", en: "Scan and PDF to Word" },
    { id: "so-sanh-van-ban", vi: "So sánh văn bản", en: "Compare documents" },
    { id: "bien-ban-hop", vi: "Giọng nói thành văn bản", en: "Speech to text" }
  ];
  var HIDDEN = {
    "soan-qd-phan-cong": 1,
    "kiem-sat-ban-an-chung": 1,
    "kiem-sat-ban-an-nang-cao": 1,
    "notebook-lm": 1
  };

  function en() { return !!(window.KNKS_I18N && KNKS_I18N.isEn && KNKS_I18N.isEn()); }
  function L(vi, eng) { return en() ? (eng || vi) : vi; }
  function fold(s) {
    return String(s || "").toLowerCase().replace(/đ/g, "d").normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function toolById(id) {
    return TOOLS.filter(function (t) { return t.id === id; })[0] || null;
  }
  function toolName(id) {
    var t = toolById(id);
    if (!t) return id;
    var k = "tool." + id + ".title";
    if (window.KNKS_I18N && KNKS_I18N.t) {
      var v = KNKS_I18N.t(k);
      if (v && v !== k) return v;
    }
    return L(t.vi, t.en);
  }
  function groupLabel(id) {
    var map = {
      hs: L("Hình sự", "Criminal"),
      ds: L("Dân sự", "Civil"),
      tha: L("Thi hành án", "Judgment enforcement"),
      vp: L("Văn phòng", "Office"),
      khac: L("Khác", "Other")
    };
    return map[id] || L("Khác", "Other");
  }
  function showToast(msg) {
    var el = document.getElementById("toast");
    el.hidden = false;
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
  }
  function openTool(id) {
    try {
      if (window.parent && window.parent !== window && typeof window.parent.openTool === "function") {
        window.parent.openTool(id);
        return;
      }
    } catch (e) {}
    location.href = "../../index.html?vao=1&tool=" + encodeURIComponent(id);
  }
  function fmtTime(ts) {
    var d = new Date(ts || Date.now());
    var dd = String(d.getDate()).padStart(2, "0");
    var mm = String(d.getMonth() + 1).padStart(2, "0");
    var hh = String(d.getHours()).padStart(2, "0");
    var mi = String(d.getMinutes()).padStart(2, "0");
    return dd + "/" + mm + "/" + d.getFullYear() + " " + hh + ":" + mi;
  }

  function renderPins() {
    var box = document.getElementById("pinList");
    var pins = STORE.pins();
    box.innerHTML = TOOLS.filter(function (t) { return !HIDDEN[t.id]; }).map(function (t) {
      var on = pins.indexOf(t.id) >= 0;
      return '<div class="tool-row"><strong>' + toolName(t.id) + "</strong>" +
        '<button type="button" class="btn ' + (on ? "btn-primary" : "btn-ghost") + '" data-pin="' + t.id + '">' +
        (on ? L("Bỏ ghim", "Unpin") : L("Ghim", "Pin")) + "</button>" +
        '<button type="button" class="btn btn-ghost" data-open="' + t.id + '">' + L("Mở", "Open") + "</button></div>";
    }).join("");
  }
  function renderRecent() {
    var box = document.getElementById("recentList");
    var empty = document.getElementById("recentEmpty");
    var list = STORE.recent().filter(function (r) { return !HIDDEN[r.id] && toolById(r.id); });
    empty.hidden = list.length > 0;
    box.innerHTML = list.map(function (r) {
      return '<div class="tool-row"><strong>' + toolName(r.id) + "</strong>" +
        '<span class="when">' + fmtTime(r.at) + "</span>" +
        '<button type="button" class="btn btn-ghost" data-open="' + r.id + '">' + L("Mở", "Open") + "</button></div>";
    }).join("");
  }
  function noteHay(n) {
    return fold([n.title, n.group, groupLabel(n.group), n.body].join(" "));
  }
  function renderNotes() {
    var q = fold(document.getElementById("noteQ").value);
    var list = STORE.notes().filter(function (n) { return !q || noteHay(n).indexOf(q) >= 0; });
    list.sort(function (a, b) {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    var box = document.getElementById("noteList");
    var empty = document.getElementById("noteEmpty");
    empty.hidden = list.length > 0;
    box.innerHTML = list.map(function (n) {
      return '<article class="note-card" data-note="' + n.id + '">' +
        '<div class="note-meta"><span class="grp">' + groupLabel(n.group) + "</span>" +
        (n.pinned ? '<span class="grp">' + L("Đã ghim", "Pinned") + "</span>" : "") +
        '<span class="when">' + fmtTime(n.updatedAt) + "</span></div>" +
        (n.title
          ? '<h2 data-no-i18n translate="no">' + escapeHtml(n.title) + "</h2>"
          : "<h2>" + escapeHtml(L("(Không tiêu đề)", "(Untitled)")) + "</h2>") +
        (n.body
          ? '<p data-no-i18n translate="no">' + escapeHtml(n.body) + "</p>"
          : "<p></p>") +
        '<div class="row">' +
        '<button type="button" class="btn btn-ghost" data-edit="' + n.id + '">' + L("Sửa", "Edit") + "</button>" +
        '<button type="button" class="btn btn-ghost" data-npin="' + n.id + '">' + (n.pinned ? L("Bỏ ghim", "Unpin") : L("Ghim lên đầu", "Pin to top")) + "</button>" +
        '<button type="button" class="btn btn-ghost" data-ndel="' + n.id + '">' + L("Xóa", "Delete") + "</button>" +
        "</div></article>";
    }).join("");
  }
  function escapeHtml(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function fillNote(n) {
    document.getElementById("noteId").value = n ? n.id : "";
    document.getElementById("noteTitle").value = n ? n.title : "";
    document.getElementById("noteGroup").value = n && n.group ? n.group : "khac";
    document.getElementById("noteBody").value = n ? n.body : "";
  }
  function renderAll() {
    renderPins();
    renderRecent();
    renderNotes();
    if (window.KNKS_I18N && KNKS_I18N.apply) KNKS_I18N.apply(document);
  }

  document.querySelector(".tabs").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tab]");
    if (!b) return;
    var tab = b.getAttribute("data-tab");
    document.querySelectorAll(".tab").forEach(function (t) { t.classList.toggle("on", t === b); });
    ["pins", "recent", "notes", "backup"].forEach(function (p) {
      document.getElementById("pane-" + p).classList.toggle("hide", p !== tab);
    });
  });
  document.getElementById("pinList").addEventListener("click", function (e) {
    var pin = e.target.closest("[data-pin]");
    if (pin) { STORE.togglePin(pin.getAttribute("data-pin")); renderPins(); return; }
    var op = e.target.closest("[data-open]");
    if (op) openTool(op.getAttribute("data-open"));
  });
  document.getElementById("recentList").addEventListener("click", function (e) {
    var op = e.target.closest("[data-open]");
    if (op) openTool(op.getAttribute("data-open"));
  });
  document.getElementById("btnClearRecent").addEventListener("click", function () {
    STORE.clearRecent();
    renderRecent();
    showToast(L("Đã xóa lịch sử mở gần đây.", "Recent history cleared."));
  });
  document.getElementById("noteQ").addEventListener("input", renderNotes);
  document.getElementById("noteForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var title = document.getElementById("noteTitle").value.trim();
    var body = document.getElementById("noteBody").value.trim();
    if (!title && !body) {
      showToast(L("Nhập tiêu đề hoặc nội dung.", "Enter a title or content."));
      return;
    }
    var id = document.getElementById("noteId").value;
    var prev = STORE.notes().filter(function (n) { return n.id === id; })[0];
    STORE.upsertNote({
      id: id || undefined,
      title: title,
      group: document.getElementById("noteGroup").value,
      body: body,
      pinned: prev ? prev.pinned : false
    });
    fillNote(null);
    renderNotes();
    showToast(L("Đã lưu ghi chú.", "Note saved."));
  });
  document.getElementById("btnNewNote").addEventListener("click", function () { fillNote(null); });
  document.getElementById("noteList").addEventListener("click", function (e) {
    var ed = e.target.closest("[data-edit]");
    if (ed) {
      var n = STORE.notes().filter(function (x) { return x.id === ed.getAttribute("data-edit"); })[0];
      fillNote(n);
      document.getElementById("noteTitle").focus();
      return;
    }
    var pn = e.target.closest("[data-npin]");
    if (pn) { STORE.toggleNotePin(pn.getAttribute("data-npin")); renderNotes(); return; }
    var del = e.target.closest("[data-ndel]");
    if (del) {
      STORE.deleteNote(del.getAttribute("data-ndel"));
      if (document.getElementById("noteId").value === del.getAttribute("data-ndel")) fillNote(null);
      renderNotes();
      showToast(L("Đã xóa ghi chú.", "Note deleted."));
    }
  });
  document.getElementById("btnExport").addEventListener("click", function () {
    var payload = STORE.exportPayload();
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "knks-goc-ca-nhan.json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 400);
    showToast(L("Đã xuất tệp JSON.", "JSON file exported."));
  });
  document.getElementById("importFile").addEventListener("change", function (e) {
    var file = e.target.files && e.target.files[0];
    var msg = document.getElementById("backupMsg");
    e.target.value = "";
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var raw;
      try { raw = JSON.parse(String(reader.result || "")); }
      catch (err) {
        msg.hidden = false;
        msg.textContent = L("Tệp không phải JSON hợp lệ.", "The file is not valid JSON.");
        return;
      }
      var res = STORE.applyImport(raw);
      msg.hidden = false;
      if (!res.ok) {
        msg.textContent = L("Tệp sao lưu không hợp lệ. Dữ liệu hiện tại được giữ nguyên.", "The backup file is not valid. Current data was kept.");
        return;
      }
      msg.textContent = L("Đã nhập dữ liệu Góc cá nhân.", "Personal workspace data imported.");
      renderAll();
    };
    reader.readAsText(file);
  });

  function bindI18n() {
    if (!(window.KNKS_I18N && KNKS_I18N.onChange)) return false;
    if (!bindI18n.done) {
      KNKS_I18N.onChange(function () { renderAll(); });
      bindI18n.done = true;
    }
    renderAll();
    return true;
  }
  window.addEventListener("storage", function (e) {
    if (e.key === STORE.KEY) renderAll();
  });
  document.addEventListener("DOMContentLoaded", function () {
    renderAll();
    bindI18n();
  });
  renderAll();
  if (!bindI18n()) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (bindI18n() || tries > 40) clearInterval(timer);
    }, 50);
  }
})();
