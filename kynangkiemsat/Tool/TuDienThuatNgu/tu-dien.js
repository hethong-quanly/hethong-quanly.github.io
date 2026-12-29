(function () {
  "use strict";
  var DATA = window.KNKS_TU_DIEN;
  var letter = "";
  var group = "";
  var toastTimer = null;

  function en() {
    return !!(window.KNKS_I18N && KNKS_I18N.isEn && KNKS_I18N.isEn());
  }
  function L(vi, eng) { return en() ? (eng || vi) : vi; }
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
  function firstLetter(item) {
    var name = L(item.ten, item.tenEn);
    var f = fold(name).replace(/[^a-z0-9]/g, "");
    if (!f) return "#";
    var ch = f.charAt(0).toUpperCase();
    return /[0-9]/.test(ch) ? ch : ch;
  }
  function hay(item) {
    var g = DATA.nhom.filter(function (n) { return n.id === item.nhom; })[0] || {};
    return fold([
      item.abbr, item.abbrEn, item.ten, item.tenEn, item.keys,
      item.giai, item.giaiEn, g.vi, g.en
    ].join(" "));
  }
  function matchQ(h, q) {
    if (!q) return true;
    var tokens = h.split(" ").filter(Boolean);
    return q.split(" ").filter(Boolean).every(function (p) {
      if (p.length <= 3) {
        return tokens.indexOf(p) >= 0 || tokens.some(function (t) { return t.indexOf(p) === 0; });
      }
      return h.indexOf(p) >= 0;
    });
  }
  function currentList() {
    var q = fold(document.getElementById("q").value);
    return DATA.muc.filter(function (item) {
      if (group && item.nhom !== group) return false;
      if (letter && firstLetter(item) !== letter) return false;
      return matchQ(hay(item), q);
    }).sort(function (a, b) {
      var na = fold(L(a.ten, a.tenEn));
      var nb = fold(L(b.ten, b.tenEn));
      if (na < nb) return -1;
      if (na > nb) return 1;
      return 0;
    });
  }
  function groupLabel(id) {
    var g = DATA.nhom.filter(function (n) { return n.id === id; })[0];
    return g ? L(g.vi, g.en) : id;
  }
  function copyText(item) {
    var abbr = L(item.abbr, item.abbrEn);
    var lines = [];
    if (abbr) lines.push(abbr);
    lines.push(L(item.ten, item.tenEn));
    lines.push(groupLabel(item.nhom));
    lines.push(L(item.giai, item.giaiEn));
    return lines.join("\n");
  }
  function showToast(msg) {
    var el = document.getElementById("toast");
    el.hidden = false;
    el.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 1800);
  }
  function copyItem(id) {
    var item = DATA.muc.filter(function (m) { return m.id === id; })[0];
    if (!item) return;
    var text = copyText(item);
    function ok() { showToast(L("Đã sao chép mục từ điển.", "Glossary entry copied.")); }
    function fail() { showToast(L("Không sao chép được.", "Could not copy.")); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok).catch(function () {
        fallbackCopy(text) ? ok() : fail();
      });
    } else {
      fallbackCopy(text) ? ok() : fail();
    }
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }

  function renderAz() {
    var used = {};
    DATA.muc.forEach(function (item) {
      if (group && item.nhom !== group) return;
      used[firstLetter(item)] = 1;
    });
    var letters = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"];
    var nums = Object.keys(used).filter(function (k) { return /[0-9]/.test(k); }).sort();
    var html = '<button type="button" class="az-btn' + (!letter ? " on" : "") + '" data-az="">' + L("Tất cả", "All") + "</button>";
    nums.forEach(function (n) {
      html += '<button type="button" class="az-btn' + (letter === n ? " on" : "") + '" data-az="' + n + '">' + n + "</button>";
    });
    letters.forEach(function (ch) {
      var dis = used[ch] ? "" : " disabled";
      html += '<button type="button" class="az-btn' + (letter === ch ? " on" : "") + '" data-az="' + ch + '"' + dis + ">" + ch + "</button>";
    });
    document.getElementById("az").innerHTML = html;
  }
  function renderGroups() {
    var html = "";
    DATA.nhom.forEach(function (g) {
      html += '<button type="button" class="chip' + (group === g.id ? " on" : "") + '" data-group="' + g.id + '">' + L(g.vi, g.en) + "</button>";
    });
    document.getElementById("groups").innerHTML = html;
  }
  function renderCards() {
    var list = currentList();
    var box = document.getElementById("cards");
    var empty = document.getElementById("empty");
    document.getElementById("countLine").textContent = L(
      list.length + " / " + DATA.muc.length + " mục",
      list.length + " / " + DATA.muc.length + " entries"
    );
    if (!list.length) {
      box.innerHTML = "";
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    box.innerHTML = list.map(function (item) {
      var abbr = L(item.abbr, item.abbrEn);
      var html = '<article class="term" data-id="' + item.id + '">';
      html += '<div class="term-top">';
      if (abbr) html += '<span class="abbr">' + abbr + "</span>";
      html += '<span class="grp">' + groupLabel(item.nhom) + "</span></div>";
      html += "<h2>" + L(item.ten, item.tenEn) + "</h2>";
      html += '<p class="giai">' + L(item.giai, item.giaiEn) + "</p>";
      html += '<div class="term-acts">';
      html += '<button type="button" class="btn btn-ghost" data-copy="' + item.id + '">' + L("Sao chép", "Copy") + "</button>";
      (item.tools || []).forEach(function (tid) {
        var t = DATA.tools[tid];
        if (!t) return;
        html += '<a href="' + t.href + '">' + L(t.vi, t.en) + "</a>";
      });
      html += "</div></article>";
      return html;
    }).join("");
  }
  function renderAll() {
    renderAz();
    renderGroups();
    renderCards();
    if (window.KNKS_I18N && KNKS_I18N.apply) KNKS_I18N.apply(document);
  }

  document.getElementById("q").addEventListener("input", renderAll);
  document.getElementById("az").addEventListener("click", function (e) {
    var b = e.target.closest("[data-az]");
    if (!b || b.disabled) return;
    letter = b.getAttribute("data-az") || "";
    renderAll();
  });
  document.getElementById("groups").addEventListener("click", function (e) {
    var b = e.target.closest("[data-group]");
    if (!b) return;
    group = b.getAttribute("data-group") || "";
    letter = "";
    renderAll();
  });
  document.getElementById("cards").addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (!b) return;
    copyItem(b.getAttribute("data-copy"));
  });

  window.KNKS_TU_DIEN_UI = {
    count: function () { return DATA.muc.length; },
    list: currentList,
    fold: fold
  };

  function bindI18n() {
    if (!(window.KNKS_I18N && KNKS_I18N.onChange)) return false;
    if (!bindI18n.done) {
      KNKS_I18N.onChange(function () { renderAll(); });
      bindI18n.done = true;
    }
    renderAll();
    return true;
  }
  function applyDeepLink() {
    var sp;
    try { sp = new URLSearchParams(location.search); } catch (e) { return; }
    var id = sp.get("id") || "";
    var q = sp.get("q") || "";
    if (q) document.getElementById("q").value = q;
    if (id) {
      var item = DATA.muc.filter(function (m) { return m.id === id; })[0];
      if (item && !q) document.getElementById("q").value = item.abbr || item.ten;
    }
    renderAll();
    if (id) {
      var card = document.querySelector('.term[data-id="' + id + '"]');
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
  document.addEventListener("DOMContentLoaded", function () {
    renderAll();
    bindI18n();
    applyDeepLink();
  });
  renderAll();
  applyDeepLink();
  if (!bindI18n()) {
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (bindI18n() || tries > 40) clearInterval(timer);
    }, 50);
  }
})();
