/* Màn hình «Đơn vị công tác»: hiện lần đầu mở app, sửa lại qua nút «Đơn vị công tác».
   Lựa chọn đơn vị chỉ lưu trên máy (localStorage "knks-don-vi" qua KNKS_DONVI trong theme.js).
   Form «Đăng ký thử nghiệm» là tuỳ chọn: chỉ khi người dùng bấm gửi mới ghi
   name, donVi, email, lang, createdAt lên Firestore `dang_ky_thu_nghiem`.
   Nguồn danh sách:
   - 34 đơn vị hành chính cấp tỉnh: Quyết định 19/2025/QĐ-TTg (Bảng danh mục và mã số các ĐVHC Việt Nam, từ 01/7/2025), Nghị quyết 202/2025/QH15.
   - Số VKSND khu vực từng tỉnh: Phụ lục Quyết định 115/QĐ-VKSTC ngày 30/6/2025 (thành lập theo Nghị quyết 84/2025/UBTVQH15); tên dạng «Viện kiểm sát nhân dân khu vực N - <Tỉnh>».
   - Đồng Nai là thành phố trực thuộc Trung ương từ 30/4/2026 (Nghị quyết 30/2026/QH16): hiển thị «thành phố Đồng Nai»; lựa chọn đã lưu («tinh»: "Đồng Nai") giữ nguyên.
   - VKSND cấp cao: tại Hà Nội, Đà Nẵng, Thành phố Hồ Chí Minh.
   Màn hình chào lần đầu có thêm bước chọn ngôn ngữ (Tiếng Việt / English), lưu localStorage "knks_lang". */
(function (g) {
  var D = g.KNKS_DONVI; if (!D) return;
  function T(k, vars) { return (g.KNKS_I18N && g.KNKS_I18N.t) ? g.KNKS_I18N.t(k, vars) : k; }
  function lang() { return (g.KNKS_I18N && g.KNKS_I18N.lang) ? g.KNKS_I18N.lang() : "vi"; }
  // [mã, tên ngắn, số VKSND khu vực]
  var TINH = [["01","Hà Nội",12],["04","Cao Bằng",5],["08","Tuyên Quang",8],["11","Điện Biên",5],["12","Lai Châu",4],["14","Sơn La",6],["15","Lào Cai",9],["19","Thái Nguyên",9],["20","Lạng Sơn",5],["22","Quảng Ninh",6],["24","Bắc Ninh",9],["25","Phú Thọ",17],["31","Hải Phòng",13],["33","Hưng Yên",8],["37","Ninh Bình",11],["38","Thanh Hóa",13],["40","Nghệ An",12],["42","Hà Tĩnh",5],["44","Quảng Trị",8],["46","Huế",4],["48","Đà Nẵng",12],["51","Quảng Ngãi",11],["52","Gia Lai",14],["56","Khánh Hòa",8],["66","Đắk Lắk",15],["68","Lâm Đồng",17],["75","Đồng Nai",14],["79","Hồ Chí Minh",19],["80","Tây Ninh",12],["82","Đồng Tháp",12],["86","Vĩnh Long",14],["91","An Giang",15],["92","Cần Thơ",14],["96","Cà Mau",9]];
  var TP = { "Hà Nội":1, "Hải Phòng":1, "Huế":1, "Đà Nẵng":1, "Hồ Chí Minh":1, "Cần Thơ":1, "Đồng Nai":1 };
  function tenTinh(t) {
    var display = t;
    if (lang() === "en" && g.KNKS_I18N && typeof g.KNKS_I18N.placeName === "function") {
      display = g.KNKS_I18N.placeName(t) || t;
    }
    if (t === "Hồ Chí Minh") return lang() === "en" ? "Ho Chi Minh City" : T("dv.hcm");
    return T(TP[t] ? "dv.tp" : "dv.tinhPref", { t: display });
  }
  var CAP = [["toi-cao","dv.cap.toi-cao"],["cap-cao","dv.cap.cap-cao"],["tinh","dv.cap.tinh"],["khu-vuc","dv.cap.khu-vuc"]];
  var CHUC = [
    ["Viện trưởng","dv.chuc.vt"],
    ["Phó Viện trưởng","dv.chuc.pvt"],
    ["Kiểm sát viên cao cấp","dv.chuc.ksvcc"],
    ["Kiểm sát viên trung cấp","dv.chuc.ksvtc"],
    ["Kiểm sát viên sơ cấp","dv.chuc.ksvsc"],
    ["Kiểm tra viên","dv.chuc.ktv"],
    ["Chuyên viên","dv.chuc.cv"]
  ];
  var BO_QUA = "knks-don-vi-bo-qua";
  var REG_KEY = "knks-thu-nghiem";
  var PLAY_URL = "https://play.google.com/apps/testing/io.github.hethongquanly.kynangkiemsat";
  /* Cấu hình web công khai mà Firebase Hosting phục vụ tại /__/firebase/init.json
     (trang hỏi đáp dùng Supabase, không có SDK Firebase sẵn trong repo). Không có appId trong tệp đó. */
  var FB_CFG = {
    apiKey: "AIzaSyDW8sdvRPJU4EGaTHvDlDAXIdUw1jGu4Fw",
    authDomain: "kynangkiemsat.firebaseapp.com",
    projectId: "kynangkiemsat",
    storageBucket: "kynangkiemsat.firebasestorage.app",
    messagingSenderId: "633139766234"
  };
  var FB_VER = "11.6.1";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function oneLine(s) { return String(s || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim(); }
  function gmailOk(s) { return /^[a-z0-9._%+-]+@(gmail|googlemail)\.com$/.test(s) && s.length <= 120; }
  function savedReg() {
    try {
      var o = JSON.parse(localStorage.getItem(REG_KEY) || "null");
      if (o && o.email && gmailOk(String(o.email).toLowerCase())) return { email: String(o.email).toLowerCase() };
    } catch (e) {}
    return null;
  }
  function sendDangKy(doc) {
    var base = "https://www.gstatic.com/firebasejs/" + FB_VER + "/";
    return Promise.all([
      import(base + "firebase-app.js"),
      import(base + "firebase-firestore.js")
    ]).then(function (pair) {
      var appMod = pair[0], fs = pair[1];
      var app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(FB_CFG);
      var db = fs.getFirestore(app);
      return fs.addDoc(fs.collection(db, "dang_ky_thu_nghiem"), {
        name: doc.name,
        donVi: doc.donVi,
        email: doc.email,
        lang: doc.lang,
        createdAt: fs.serverTimestamp()
      });
    });
  }

  function css() {
    if (document.getElementById("dv-css")) return;
    var s = document.createElement("style"); s.id = "dv-css";
    s.textContent = "#dv-modal{position:fixed;top:0;left:0;width:100%;height:100%;z-index:10000;background:rgba(6,22,48,.6);display:flex;align-items:center;justify-content:center;padding:14px;font-family:'Be Vietnam Pro',Arial,sans-serif}" +
      "#dv-modal .dv-box{background:#fff;color:#0f172a;width:100%;max-width:460px;max-height:92vh;overflow:auto;border-radius:18px;padding:20px 18px;box-shadow:0 20px 60px rgba(0,0,0,.35)}" +
      "html[data-theme=dark] #dv-modal .dv-box{background:#132230;color:#e2e8f0}" +
      "#dv-modal h2{margin:0 0 4px;font-size:19px;color:#1e5a8a}html[data-theme=dark] #dv-modal h2{color:#7cc4ff}" +
      "#dv-modal p.dv-m{margin:0 0 12px;font-size:13px;opacity:.8;line-height:1.5}" +
      "#dv-modal label{display:block;font-size:13px;font-weight:600;margin:10px 0 4px}" +
      "#dv-modal select,#dv-modal input,#dv-modal textarea{width:100%;box-sizing:border-box;min-height:44px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;font-size:15px;background:inherit;color:inherit}" +
      "#dv-modal textarea{min-height:68px;resize:vertical;line-height:1.4}" +
      "#dv-modal .dv-prev{margin-top:12px;padding:10px;border-radius:10px;background:rgba(13,148,136,.1);font-size:13px}" +
      "#dv-modal .dv-row{display:flex;gap:8px;margin-top:16px}#dv-modal .dv-row button{flex:1;min-height:46px;border-radius:12px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;border:1px solid #cbd5e1;background:transparent;color:inherit}" +
      "#dv-modal .dv-row .dv-ok{background:#1e5a8a;border-color:#1e5a8a;color:#fff}" +
      "#dv-modal .dv-lang{display:flex;gap:8px;margin:0 0 14px}" +
      "#dv-modal .dv-lang button{flex:1;min-height:44px;border-radius:12px;border:1px solid #cbd5e1;background:transparent;font:inherit;font-weight:800;cursor:pointer;color:inherit}" +
      "#dv-modal .dv-lang button[aria-pressed=true]{background:#1e5a8a;border-color:#1e5a8a;color:#fff}" +
      "#dv-modal .dv-hint{margin:12px 0 0;font-size:13px;line-height:1.45}" +
      "#dv-modal .dv-reg{margin-top:14px;padding:12px;border:1px solid #bfdbfe;border-radius:14px;background:#f8fbff}" +
      "html[data-theme=dark] #dv-modal .dv-reg{background:#0f1c2b;border-color:#24384a}" +
      "#dv-modal .dv-reg h3{margin:0 0 6px;font-size:16px;color:#1e5a8a}" +
      "html[data-theme=dark] #dv-modal .dv-reg h3{color:#7cc4ff}" +
      "#dv-modal .dv-opt{display:inline-block;margin-left:6px;font-size:11px;font-weight:800;color:#0f766e;background:#ccfbf1;border-radius:999px;padding:1px 8px;vertical-align:middle}" +
      "html[data-theme=dark] #dv-modal .dv-opt{background:#134e4a;color:#99f6e4}" +
      "#dv-modal .dv-check{display:flex;gap:8px;align-items:flex-start;font-weight:600;line-height:1.45}" +
      "#dv-modal .dv-check input{width:22px;min-width:22px;min-height:22px;height:22px;margin-top:2px;flex:0 0 auto;padding:0}" +
      "#dv-modal .dv-send,#dv-modal .dv-again,#dv-modal .dv-play{display:flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;margin-top:10px;min-height:46px;border-radius:12px;font:inherit;font-weight:800;font-size:15px;text-align:center;text-decoration:none;padding:8px 10px;cursor:pointer}" +
      "#dv-modal .dv-send{border:0;background:#0d9488;color:#fff}" +
      "#dv-modal .dv-send:disabled{opacity:.65;cursor:wait}" +
      "#dv-modal .dv-play{background:#1e5a8a;color:#fff}" +
      "#dv-modal .dv-again{border:1px solid #cbd5e1;background:transparent;color:inherit}" +
      "#dv-modal .dv-url{font-size:12px;word-break:break-all;margin:6px 0 0;opacity:.8}" +
      "#dv-modal ol.dv-steps{margin:8px 0;padding-left:18px;font-size:13px;line-height:1.45}" +
      "#dv-modal ol.dv-steps li{margin:6px 0}" +
      "#dv-modal .dv-err{color:#b91c1c;font-size:13px;font-weight:700;margin:8px 0 0;line-height:1.45}" +
      "html[data-theme=dark] #dv-modal .dv-err{color:#fca5a5}" +
      "#dv-modal [hidden]{display:none !important}";
    document.head.appendChild(s);
  }
  function opts(list, val) { return list.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === val ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join(""); }

  var openState = { first: false, cur: null };

  function guideInner(email) {
    return '<p class="dv-m">' + esc(T("reg.doneLead")) + "</p>" +
      '<ol class="dv-steps">' +
        "<li>" + esc(T("reg.step1")) + "</li>" +
        "<li>" + esc(T("reg.step2")) + "</li>" +
        "<li>" + esc(T("reg.step3")) + "</li>" +
        "<li>" + esc(T("reg.step4")) + "</li>" +
      "</ol>" +
      '<p class="dv-m" id="dv-reg-gmail">' + esc(T("reg.sameGmail", { email: email || "" })) + "</p>" +
      '<a class="dv-play" href="' + PLAY_URL + '" target="_blank" rel="noopener noreferrer">' + esc(T("reg.playBtn")) + "</a>" +
      '<p class="dv-url">' + esc(PLAY_URL) + "</p>" +
      '<p class="dv-m">' + esc(T("reg.continue")) + "</p>" +
      '<button type="button" class="dv-again" id="dv-reg-again">' + esc(T("reg.again")) + "</button>";
  }

  function open(first, keep) {
    css();
    var existing = document.getElementById("dv-modal");
    if (existing) existing.remove();
    var cur = (keep && keep.cap) ? keep : (D.get() || { cap: "khu-vuc", tinh: "Cần Thơ" });
    openState.first = !!first; openState.cur = cur;
    var reg = { mode: "form", name: cur.hoTen || "", unit: "", email: "", consent: false, nameAuto: true, unitAuto: true };
    if (keep && keep.regMode) {
      reg.mode = keep.regMode;
      reg.name = keep.regName || "";
      reg.unit = keep.regUnit || "";
      reg.email = keep.regEmail || "";
      reg.consent = !!keep.regConsent;
      reg.nameAuto = !!keep.regNameAuto;
      reg.unitAuto = !!keep.regUnitAuto;
    } else {
      var saved0 = savedReg();
      if (saved0) { reg.mode = "done"; reg.email = saved0.email; }
    }
    var L = lang();
    var m = document.createElement("div"); m.id = "dv-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true"); m.setAttribute("aria-labelledby", "dv-h");
    m.innerHTML = '<div class="dv-box">' +
      '<div class="dv-lang" role="group" aria-label="' + esc(T("dv.lang")) + '">' +
        '<button type="button" data-knks-lang="vi" aria-pressed="' + (L === "vi" ? "true" : "false") + '">Tiếng Việt</button>' +
        '<button type="button" data-knks-lang="en" aria-pressed="' + (L === "en" ? "true" : "false") + '">English</button>' +
      "</div>" +
      '<h2 id="dv-h">' + esc(T("dv.title")) + "</h2>" +
      '<p class="dv-m">' + esc(first ? T("dv.welcome") : T("dv.lead")) + "</p>" +
      '<label for="dv-cap">' + esc(T("dv.cap")) + '</label><select id="dv-cap">' + opts(CAP.map(function (x) { return [x[0], T(x[1])]; }), cur.cap) + "</select>" +
      '<div id="dv-w-cc"><label for="dv-cc">' + esc(T("dv.cc")) + '</label><select id="dv-cc">' + opts([["Hà Nội", tenTinh("Hà Nội")],["Đà Nẵng", tenTinh("Đà Nẵng")],["Hồ Chí Minh", T("dv.hcm")]], cur.capCao) + "</select></div>" +
      '<div id="dv-w-t"><label for="dv-t">' + esc(T("dv.tinh")) + '</label><select id="dv-t">' + opts(TINH.map(function (x) { return [x[1], tenTinh(x[1])]; }), cur.tinh || "Cần Thơ") + "</select></div>" +
      '<div id="dv-w-kv"><label for="dv-kv">' + esc(T("dv.kv")) + '</label><select id="dv-kv"></select></div>' +
      '<label for="dv-ten">' + esc(T("dv.hoten")) + '</label><input id="dv-ten" autocomplete="name" value="' + esc(cur.hoTen || "") + '" />' +
      '<label for="dv-cd">' + esc(T("dv.chuc")) + '</label><input id="dv-cd" list="dv-cdl" value="' + esc(cur.chucDanh || "") + '" /><datalist id="dv-cdl">' + CHUC.map(function (c) { return "<option value=\"" + esc(c[0]) + "\">" + esc(T(c[1])) + "</option>"; }).join("") + "</datalist>" +
      '<div class="dv-prev" id="dv-prev"></div>' +
      '<p class="dv-m dv-hint">' + esc(T("reg.hint")) + "</p>" +
      '<div class="dv-row"><button type="button" id="dv-skip">' + esc(first ? T("dv.skip") : T("dv.close")) + '</button><button type="button" class="dv-ok" id="dv-save">' + esc(T("dv.save")) + "</button></div>" +
      (D.get() ? '<p class="dv-m" style="margin:10px 0 0;text-align:center"><a href="#" id="dv-del" style="color:inherit">' + esc(T("dv.delete")) + "</a></p>" : "") +
      '<section class="dv-reg" id="dv-reg" aria-labelledby="dv-reg-h">' +
        '<h3 id="dv-reg-h">' + esc(T("reg.title")) + ' <span class="dv-opt">' + esc(T("reg.optional")) + "</span></h3>" +
        '<div id="dv-reg-form"' + (reg.mode === "done" ? " hidden" : "") + ">" +
          '<p class="dv-m">' + esc(T("reg.intro")) + ' <a href="privacy.html#thu-nghiem">' + esc(T("reg.privacy")) + "</a></p>" +
          '<label for="dv-reg-name">' + esc(T("reg.name")) + '</label><input id="dv-reg-name" autocomplete="name" data-auto="' + (reg.nameAuto ? "1" : "0") + '" value="' + esc(reg.name) + '" />' +
          '<label for="dv-reg-unit">' + esc(T("reg.unit")) + '</label><textarea id="dv-reg-unit" rows="2" data-auto="' + (reg.unitAuto ? "1" : "0") + '">' + esc(reg.unit) + "</textarea>" +
          '<label for="dv-reg-email">' + esc(T("reg.email")) + '</label><input id="dv-reg-email" type="email" inputmode="email" autocomplete="email" spellcheck="false" placeholder="' + esc(T("reg.emailPh")) + '" value="' + esc(reg.email) + '" />' +
          '<p class="dv-m">' + esc(T("reg.emailHint")) + "</p>" +
          '<label class="dv-check"><input id="dv-reg-ok" type="checkbox"' + (reg.consent ? " checked" : "") + " /> <span>" + esc(T("reg.consent")) + "</span></label>" +
          '<p class="dv-err" id="dv-reg-err" hidden></p>' +
          '<button type="button" class="dv-send" id="dv-reg-send">' + esc(T("reg.send")) + "</button>" +
        "</div>" +
        '<div id="dv-reg-done" data-email="' + esc(reg.email) + '"' + (reg.mode === "done" ? "" : " hidden") + ">" + guideInner(reg.email) + "</div>" +
      "</section></div>";
    document.body.appendChild(m);
    function $(id) { return document.getElementById(id); }
    function fillKv() {
      var t = TINH.filter(function (x) { return x[1] === $("dv-t").value; })[0], n = t ? t[2] : 0, o = [];
      var ten = $("dv-t").value === "Hồ Chí Minh" ? T("dv.hcm") : $("dv-t").value;
      for (var i = 1; i <= n; i++) o.push([String(i), T("dv.kvItem", { n: i, tinh: ten })]);
      $("dv-kv").innerHTML = opts(o, String(cur.khuVuc || "1"));
    }
    function val() {
      var c = $("dv-cap").value, o = { cap: c, hoTen: $("dv-ten").value.trim(), chucDanh: $("dv-cd").value.trim() };
      if (c === "cap-cao") o.capCao = $("dv-cc").value;
      if (c === "tinh" || c === "khu-vuc") o.tinh = $("dv-t").value;
      if (c === "khu-vuc") o.khuVuc = $("dv-kv").value;
      return o;
    }
    function applyAuto() {
      var name = $("dv-reg-name"), unit = $("dv-reg-unit");
      if (name && name.getAttribute("data-auto") === "1") name.value = $("dv-ten").value.trim();
      if (unit && unit.getAttribute("data-auto") === "1") unit.value = D.info(val()).ten;
    }
    function sync() {
      var c = $("dv-cap").value;
      $("dv-w-cc").hidden = c !== "cap-cao"; $("dv-w-t").hidden = !(c === "tinh" || c === "khu-vuc"); $("dv-w-kv").hidden = c !== "khu-vuc";
      var i = D.info(val());
      $("dv-prev").innerHTML = T("dv.preview", { ngan: esc(i.ngan) }).replace(esc(i.ngan), "<strong>" + esc(i.ngan) + "</strong>") +
        "<br>" + esc(T("dv.previewDoc", { td: i.tieuDe.join(" "), dia: i.diaDanh }));
      applyAuto();
    }
    function showGuide(email) {
      var done = $("dv-reg-done");
      done.hidden = false;
      done.setAttribute("data-email", email);
      done.innerHTML = guideInner(email);
      $("dv-reg-form").hidden = true;
      wireAgain();
      if (done.scrollIntoView) done.scrollIntoView({ block: "nearest" });
    }
    function wireAgain() {
      var again = $("dv-reg-again");
      if (!again) return;
      again.onclick = function () {
        $("dv-reg-done").hidden = true;
        $("dv-reg-form").hidden = false;
      };
    }
    fillKv(); sync();
    wireAgain();
    $("dv-cap").onchange = sync; $("dv-cc").onchange = sync; $("dv-kv").onchange = sync;
    $("dv-t").onchange = function () { cur.khuVuc = "1"; fillKv(); sync(); };
    $("dv-ten").addEventListener("input", applyAuto);
    $("dv-reg-name").addEventListener("input", function () { this.setAttribute("data-auto", "0"); });
    $("dv-reg-unit").addEventListener("input", function () { this.setAttribute("data-auto", "0"); });
    $("dv-save").onclick = function () { D.set(val()); try { localStorage.removeItem(BO_QUA); } catch (e) {} m.remove(); location.reload(); };
    $("dv-skip").onclick = function () { if (first) try { localStorage.setItem(BO_QUA, "1"); } catch (e) {} m.remove(); };
    if ($("dv-del")) $("dv-del").onclick = function (e) { e.preventDefault(); D.set(null); m.remove(); location.reload(); };
    $("dv-reg-send").onclick = function () {
      var btn = this;
      if (btn.disabled) return;
      var name = oneLine($("dv-reg-name").value);
      var unit = oneLine($("dv-reg-unit").value);
      var email = oneLine($("dv-reg-email").value).toLowerCase();
      var err = $("dv-reg-err");
      function showErr(k) { err.hidden = false; err.textContent = T(k); }
      err.hidden = true;
      if (name.length < 2) return showErr("reg.errName");
      if (name.length > 120 || unit.length > 200 || email.length > 120) return showErr("reg.errLong");
      if (unit.length < 2) return showErr("reg.errUnit");
      if (!gmailOk(email)) return showErr("reg.errEmail");
      if (!$("dv-reg-ok").checked) return showErr("reg.errConsent");
      if (typeof navigator !== "undefined" && navigator.onLine === false) return showErr("reg.errNet");
      btn.disabled = true;
      btn.textContent = T("reg.sending");
      var timed = new Promise(function (resolve, reject) {
        var timer = setTimeout(function () { reject(new Error("timeout")); }, 12000);
        sendDangKy({ name: name, donVi: unit, email: email, lang: lang() === "en" ? "en" : "vi" }).then(function (v) {
          clearTimeout(timer); resolve(v);
        }, function (e) { clearTimeout(timer); reject(e); });
      });
      timed.then(function () {
        try { localStorage.setItem(REG_KEY, JSON.stringify({ email: email, at: Date.now() })); } catch (e) {}
        showGuide(email);
      }).catch(function (e) {
        btn.disabled = false;
        btn.textContent = T("reg.send");
        var msg = String((e && e.message) || e || "");
        var off = (typeof navigator !== "undefined" && navigator.onLine === false) || /offline|network request failed|failed to fetch/i.test(msg);
        err.hidden = false;
        err.textContent = T(off ? "reg.errNet" : "reg.errFail");
      });
    };
    /* Đổi ngôn ngữ trong modal: giữ form, dựng lại */
    var langBtns = m.querySelectorAll(".dv-lang [data-knks-lang]");
    for (var bi = 0; bi < langBtns.length; bi++) {
      langBtns[bi].addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var next = this.getAttribute("data-knks-lang");
        if (g.KNKS_I18N && g.KNKS_I18N.set) g.KNKS_I18N.set(next);
      });
    }
    setTimeout(function () { $("dv-cap").focus(); }, 50);
  }
  function readKeep() {
    var keep = openState.cur || {};
    try {
      var cap = document.getElementById("dv-cap");
      if (cap) {
        keep = {
          cap: cap.value,
          capCao: (document.getElementById("dv-cc") || {}).value,
          tinh: (document.getElementById("dv-t") || {}).value,
          khuVuc: (document.getElementById("dv-kv") || {}).value,
          hoTen: (document.getElementById("dv-ten") || {}).value,
          chucDanh: (document.getElementById("dv-cd") || {}).value
        };
      }
      var done = document.getElementById("dv-reg-done");
      var name = document.getElementById("dv-reg-name");
      if (done && !done.hidden) {
        keep.regMode = "done";
        keep.regEmail = done.getAttribute("data-email") || "";
      } else if (name) {
        keep.regMode = "form";
        keep.regName = name.value;
        keep.regUnit = (document.getElementById("dv-reg-unit") || {}).value || "";
        keep.regEmail = (document.getElementById("dv-reg-email") || {}).value || "";
        keep.regConsent = !!((document.getElementById("dv-reg-ok") || {}).checked);
        keep.regNameAuto = name.getAttribute("data-auto") === "1";
        keep.regUnitAuto = (document.getElementById("dv-reg-unit") || {}).getAttribute && document.getElementById("dv-reg-unit").getAttribute("data-auto") === "1";
      }
    } catch (e) {}
    return keep;
  }
  g.KNKS_DONVI_UI = { open: open, TINH: TINH };
  if (g.KNKS_I18N && g.KNKS_I18N.onChange) {
    g.KNKS_I18N.onChange(function () {
      if (document.getElementById("dv-modal")) open(openState.first, readKeep());
    });
  }
  function scrollReg() {
    var el = document.getElementById("dv-reg");
    if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" });
  }
  function openReg() {
    var sheet = document.getElementById("pwa-sheet");
    if (sheet) sheet.classList.remove("show");
    if (!document.getElementById("dv-modal")) open(false);
    setTimeout(scrollReg, 40);
  }
  function boot() {
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-mo-dang-ky]") : null;
      if (!t) return;
      e.preventDefault();
      openReg();
    });
    var b = document.querySelectorAll("[data-mo-don-vi]");
    for (var i = 0; i < b.length; i++) b[i].addEventListener("click", function (e) { e.preventDefault(); open(false); });
    var skip = false; try { skip = localStorage.getItem(BO_QUA) === "1"; } catch (e) {}
    if (!D.get() && !skip && !/[?&]khongchao\b/.test(location.search)) open(true);
    if (/[?&]dangky=1(?:&|$)/.test(location.search)) {
      if (!document.getElementById("dv-modal")) open(false);
      setTimeout(scrollReg, 60);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
