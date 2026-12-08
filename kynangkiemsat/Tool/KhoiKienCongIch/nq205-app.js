/* Nghị quyết 205 — menu, reader, VI/EN. No drafting side panel. */
(function (g) {
  "use strict";
  var D = g.NQ205;
  var currentHtml = "";
  var openRef = null;
  var openFolders = {};

  function isEn() {
    return !!(g.KNKS_I18N && g.KNKS_I18N.isEn && g.KNKS_I18N.isEn());
  }
  function L(pair) {
    if (!pair) return "";
    return pair[isEn() ? 1 : 0] || pair[0] || "";
  }
  function ui(key) {
    if (g.KNKS_I18N && g.KNKS_I18N.t) {
      var v = g.KNKS_I18N.t(key);
      if (v && v !== key) return v;
    }
    return key;
  }

  function standardForm(n, titleHtml) {
    if (isEn()) {
      return "<div class='word-form'>" +
        "<table style='width: 100%; border: none; text-align: center;'>" +
        "<tr><td style='width: 40%;'><b>PEOPLE'S PROCURACY...</b><br>-------</td>" +
        "<td style='width: 60%;'><b>SOCIALIST REPUBLIC OF VIET NAM<br>Independence - Freedom - Happiness</b><br>-------</td></tr>" +
        "<tr><td style='width: 40%;'>No.: .......</td>" +
        "<td style='width: 60%; font-style: italic;'>........, day ..... month ..... year ........</td></tr>" +
        "</table><br>" +
        "<div style='text-align: center; font-weight: bold; margin-bottom: 20px; font-size: 18px; text-transform: uppercase;'>" + titleHtml + "</div>" +
        "<b>Pursuant to Resolution No. 205/2025/QH15 of the National Assembly;</b><br>" +
        "<b>Pursuant to Joint Circular No. 09/2025/TTLT...;</b><br><br>" +
        "The detailed content follows Form No. " + n + "/DSCI issued together with Joint Circular No. 09/2025/TTLT-VKSNDTC-TANDTC-KTNN-TTCP-BCA-BTP-BTC-BCT-BXD-BYT-BNNMT-BVHTTDL-BDTTG.<br><br>" +
        "...........................................................................................................................<br>" +
        "...........................................................................................................................<br>" +
        "...........................................................................................................................<br><br>" +
        "<table style='width: 100%; border: none; margin-top: 30px;'>" +
        "<tr><td style='width: 50%; vertical-align: top;'><b>Recipients:</b><br>- As above;<br>- File: office copies and the case file.</td>" +
        "<td style='width: 50%; text-align: center;'><b>CHIEF PROCURATOR / PROCURATOR</b><br><i>(Sign, affix the seal, and write the full name)</i><br><br><br><br><br></td></tr>" +
        "</table></div>";
    }
    return "<div class='word-form'>" +
      "<table style='width: 100%; border: none; text-align: center;'>" +
      "<tr><td style='width: 40%;'><b>VIỆN KIỂM SÁT NHÂN DÂN...</b><br>-------</td>" +
      "<td style='width: 60%;'><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM<br>Độc lập - Tự do - Hạnh phúc</b><br>-------</td></tr>" +
      "<tr><td style='width: 40%;'>Số: ......./...-VKS</td>" +
      "<td style='width: 60%; font-style: italic;'>........, ngày ..... tháng ..... năm ........</td></tr>" +
      "</table><br>" +
      "<div style='text-align: center; font-weight: bold; margin-bottom: 20px; font-size: 18px; text-transform: uppercase;'>" + titleHtml + "</div>" +
      "<b>Căn cứ Nghị quyết số 205/2025/QH15 của Quốc hội;</b><br>" +
      "<b>Căn cứ Thông tư liên tịch số 09/2025/TTLT...;</b><br><br>" +
      "Nội dung chi tiết theo quy định tại Mẫu số " + n + "/DSCI ban hành kèm theo Thông tư liên tịch số 09/2025/TTLT-VKSNDTC-TANDTC-KTNN-TTCP-BCA-BTP-BTC-BCT-BXD-BYT-BNNMT-BVHTTDL-BDTTG.<br><br>" +
      "...........................................................................................................................<br>" +
      "...........................................................................................................................<br>" +
      "...........................................................................................................................<br><br>" +
      "<table style='width: 100%; border: none; margin-top: 30px;'>" +
      "<tr><td style='width: 50%; vertical-align: top;'><b>Nơi nhận:</b><br>- Như trên;<br>- Lưu: VT, HS.</td>" +
      "<td style='width: 50%; text-align: center;'><b>VIỆN TRƯỞNG / KIỂM SÁT VIÊN</b><br><i>(Ký, đóng dấu, ghi rõ họ tên)</i><br><br><br><br><br></td></tr>" +
      "</table></div>";
  }

  function answerOf(item) {
    if (item.std) return standardForm(item.std, L(item.ft));
    return L(item.a);
  }

  function setWelcome() {
    document.getElementById("render-title-text").textContent = ui("nq205.pick");
    document.getElementById("render-body-text").textContent = ui("nq205.welcome");
    document.getElementById("btn-download").style.display = "none";
    document.getElementById("btn-download-pdf").style.display = "none";
    currentHtml = "";
  }

  function showItem(fIndex, iIndex) {
    var item = D.tree[fIndex].items[iIndex];
    openRef = fIndex + "-" + iIndex;
    document.querySelectorAll(".menu-item").forEach(function (el) { el.classList.remove("active"); });
    var el = document.getElementById("menu-item-" + fIndex + "-" + iIndex);
    if (el) el.classList.add("active");
    document.getElementById("render-title-text").textContent = L(item.t);
    var html = answerOf(item);
    document.getElementById("render-body-text").innerHTML = html;
    var docBtn = document.getElementById("btn-download");
    var pdfBtn = document.getElementById("btn-download-pdf");
    if (item.type === "doc") {
      docBtn.style.display = "inline-block";
      pdfBtn.style.display = "none";
      currentHtml = html;
    } else if (item.type === "pdf") {
      pdfBtn.style.display = "inline-block";
      docBtn.style.display = "none";
      currentHtml = html;
    } else {
      docBtn.style.display = "none";
      pdfBtn.style.display = "none";
      currentHtml = "";
    }
    document.getElementById("sidebar-panel").classList.remove("active-mobile");
  }

  function buildMenu() {
    var box = document.getElementById("menu-items-box");
    var q = (document.getElementById("search-input").value || "").toLowerCase();
    box.innerHTML = "";
    D.tree.forEach(function (folder, fIndex) {
      var title = document.createElement("div");
      title.className = "folder-title" + (openFolders[fIndex] ? "" : " collapsed");
      title.id = "folder-title-" + fIndex;
      title.textContent = L(folder.f);
      var content = document.createElement("div");
      content.className = "folder-content" + (openFolders[fIndex] ? "" : " collapsed");
      content.id = "folder-content-" + fIndex;
      title.onclick = function () {
        openFolders[fIndex] = !openFolders[fIndex];
        title.classList.toggle("collapsed", !openFolders[fIndex]);
        content.classList.toggle("collapsed", !openFolders[fIndex]);
      };
      var any = false;
      folder.items.forEach(function (item, iIndex) {
        var row = document.createElement("div");
        row.className = "menu-item" + (openRef === fIndex + "-" + iIndex ? " active" : "");
        row.id = "menu-item-" + fIndex + "-" + iIndex;
        row.textContent = L(item.t);
        var blob = (item.t.join(" ") + " " + folder.f.join(" ") + " " + (item.k || []).join(" ")).toLowerCase();
        var show = !q || blob.indexOf(q) >= 0;
        row.style.display = show ? "" : "none";
        if (show) any = true;
        row.onclick = function () { showItem(fIndex, iIndex); };
        content.appendChild(row);
      });
      title.style.display = any || !q ? "flex" : "none";
      if (q && any) {
        openFolders[fIndex] = true;
        title.classList.remove("collapsed");
        content.classList.remove("collapsed");
      }
      box.appendChild(title);
      box.appendChild(content);
    });
    document.title = ui("nq205.docTitle");
    syncThemeBtn();
  }

  function syncThemeBtn() {
    var btn = document.getElementById("btn-theme");
    if (!btn) return;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.textContent = dark ? ui("nq205.themeLight") : ui("nq205.themeDark");
  }

  g.nq205ToggleTheme = function () {
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var next = dark ? "light" : "dark";
    if (g.KNKS_THEME && g.KNKS_THEME.set) g.KNKS_THEME.set(next);
    else document.documentElement.setAttribute("data-theme", next);
    syncThemeBtn();
  };

  g.toggleSidebarMobile = function () {
    document.getElementById("sidebar-panel").classList.toggle("active-mobile");
  };

  g.nq205FilterMenu = function () { buildMenu(); };

  g.nq205ExportWord = function () {
    if (!currentHtml) {
      g.alert(ui("nq205.noForm"));
      return;
    }
    var clean = currentHtml.replace(/<div class='word-form'>/g, "").replace(/<\/div>$/, "");
    var html = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Export HTML To Doc</title></head><body>" + clean + "</body></html>";
    var url = "data:application/vnd.ms-word;charset=utf-8," + encodeURIComponent(html);
    var a = document.createElement("a");
    a.href = url;
    a.download = "Bieu_mau_Kiem_sat_NQ205.doc";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  g.nq205ExportPdf = function () {
    g.alert(ui("nq205.printHint"));
    g.print();
  };

  function refreshOpen() {
    if (!openRef) {
      setWelcome();
      return;
    }
    var p = openRef.split("-");
    showItem(+p[0], +p[1]);
  }

  function readDeep() {
    try {
      var sp = new URLSearchParams(location.search);
      var f = sp.get("f"), i = sp.get("i");
      if (f == null || i == null) return;
      if (!D.tree[+f] || !D.tree[+f].items[+i]) return;
      openFolders[+f] = true;
      openRef = (+f) + "-" + (+i);
    } catch (e) {}
  }

  function boot() {
    if (!D) return;
    readDeep();
    buildMenu();
    refreshOpen();
  }

  function arm() {
    if (!g.KNKS_I18N) { setTimeout(arm, 30); return; }
    boot();
  }
  g.addEventListener("knks-lang", boot);
  g.addEventListener("knks-theme", syncThemeBtn);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arm);
  else arm();
})(window);
