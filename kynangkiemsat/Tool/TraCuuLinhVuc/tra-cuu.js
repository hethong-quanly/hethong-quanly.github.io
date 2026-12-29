(function () {
  "use strict";
  var CAT = window.KNKS_TRA_CUU;
  var docs = [];
  var tab = "hs";
  var chip = "";
  var selected = null;
  var storeReady = false;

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
  function tx(s) {
    if (!s) return "";
    if (!en() || !window.KNKS_I18N || !KNKS_I18N.translate) return s;
    var out = KNKS_I18N.translate(s) || s;
    if (/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(out)) return "";
    return out;
  }
  function soKey(s) { return String(s || "").replace(/\s+/g, "").toLowerCase(); }

  function hayToi(t) {
    var ch = CAT.chuong.filter(function (c) { return c.id === t.chuong; })[0] || {};
    return fold([t.dieu, t.ten, t.tenEn, t.keys, ch.ten, ch.tenEn, ch.so, "dieu " + t.dieu].join(" "));
  }
  function hayTc(t) {
    var n = CAT.nhom.filter(function (c) { return c.id === t.nhom; })[0] || {};
    var cc = (t.canCu || []).map(function (c) { return [c.vb, c.vbEn, c.so, c.dieu, c.dieuEn].join(" "); }).join(" ");
    return fold([t.ten, t.tenEn, t.keys, n.ten, n.tenEn, cc, (t.kw || []).join(" ")].join(" "));
  }
  function matchQ(hay, q) {
    if (!q) return true;
    var tokens = hay.split(" ").filter(Boolean);
    return q.split(" ").filter(Boolean).every(function (p) {
      if (/^\d+$/.test(p)) return tokens.indexOf(p) >= 0;
      if (p.length <= 3) return tokens.indexOf(p) >= 0;
      return tokens.some(function (t) { return t.indexOf(p) === 0; }) || hay.indexOf(p) >= 0;
    });
  }

  function currentList() {
    var q = fold(document.getElementById("q").value);
    var hs = CAT.toi.filter(function (t) {
      if (!q && tab !== "hs") return false;
      if (!q && chip && tab === "hs" && t.chuong !== chip) return false;
      return matchQ(hayToi(t), q);
    }).map(function (t) { return { kind: "hs", item: t }; });
    var lv = CAT.tranhChap.filter(function (t) {
      if (!q && tab !== "lv") return false;
      if (!q && chip && tab === "lv" && t.nhom !== chip) return false;
      return matchQ(hayTc(t), q);
    }).map(function (t) { return { kind: "lv", item: t }; });
    if (q) return hs.concat(lv);
    return tab === "hs" ? hs : lv;
  }

  function findDocBySo(so) {
    var k = soKey(so);
    return docs.filter(function (d) { return soKey(d.soHieu) === k; });
  }
  var EXCLUDE_CHUNG = ["di san van hoa", "di san van hoa so", "thue bao ve moi truong"];
  var HO_SO = {
    "ds-hop-dong": { mang: ["Dân sự"], phrases: ["hop dong dan su", "giao dich dan su"], exclude: ["hop dong lao dong", "hon nhan va gia dinh"] },
    "ds-thua-ke": { mang: ["Dân sự"], phrases: ["thua ke", "di chuc", "chia di san", "di san thua ke"], exclude: ["di san van hoa"] },
    "ds-dat-dai": { mang: ["Đất đai, nhà ở", "Dân sự"], phrases: ["tranh chap dat dai", "luat dat dai"], exclude: ["di san van hoa", "thue chuyen quyen"] },
    "ds-boi-thuong": { mang: ["Dân sự"], phrases: ["boi thuong thiet hai ngoai hop dong", "trach nhiem boi thuong cua nha nuoc"], exclude: ["dat dai"] },
    "ds-doi-tai-san": { mang: ["Dân sự"], phrases: ["doi lai tai san", "chiem huu", "quyen so huu tai san"], exclude: ["so huu cong nghiep", "so huu tri tue"] },
    "ds-so-huu": { mang: ["Dân sự"], phrases: ["quyen so huu", "tai san chung cua dong ho"], exclude: ["so huu cong nghiep", "so huu tri tue", "dat dai"] },
    "hn-ly-hon": { mang: ["Dân sự"], phrases: ["ly hon", "hon nhan va gia dinh"], exclude: [] },
    "hn-nuoi-con": { mang: ["Dân sự"], phrases: ["nuoi con sau ly hon", "hon nhan va gia dinh"], exclude: ["nuoi con nuoi"] },
    "hn-chia-tai-san": { mang: ["Dân sự"], phrases: ["chia tai san", "tai san cua vo chong", "hon nhan va gia dinh"], exclude: [] },
    "hn-cap-duong": { mang: ["Dân sự"], phrases: ["cap duong", "hon nhan va gia dinh"], exclude: [] },
    "tm-hop-dong": { mang: ["Kinh doanh thương mại"], phrases: ["hop dong thuong mai", "mua ban hang hoa", "luat thuong mai"], exclude: ["hop dong lao dong"] },
    "tm-tin-dung": { mang: ["Kinh doanh thương mại", "Khác"], phrases: ["to chuc tin dung", "cap tin dung", "hoat dong ngan hang"], exclude: ["dat dai"] },
    "tm-bao-hiem": { mang: ["Kinh doanh thương mại", "Khác"], phrases: ["kinh doanh bao hiem", "hop dong bao hiem"], exclude: ["bao hiem xa hoi", "bao hiem y te", "bao hiem that nghiep"] },
    "tm-cong-ty": { mang: ["Kinh doanh thương mại"], phrases: ["luat doanh nghiep", "thanh vien cong ty", "cong ty co phan"], exclude: ["thue thu nhap doanh nghiep"] },
    "ld-sa-thai": { mang: ["Lao động"], phrases: ["sa thai", "ky luat lao dong", "bo luat lao dong"], exclude: [] },
    "ld-don-phuong": { mang: ["Lao động"], phrases: ["don phuong cham dut", "hop dong lao dong", "bo luat lao dong"], exclude: [] },
    "ld-bhxh": { mang: ["Lao động"], phrases: ["bao hiem xa hoi"], exclude: ["bao hiem y te"] },
    "hc-dat-dai": { mang: ["Đất đai, nhà ở", "Tố tụng hành chính"], phrases: ["luat dat dai", "to tung hanh chinh", "tranh chap dat dai"], exclude: ["an phi", "le phi"] },
    "hc-vphc": { mang: ["Khác", "Tố tụng hành chính"], phrases: ["xu ly vi pham hanh chinh", "xu phat vi pham hanh chinh"], exclude: ["to chuc tu phap"] },
    "hc-thue": { mang: ["Khác"], phrases: ["quan ly thue", "luat thue"], exclude: ["thue bao ve moi truong", "dat dai"] },
    "hc-khieu-kien": { mang: ["Tố tụng hành chính"], phrases: ["to tung hanh chinh", "khieu kien quyet dinh hanh chinh"], exclude: ["an phi", "le phi"] },
    "tha-ds": { mang: ["Thi hành án dân sự"], phrases: ["thi hanh an dan su"], exclude: ["thi hanh an hinh su", "lai suat"] },
    "tha-hc": { mang: ["Thi hành án dân sự", "Tố tụng hành chính"], phrases: ["thi hanh an hanh chinh", "thi hanh an dan su"], exclude: [] },
    "tha-hs": { mang: ["Thi hành án hình sự"], phrases: ["thi hanh an hinh su", "pham nhan"], exclude: [] },
    "tha-tam-giu": { mang: ["Tạm giữ, tạm giam", "Hình sự"], phrases: ["tam giu", "tam giam"], exclude: [] },
    "tha-tam-giam": { mang: ["Tạm giữ, tạm giam", "Hình sự"], phrases: ["tam giam", "tam giu"], exclude: [] },
    "kn-tu-phap": { mang: ["Khiếu nại, tố cáo", "Hình sự"], phrases: ["khieu nai to cao", "khieu nai trong to tung"], exclude: [] },
    "tc-tu-phap": { mang: ["Khiếu nại, tố cáo", "Hình sự"], phrases: ["to cao", "khieu nai to cao"], exclude: [] },
    "kn-hanh-chinh": { mang: ["Khiếu nại, tố cáo"], phrases: ["luat khieu nai", "giai quyet khieu nai"], exclude: ["luat to cao", "thi hanh an hinh su"] },
    "ci-nq205": { mang: ["Dân sự"], phrases: ["cong ich", "nghi quyet 205", "205/2025"], exclude: [] }
  };
  var CHUONG_HO_SO = {
    "13": { mang: ["Hình sự"], phrases: ["an ninh quoc gia"] },
    "14": { mang: ["Hình sự"], phrases: ["tinh mang", "suc khoe", "hiep dam", "mua ban nguoi"] },
    "15": { mang: ["Hình sự"], phrases: ["tu do cua cong dan"] },
    "16": { mang: ["Hình sự"], phrases: ["chiem doat tai san", "cuop tai san", "trom cap"] },
    "17": { mang: ["Hình sự", "Dân sự"], phrases: ["hon nhan va gia dinh"] },
    "18": { mang: ["Hình sự"], phrases: ["trat tu quan ly kinh te", "buon lau", "tron thue"] },
    "19": { mang: ["Hình sự", "Khác"], phrases: [], exclude: ["thue bao ve moi truong"] },
    "20": { mang: ["Hình sự"], phrases: ["ma tuy", "tien chat"] },
    "21": { mang: ["Hình sự", "Khác"], phrases: ["giao thong duong bo", "trat tu cong cong", "danh bac", "rua tien"] },
    "22": { mang: ["Hình sự"], phrases: ["quan ly hanh chinh"] },
    "23": { mang: ["Hình sự"], phrases: [], exclude: ["dat dai"] },
    "24": { mang: ["Hình sự"], phrases: ["hoat dong tu phap", "to tung hinh su"] },
    "25": { mang: ["Hình sự"], phrases: ["quan nhan", "quan doi"] },
    "26": { mang: ["Hình sự"], phrases: ["pha hoai hoa binh", "toi pham chien tranh"] }
  };

  function docHay(d) {
    return fold([d.soHieu, d.tenVanBan, d.tomTat, (d.tags || []).join(" ")].join(" "));
  }
  function hasPhrase(hay, phrase) {
    var p = fold(phrase);
    if (!p) return false;
    return (" " + hay + " ").indexOf(" " + p + " ") >= 0 || (p.indexOf(" ") >= 0 && hay.indexOf(p) >= 0);
  }
  function biLoai(hay, list) {
    return (list || []).concat(EXCLUDE_CHUNG).some(function (x) { return hasPhrase(hay, x) || hay.indexOf(fold(x)) >= 0; });
  }
  function citesBlhsDieu(d, dieu) {
    var text = String(d.tenVanBan || "") + " " + String(d.tomTat || "");
    var folded = fold(text);
    if (folded.indexOf("bo luat to tung hinh su") >= 0 && folded.indexOf("bo luat hinh su") < 0) return false;
    if (folded.indexOf("bo luat hinh su") < 0 && folded.indexOf("blhs") < 0 && !/NQ-HĐTP|NQ-HDTP/i.test(d.soHieu || "")) return false;
    var re = /(?:Điều|Dieu|điều)\s+([0-9]+(?:\s*[,;]\s*[0-9]+)*)/gi;
    var m;
    while ((m = re.exec(text))) {
      var nums = m[1].split(/[,;]/).map(function (x) { return x.trim(); });
      if (nums.indexOf(String(dieu)) >= 0) return true;
    }
    return false;
  }
  function laHuongDan(d) {
    var loai = fold(d.loai || "");
    var so = String(d.soHieu || "");
    return /NQ-HĐTP|NQ-HDTP|TTLT/i.test(so) || loai.indexOf("nghi quyet") >= 0 || loai.indexOf("thong tu") >= 0;
  }
  function mangOk(d, allow) {
    var m = d.mang || "";
    if (!allow || !allow.length) return true;
    if (allow.indexOf(m) >= 0) return true;
    if ((d.tags || []).some(function (t) { return allow.indexOf(t) >= 0; })) return true;
    return false;
  }
  function rankDoc(d) {
    var so = String(d.soHieu || "");
    if (/NQ-HĐTP|NQ-HDTP/i.test(so)) return 0;
    if (/TTLT/i.test(so) || /liên tịch/i.test(d.loai || "")) return 1;
    if (/Nghị quyết/i.test(d.loai || "")) return 2;
    return 3;
  }

  function relatedPack(item, kind) {
    var coreSo = kind === "hs" ? ["100/2015/QH13", "12/2017/QH14", "86/2025/QH15", "101/2015/QH13"] : (item.soHieu || []).slice(0, 4);
    var core = [];
    var seen = {};
    coreSo.forEach(function (so) {
      findDocBySo(so).forEach(function (d) {
        var id = String(d.id);
        if (seen[id]) return;
        seen[id] = 1;
        core.push(d);
      });
    });
    var profile = kind === "hs" ? (CHUONG_HO_SO[item.chuong] || { mang: ["Hình sự"], phrases: [] }) : (HO_SO[item.id] || { mang: [], phrases: item.kw || [] });
    var phrases = kind === "hs" ? [] : (profile.phrases || []).slice();
    if (kind === "hs" && item.keys) {
      phrases.push(item.keys);
      var words = fold(item.keys).split(" ").filter(Boolean);
      for (var wi = 0; wi < words.length - 1; wi++) {
        var pair = words[wi] + " " + words[wi + 1];
        var generic = { "mua ban": 1, "san xuat": 1, "tang tru": 1, "van chuyen": 1, "to chuc": 1, "loi dung": 1, "vi pham": 1, "co y": 1, "vo y": 1, "tai san": 1, "nguoi khac": 1, "trai phep": 1 };
        if (pair.length >= 7 && !generic[pair]) phrases.push(pair);
      }
    }
    if (kind === "hs") {
      var shortName = fold(String(item.ten || "").replace(/^tội\s+/i, "").replace(/^toi\s+/, ""));
      if (shortName.length >= 8) phrases.push(shortName);
      if (item.chuong === "20") phrases.push("ma tuy");
      if (item.chuong === "23") phrases.push("tham nhung");
      if (item.dieu === 354 || item.dieu === 364 || item.dieu === 365) phrases.push("hoi lo");
    }
    var guidance = [];
    docs.forEach(function (d) {
      if (!d.soHieu) return;
      if (seen[String(d.id)]) return;
      if (coreSo.some(function (so) { return soKey(d.soHieu) === soKey(so); })) return;
      var hay = docHay(d);
      var title = fold(d.tenVanBan || "");
      if (biLoai(hay, profile.exclude) || biLoai(title, profile.exclude)) return;
      var hitPhrase = phrases.some(function (p) {
        var fp = fold(p);
        return fp.length >= 6 && fp !== "dan su" && fp !== "hinh su" && (hasPhrase(title, p) || hasPhrase(hay, p));
      });
      var hitDieu = kind === "hs" && citesBlhsDieu(d, item.dieu);
      if (!hitPhrase && !hitDieu) return;
      if (!hitDieu && !mangOk(d, profile.mang)) {
        if (fold(d.mang || "") !== "khac") return;
        if (!phrases.some(function (p) { return fold(p).length >= 6 && hasPhrase(title, p); })) return;
      }
      seen[String(d.id)] = 1;
      guidance.push(d);
    });
    guidance.sort(function (a, b) { return rankDoc(a) - rankDoc(b); });
    guidance = guidance.slice(0, 8);
    return { guidance: guidance, core: core.slice(0, 4), sparse: guidance.length === 0 };
  }

  function relatedDocs(item, kind) {
    var pack = relatedPack(item, kind);
    return pack.guidance.concat(pack.core);
  }

  function renderChips() {
    var box = document.getElementById("chips");
    var html = '<button type="button" class="chip' + (!chip ? " on" : "") + '" data-chip="">' + L("Tất cả", "All") + "</button>";
    if (tab === "hs") {
      CAT.chuong.forEach(function (c) {
        html += '<button type="button" class="chip' + (chip === c.id ? " on" : "") + '" data-chip="' + c.id + '">' +
          L("Chương " + c.so, "Chapter " + c.so) + "</button>";
      });
    } else {
      CAT.nhom.forEach(function (c) {
        html += '<button type="button" class="chip' + (chip === c.id ? " on" : "") + '" data-chip="' + c.id + '">' +
          L(c.ten, c.tenEn) + "</button>";
      });
    }
    box.innerHTML = html;
  }

  function renderList() {
    var rows = currentList();
    document.getElementById("countLine").textContent = L(
      rows.length + " mục",
      rows.length + (rows.length === 1 ? " item" : " items")
    );
    var box = document.getElementById("list");
    if (!rows.length) {
      box.innerHTML = '<p class="muted empty">' + L("Không có mục khớp.", "No matching item.") + "</p>";
      return;
    }
    box.innerHTML = rows.map(function (r) {
      var it = r.item;
      var on = selected && selected.kind === r.kind && selected.item.id === it.id ? " on" : "";
      if (r.kind === "hs") {
        var ch = CAT.chuong.filter(function (c) { return c.id === it.chuong; })[0] || {};
        return '<button type="button" class="hit' + on + '" data-kind="hs" data-id="' + it.id + '"><b>' +
          L("Điều " + it.dieu + ". " + it.ten, "Article " + it.dieu + ". " + it.tenEn) +
          "</b><small>" + L("Chương " + ch.so + " · " + ch.ten, "Chapter " + ch.so + " · " + ch.tenEn) + "</small></button>";
      }
      var n = CAT.nhom.filter(function (c) { return c.id === it.nhom; })[0] || {};
      return '<button type="button" class="hit' + on + '" data-kind="lv" data-id="' + it.id + '"><b>' +
        L(it.ten, it.tenEn) + "</b><small>" + L(n.ten, n.tenEn) + "</small></button>";
    }).join("");
  }

  function docCard(d) {
    var open = "../CoSoVanBanPhapLuat/index.html?open=" + encodeURIComponent("vb:" + d.id);
    var html = '<article class="doc"><div class="so">' + (d.soHieu || "") + "</div>";
    html += '<div class="ten">' + tx(d.tenVanBan || "") + "</div>";
    if (d.tomTat) html += '<div class="tom">' + tx(d.tomTat) + "</div>";
    html += '<div class="acts"><a href="' + open + '">' + L("Mở trong thư viện", "Open in the library") + "</a>";
    if (d.link) html += '<a href="' + d.link + '" target="_blank" rel="noopener">' + L("Nguồn của bản ghi", "Record source") + "</a>";
    html += "</div></article>";
    return html;
  }

  function renderDetail() {
    var box = document.getElementById("detail");
    if (!selected) {
      box.innerHTML = '<p class="muted empty">' + L("Chọn một mục bên danh sách để xem căn cứ, văn bản liên quan và lối tắt.", "Choose an item in the list to see the legal basis, related instruments and shortcuts.") + "</p>";
      return;
    }
    var it = selected.item;
    var html = "";
    if (selected.kind === "hs") {
      var ch = CAT.chuong.filter(function (c) { return c.id === it.chuong; })[0] || {};
      html += "<h2>" + L("Điều " + it.dieu + ". " + it.ten, "Article " + it.dieu + ". " + it.tenEn) + "</h2>";
      html += '<p class="muted">' + L("Chương " + ch.so + ". " + ch.ten, "Chapter " + ch.so + ". " + ch.tenEn) + "</p>";
      html += '<p class="kicker">' + L("Căn cứ điều luật gốc", "Primary legal basis") + "</p>";
      html += '<ul class="basis"><li>' + L(
        "Điều " + it.dieu + " Bộ luật Hình sự 2015 (sửa đổi, bổ sung 2017), số 100/2015/QH13. Tên tội danh theo mục lục Phần các tội phạm.",
        "Article " + it.dieu + " of the Criminal Code 2015 (amended 2017), No. 100/2015/QH13. Offence title follows the table of contents of the part on crimes."
      ) + "</li></ul>";
    } else {
      html += "<h2>" + L(it.ten, it.tenEn) + "</h2>";
      html += '<p class="kicker">' + L("Căn cứ điều luật gốc", "Primary legal basis") + "</p><ul class=\"basis\">";
      (it.canCu || []).forEach(function (c) {
        var lineVi = (c.dieu ? c.dieu + " " : "") + c.vb + " (" + c.so + ")";
        var lineEn = (c.dieuEn ? c.dieuEn + " of the " : "") + c.vbEn + " (" + c.so + ")";
        html += "<li>" + L(lineVi, lineEn) + "</li>";
      });
      html += "</ul>";
    }
    html += '<p class="kicker" style="margin-top:12px">' + L("Văn bản lọc từ kho của ứng dụng", "Instruments filtered from the app library") + "</p>";
    if (!storeReady) {
      html += '<p class="muted">' + L("Đang mở kho văn bản…", "Opening the document library…") + "</p>";
    } else {
      var pack = relatedPack(it, selected.kind);
      html += '<p class="kicker subk">' + L("Văn bản hướng dẫn chuyên sâu", "Specialized guidance") + "</p>";
      if (!pack.guidance.length) {
        html += '<p class="muted note-sparse">' + L("Chưa có văn bản hướng dẫn riêng trong kho; xem thêm ở CSDL.", "No dedicated guidance instrument is in the library yet; see also the legal database.") + "</p>";
      }
      pack.guidance.forEach(function (d) { html += docCard(d); });
      html += '<p class="kicker subk">' + L("Văn bản nền cốt lõi", "Core instruments") + "</p>";
      pack.core.forEach(function (d) { html += docCard(d); });
    }
    var tools = selected.kind === "hs"
      ? ["KiemSatAnHs", "KiemSatThahs", "GiaiQuyetKnTc", "CoSoVanBanPhapLuat"]
      : (it.tools || ["CoSoVanBanPhapLuat"]);
    html += '<p class="kicker" style="margin-top:12px">' + L("Lối tắt trong ứng dụng", "Shortcuts in the app") + '</p><div class="shorts">';
    tools.forEach(function (id) {
      var t = CAT.tools[id];
      if (!t) return;
      html += '<span class="short"><a href="' + t.href + '">' + L(t.vi, t.en) + "</a></span>";
    });
    html += "</div>";
    box.innerHTML = html;
  }

  function renderAll() {
    document.getElementById("tabHs").classList.toggle("on", tab === "hs");
    document.getElementById("tabLv").classList.toggle("on", tab === "lv");
    document.getElementById("srcNote").textContent = L(CAT.nguonBlhs, CAT.nguonBlhsEn);
    document.getElementById("storeStat").textContent = storeReady
      ? L("Đã nối kho " + docs.length + " văn bản.", "Linked to the library of " + docs.length + " instruments.")
      : L("Đang nối kho văn bản của ứng dụng.", "Connecting to the app document library.");
    renderChips();
    renderList();
    renderDetail();
    if (window.KNKS_I18N && KNKS_I18N.apply) KNKS_I18N.apply(document);
  }

  function pick(kind, id) {
    var item = kind === "hs"
      ? CAT.toi.filter(function (t) { return t.id === id; })[0]
      : CAT.tranhChap.filter(function (t) { return t.id === id; })[0];
    if (!item) return;
    selected = { kind: kind, item: item };
    renderAll();
    if (window.matchMedia && window.matchMedia("(max-width: 859px)").matches) {
      document.getElementById("detail").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  document.getElementById("q").addEventListener("input", function () {
    selected = null;
    renderAll();
  });
  document.getElementById("tabHs").addEventListener("click", function () { tab = "hs"; chip = ""; selected = null; renderAll(); });
  document.getElementById("tabLv").addEventListener("click", function () { tab = "lv"; chip = ""; selected = null; renderAll(); });
  document.getElementById("chips").addEventListener("click", function (e) {
    var b = e.target.closest("[data-chip]");
    if (!b) return;
    chip = b.getAttribute("data-chip") || "";
    selected = null;
    renderAll();
  });
  document.getElementById("list").addEventListener("click", function (e) {
    var b = e.target.closest("[data-id]");
    if (!b) return;
    pick(b.getAttribute("data-kind"), b.getAttribute("data-id"));
  });

  function readStore() {
    var frame = document.getElementById("vb-store");
    try {
      var w = frame.contentWindow;
      if (w && w.VanBanPl && w.VanBanPl.DOCS && w.VanBanPl.DOCS.length) {
        docs = w.VanBanPl.DOCS.slice();
        storeReady = true;
        renderAll();
        return true;
      }
    } catch (e) {}
    return false;
  }
  var tries = 0;
  var timer = setInterval(function () {
    tries++;
    if (readStore() || tries > 50) clearInterval(timer);
  }, 120);
  document.getElementById("vb-store").addEventListener("load", function () { readStore(); });

  window.KNKS_LOC_VB = {
    pack: function (kind, id) {
      var item = kind === "hs"
        ? CAT.toi.filter(function (t) { return t.id === id; })[0]
        : CAT.tranhChap.filter(function (t) { return t.id === id; })[0];
      return item ? relatedPack(item, kind) : null;
    },
    ready: function () { return storeReady; },
    docs: function () { return docs; }
  };

  function applyDeepLink() {
    var sp;
    try { sp = new URLSearchParams(location.search); } catch (e) { return; }
    var id = sp.get("id") || "";
    var q = sp.get("q") || "";
    if (q) document.getElementById("q").value = q;
    if (!id) {
      if (q) renderAll();
      return;
    }
    var hs = CAT.toi.filter(function (t) { return t.id === id; })[0];
    var lv = CAT.tranhChap.filter(function (t) { return t.id === id; })[0];
    if (hs) { tab = "hs"; pick("hs", hs.id); }
    else if (lv) { tab = "lv"; pick("lv", lv.id); }
    else if (q) renderAll();
  }

  if (window.KNKS_I18N && KNKS_I18N.onChange) KNKS_I18N.onChange(function () { renderAll(); });
  document.addEventListener("DOMContentLoaded", function () { renderAll(); applyDeepLink(); });
  renderAll();
  applyDeepLink();
})();
