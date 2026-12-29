/* Answers drawn from the app's own data: tools, Nghị quyết 205, precedents.
   Counts and lists are computed when the question is asked, not hardcoded.
   Queries are normalized (case, diacritics, hyphens, punctuation) in VI and EN. */
(function (g) {
  "use strict";
  var anLeCache = null;
  var anLeWait = null;
  var nqWait = null;
  var toolsWait = null;
  var symbolWait = null;
  var symbolLine = "";
  var symbolRecords = [];

  var WORD_NUM = [
    ["thirty two", "32"], ["twenty one", "21"],
    ["twelve", "12"], ["eleven", "11"], ["ten", "10"], ["nine", "9"],
    ["eight", "8"], ["seven", "7"], ["six", "6"], ["five", "5"],
    ["four", "4"], ["three", "3"], ["two", "2"], ["one", "1"]
  ];

  var STOP = {
    item: 1, the: 1, and: 1, for: 1, of: 1, a: 1, to: 1, in: 1, on: 1, or: 1,
    with: 1, by: 1, from: 1, at: 1, its: 1, into: 1, no: 1, than: 1, over: 1, under: 1,
    per: 1, via: 1, this: 1, that: 1, these: 1, those: 1, it: 1, be: 1, as: 1,
    muc: 1, cua: 1, va: 1, cho: 1, mot: 1, theo: 1, trong: 1, voi: 1, duoc: 1,
    la: 1, ve: 1, khi: 1, tai: 1, nay: 1, cac: 1, nhu: 1, sau: 1, tren: 1, den: 1, tu: 1
  };

  var GENERIC_UNI = { resolution: 1, nghi: 1, quyet: 1, nq: 1, qh15: 1 };

  /* Pairs and words that name the profession or a field of law, not one tool.
     "kiểm sát" is inside "Kiểm sát viên"; "dân sự" is inside a limitation question. */
  var GENERIC_WORD = {
    kiem: 1, sat: 1, vien: 1, ky: 1, nang: 1, vu: 1, an: 1, dan: 1, su: 1,
    hinh: 1, hanh: 1, chinh: 1, thi: 1, cong: 1, ich: 1, nghiep: 1,
    khoi: 1, kien: 1, thoi: 1, han: 1, tam: 1, giam: 1, giu: 1,
    khieu: 1, nai: 1, to: 1, cao: 1,
    civil: 1, criminal: 1, case: 1, cases: 1, supervision: 1, supervising: 1,
    skill: 1, skills: 1, professional: 1, procurator: 1, procuracy: 1,
    office: 1, judgment: 1, enforcement: 1, complaint: 1, complaints: 1,
    denunciation: 1, denunciations: 1, detention: 1, law: 1, legal: 1,
    tool: 1, tools: 1, guide: 1, form: 1, forms: 1, record: 1, records: 1,
    procedure: 1, procedures: 1, process: 1, interest: 1, rate: 1, fee: 1, fees: 1,
    time: 1, limit: 1, age: 1, file: 1, files: 1, question: 1, questions: 1,
    answer: 1, answers: 1, public: 1
  };
  var TOOL_GENERIC = {
    "kiem sat": 1, "vien kiem sat": 1, "kiem sat vien": 1, "ky nang": 1,
    "kiem sat viec": 1, "sat viec": 1,
    "vu an": 1, "dan su": 1, "hinh su": 1, "an dan su": 1, "an hinh su": 1,
    "civil case": 1, "criminal case": 1, "civil cases": 1, "criminal cases": 1
  };

  function fold(s) {
    return String(s || "")
      .toLowerCase()
      .replace(/đ/g, "d")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/['’]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function singularToken(w) {
    if (w === "children") return "child";
    if (w === "people" || w === "persons") return "person";
    if (w.length >= 4 && /[^s]s$/.test(w) && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function canon(s) {
    var t = fold(s);
    for (var i = 0; i < WORD_NUM.length; i++) {
      t = t.replace(new RegExp("\\b" + WORD_NUM[i][0] + "\\b", "g"), WORD_NUM[i][1]);
    }
    return t.split(" ").map(singularToken).join(" ").replace(/\s+/g, " ").trim();
  }

  function genericPhrase(p) {
    return p === "resolution" || p === "resolution 205" || p === "nghi quyet" ||
      p === "nghi quyet 205" || p === "nq 205" || p === "205";
  }

  function containsPhrase(q, p) {
    if (!p || !q) return false;
    return (" " + q + " ").indexOf(" " + p + " ") >= 0;
  }

  function weight(p) {
    var parts = p.split(" ");
    if (parts.length === 1 && GENERIC_UNI[parts[0]]) return 0;
    var content = [];
    for (var i = 0; i < parts.length; i++) if (!STOP[parts[i]]) content.push(parts[i]);
    if (!content.length) return 0;
    if (parts.length >= 2) return 12 + p.length;
    if (content[0].length >= 4 && !/^\d+$/.test(content[0])) return 8;
    return 0;
  }

  function ngrams(p, n) {
    var w = p.split(" ");
    var out = [];
    if (w.length < n) return out;
    for (var i = 0; i <= w.length - n; i++) out.push(w.slice(i, i + n).join(" "));
    return out;
  }

  function expandSyn(p) {
    var out = [];
    var pairs = [
      ["process", "procedure"], ["procedure", "process"],
      ["file handling", "handling file"], ["handling file", "file handling"],
      ["older person", "elderly"], ["person with disability", "disabled person"],
      ["natural resource", "mineral"], ["medicine safety", "drug safety"],
      ["medicine", "drug"], ["food safety", "food hygiene"],
      ["consumer protection", "consumer right"],
      ["joint circular", "inter agency circular"],
      ["cultural heritage", "monument"], ["personal data", "privacy"],
      ["ethnic minority", "ethnic group"], ["public interest", "public interest case"],
      ["identification principle", "identifying principle"],
      ["core element", "core factor"], ["professional skill", "working skill"]
    ];
    for (var i = 0; i < pairs.length; i++) {
      if (p.indexOf(pairs[i][0]) >= 0) out.push(p.split(pairs[i][0]).join(pairs[i][1]));
    }
    if (p.indexOf("10 step") >= 0) {
      out.push("10 step procedure");
      out.push("10 step process");
      out.push("procedure for handling file");
      out.push("process for handling file");
      out.push("handling file");
      out.push("file handling procedure");
      out.push("file handling process");
    }
    return out;
  }

  function variantRaws(s) {
    var out = [];
    if (/ten[-\s]?steps?/i.test(s)) {
      out.push(s.replace(/ten[-\s]?steps?/ig, "10-step"));
      out.push("10-step procedure");
      out.push("ten-step procedure");
      out.push("10-step process");
      out.push("ten-step process");
      out.push("procedure for handling files");
      out.push("process for handling files");
      out.push("handling files");
      out.push("file-handling procedure");
      out.push("10 steps");
      out.push("ten steps");
    }
    if (/\bfive\b/i.test(s)) out.push(s.replace(/\bfive\b/ig, "5"));
    if (/\bfour\b/i.test(s)) out.push(s.replace(/\bfour\b/ig, "4"));
    if (/\b32\b/.test(s)) out.push(s.replace(/\b32\b/g, "thirty-two"));
    if (/\bprocess\b/i.test(s)) out.push(s.replace(/\bprocess\b/ig, "procedure"));
    if (/\bprocedure\b/i.test(s)) out.push(s.replace(/\bprocedure\b/ig, "process"));
    if (/\bchildren\b/i.test(s)) out.push(s.replace(/\bchildren\b/ig, "child"));
    if (/\bfiles\b/i.test(s)) out.push(s.replace(/\bfiles\b/ig, "file"));
    if (/older persons/i.test(s)) out.push("elderly");
    if (/disabilit/i.test(s)) out.push("disability");
    if (/pregnant/i.test(s)) out.push("pregnancy");
    if (/natural resources/i.test(s)) out.push("minerals");
    if (/food safety/i.test(s)) out.push("food hygiene");
    if (/medicine/i.test(s)) out.push("drug safety");
    if (/consumer/i.test(s)) out.push("consumer rights");
    if (/joint circular/i.test(s)) out.push("inter-agency circular");
    if (/heritage/i.test(s)) out.push("monument");
    if (/e-commerce/i.test(s)) out.push("online platform");
    if (/personal-data|personal data/i.test(s)) out.push("privacy");
    if (/river/i.test(s)) out.push("river pollution");
    if (/catalogue|catalog/i.test(s)) out.push("catalog of forms");
    if (/ethnic/i.test(s)) out.push("ethnic minority");
    if (/coordination/i.test(s)) out.push("internal coordination");
    if (/principle/i.test(s)) out.push("identification principles");
    if (/core element/i.test(s)) out.push("four core elements");
    if (/public interest/i.test(s)) out.push("public-interest");
    if (/environment/i.test(s)) out.push("environmental");
    if (/impact/i.test(s)) out.push("environmental impact assessment");
    return out;
  }

  function enKeywords(item) {
    if (item._enRaw) return item._enRaw;
    var raw = [];
    var seen = {};
    function add(s) {
      var t = String(s || "").replace(/\s+/g, " ").trim();
      if (!t || !/[A-Za-z]/.test(t) || !/^[\x00-\x7F]+$/.test(t)) return;
      var key = t.toLowerCase();
      if (seen[key]) return;
      seen[key] = 1;
      raw.push(t);
    }
    var en = (item.t && item.t[1]) || "";
    add(en);
    add(en.replace(/^(?:item\s+[ivxlcdm]+|\d+)\s*[:.)-]?\s*/i, ""));
    add(en.replace(/^form\s+\d+\s*:\s*/i, ""));
    var fm = en.match(/form\s+\d+/i);
    if (fm) add(fm[0]);
    (item.k || []).forEach(function (k) { add(k); });
    raw.slice().forEach(function (s) { variantRaws(s).forEach(add); });
    item._enRaw = raw;
    return raw;
  }

  function phrasesOf(item) {
    if (item._ph) return item._ph;
    var seen = {};
    var out = [];
    function addCanon(s) {
      var p = canon(s);
      if (!p || p.length < 3 || seen[p] || genericPhrase(p)) return;
      seen[p] = 1;
      out.push(p);
      ngrams(p, 2).concat(ngrams(p, 3)).forEach(function (g) {
        if (!seen[g] && !genericPhrase(g) && weight(g) > 0) { seen[g] = 1; out.push(g); }
      });
    }
    enKeywords(item).forEach(addCanon);
    (item.k || []).forEach(addCanon);
    if (item.t) { addCanon(item.t[0]); addCanon(item.t[1]); }
    var extra = [];
    out.forEach(function (p) { expandSyn(p).forEach(function (x) { extra.push(x); }); });
    extra.forEach(addCanon);
    item._ph = out;
    return out;
  }

  function folderItem(folder) {
    if (!folder._as) folder._as = { t: folder.f, k: [] };
    return folder._as;
  }

  function scoreItem(q, item, folder) {
    var score = 0;
    phrasesOf(item).forEach(function (p) {
      if (containsPhrase(q, p)) score += weight(p);
    });
    if (folder) {
      var extra = 0;
      phrasesOf(folderItem(folder)).forEach(function (p) {
        if (containsPhrase(q, p)) extra += weight(p);
      });
      score += Math.round(extra * 0.4);
    }
    return score;
  }

  function yearOf(d) {
    var m = String(d || "").match(/(\d{4})/);
    return m ? m[1] : "";
  }
  function numOf(so) {
    var m = String(so || "").match(/(\d{2}\/\d{4}\/AL)/i);
    return m ? m[1].toUpperCase() : String(so || "");
  }
  function isEn() {
    try {
      if (g.KNKS_I18N && g.KNKS_I18N.isEn) return g.KNKS_I18N.isEn();
      return localStorage.getItem("knks_lang") === "en";
    } catch (e) { return false; }
  }
  function tr(key) {
    if (g.KNKS_I18N && g.KNKS_I18N.t) {
      var v = g.KNKS_I18N.t(key);
      if (v && v !== key) return v;
    }
    return "";
  }
  function bothTitles(id) {
    var i18n = g.KNKS_I18N;
    var out = [];
    if (!i18n) return out;
    ["title"].forEach(function (part) {
      var key = "tool." + id + "." + part;
      if (i18n.VI && i18n.VI[key]) out.push(String(i18n.VI[key]).split("—")[0]);
      if (i18n.EN && i18n.EN[key]) out.push(String(i18n.EN[key]).split("—")[0]);
    });
    return out;
  }
  function scriptSrc() {
    var s = document.querySelector('script[src*="knks-knowledge.js"], script[src*="knks-chat.js"]');
    return (s && s.src) || "";
  }
  function rootUrl() {
    var src = scriptSrc();
    if (!src) return new URL("./", location.href).href;
    return new URL("../../", src).href;
  }

  function loadAnLe() {
    if (anLeCache) return Promise.resolve(anLeCache);
    if (g.KNKS_ANLE && g.KNKS_ANLE.length) { anLeCache = g.KNKS_ANLE; return Promise.resolve(anLeCache); }
    if (anLeWait) return anLeWait;
    anLeWait = new Promise(function (ok) {
      var frame = document.createElement("iframe");
      frame.setAttribute("aria-hidden", "true");
      frame.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
      var done = false;
      function finish(list) {
        if (done) return;
        done = true;
        g.removeEventListener("message", onMsg);
        try { frame.remove(); } catch (e) {}
        anLeCache = list || [];
        ok(anLeCache);
      }
      function onMsg(ev) {
        var d = ev && ev.data;
        if (d && d.knksAnLe && d.knksAnLe.length) finish(d.knksAnLe);
      }
      g.addEventListener("message", onMsg);
      frame.onload = function () {
        try {
          var list = frame.contentWindow && frame.contentWindow.KNKS_ANLE;
          if (list && list.length) finish(list.slice());
        } catch (e) {}
      };
      setTimeout(function () { finish(anLeCache || []); }, 20000);
      frame.src = rootUrl() + "Tool/CoSoVanBanPhapLuat/index.html";
      (document.body || document.documentElement).appendChild(frame);
    });
    return anLeWait;
  }

  function loadNq() {
    if (g.NQ205 && g.NQ205.tree) return Promise.resolve(g.NQ205);
    if (nqWait) return nqWait;
    nqWait = new Promise(function (ok) {
      var s = document.createElement("script");
      s.src = rootUrl() + "Tool/KhoiKienCongIch/nq205-data.js";
      s.onload = function () { ok(g.NQ205 || null); };
      s.onerror = function () { ok(null); };
      document.head.appendChild(s);
    });
    return nqWait;
  }

  function loadTools() {
    if (toolsWait) return toolsWait;
    toolsWait = fetch(rootUrl() + "index.html").then(function (r) { return r.text(); }).then(function (html) {
      var out = [];
      var re = /\{[^{}]*\bid:'([^']+)'[^{}]*\}/g;
      var m;
      while ((m = re.exec(html))) {
        var chunk = m[0];
        if (/hidden\s*:\s*true/.test(chunk)) continue;
        var id = m[1];
        var title = (chunk.match(/\btitle:'([^']*)'/) || [])[1] || id;
        var desc = (chunk.match(/\bdesc:'([^']*)'/) || [])[1] || "";
        var url = (chunk.match(/\burl:'([^']*)'/) || [])[1] || "";
        out.push({ id: id, title: title, desc: desc, url: url });
      }
      return out;
    }).catch(function () { return []; });
    return toolsWait;
  }

  function decodeJs(s) {
    return String(s || "")
      .replace(/\\u([0-9a-fA-F]{4})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\x([0-9a-fA-F]{2})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })
      .replace(/\\n/g, " ")
      .replace(/\\r/g, " ")
      .replace(/\\"/g, "\"")
      .replace(/\\\\/g, "\\");
  }

  function typeFromWords(t) {
    if (/thong tu lien tich|joint circular/.test(t)) return "ttlt";
    if (/nghi dinh|\bdecree\b/.test(t)) return "nd";
    if (/nghi quyet|\bresolution\b/.test(t)) return "nq";
    if (/quyet dinh|\bdecision\b/.test(t)) return "qd";
    if (/thong tu|\bcircular\b/.test(t)) return "tt";
    if (/phap lenh|\bordinance\b/.test(t)) return "pl";
    if (/bo luat|\bluat\b|\blaws?\b/.test(t)) return "luat";
    if (/quy che|\bregulations?\b/.test(t)) return "qc";
    if (/chi thi/.test(t)) return "ct";
    return "";
  }

  function typeFromIssuer(issuer) {
    var first = String(issuer || "").split(" ")[0];
    if (first === "ttlt") return "ttlt";
    if (first === "qd" || first === "nd" || first === "nq" || first === "tt" || first === "ct" || first === "pl") return first;
    if (/^qh\d*/.test(first)) return "qh";
    if (/^ubtvqh/.test(first)) return "nq";
    if (first === "al") return "al";
    return "";
  }

  function typesCompatible(citeType, sym) {
    if (!citeType) return true;
    var st = sym.type || typeFromIssuer(sym.issuer);
    if (!st || st === citeType) return true;
    var head = String(sym.issuer || "").split(" ")[0];
    var qh = st === "qh" || /^qh/.test(head);
    if (qh && (citeType === "luat" || citeType === "nq" || citeType === "qh")) return true;
    if ((st === "luat" || st === "nq") && (citeType === "luat" || citeType === "nq")) return qh;
    return false;
  }

  function extractDates(folded) {
    var dates = [];
    var re = /\b(\d{1,2}) (\d{1,2}) (\d{4})\b/g;
    var m;
    while ((m = re.exec(folded))) {
      dates.push({
        d: parseInt(m[1], 10),
        m: parseInt(m[2], 10),
        y: m[3],
        key: parseInt(m[1], 10) + "/" + parseInt(m[2], 10) + "/" + m[3]
      });
    }
    return dates;
  }

  function parseRecord(raw) {
    var n = fold(raw);
    if (!n || !/\d/.test(n)) return null;
    var dates = extractDates(n);
    var body = n.replace(/\b\d{1,2} \d{1,2} \d{4}\b/g, " ").replace(/\bngay\b/g, " ").replace(/\bdated\b/g, " ").replace(/\s+/g, " ").trim();
    var type = typeFromWords(body);
    var code = body.match(/(\d{1,4}) (\d{4})(?:\s+([a-z][a-z0-9 ]*))?/);
    if (code) {
      var issuer = (code[3] || "").trim();
      return {
        num: parseInt(code[1], 10),
        year: code[2],
        issuer: issuer,
        type: type || typeFromIssuer(issuer),
        dates: dates,
        dateKey: dates.length ? dates[0].key : ""
      };
    }
    var inst = body.match(/(\d{1,4})(?:\s+([a-z][a-z0-9 ]*))?/);
    if (!inst) return null;
    var rest = (inst[2] || "").trim();
    if (/^(and|va|or)$/.test(rest)) rest = "";
    return {
      num: parseInt(inst[1], 10),
      year: "",
      issuer: rest,
      type: type || typeFromIssuer(rest),
      dates: dates,
      dateKey: dates.length ? dates[0].key : ""
    };
  }

  function issuedKey(raw) {
    var dates = extractDates(fold(raw));
    return dates.length ? dates[0].key : "";
  }

  function addSymbolRecord(raw, issuedRaw) {
    var rec = parseRecord(raw);
    if (!rec) return;
    rec.dates = [];
    rec.dateKey = "";
    rec.issued = issuedKey(issuedRaw);
    symbolRecords.push(rec);
  }

  function harvestDocSymbols(html, symbols, seen) {
    var re = /["']?(soHieu|soAnLe|soThongBao|maQuyTrinh|tenVanBan|tenBieuMau)["']?\s*:\s*"((?:\\.|[^"\\])*)"/g;
    var m;
    while ((m = re.exec(html))) {
      var field = m[1];
      var val = decodeJs(m[2]).trim();
      if (!val) continue;
      if (/^(?:soHieu|soAnLe|soThongBao|maQuyTrinh)$/.test(field) && !seen[val]) {
        seen[val] = 1;
        symbols.push(val);
        var rest = html.slice(m.index + m[0].length, m.index + m[0].length + 1200);
        var cut = rest.search(/["']?(?:soHieu|soAnLe|soThongBao|maQuyTrinh)["']?\s*:/);
        if (cut >= 0) rest = rest.slice(0, cut);
        var issued = (rest.match(/["']?ngayBanHanh["']?\s*:\s*"((?:\\.|[^"\\])*)"/) || [])[1] || "";
        addSymbolRecord(val, issued ? decodeJs(issued) : "");
      }
    }
    var keyRe = /"(\d{1,4})\/(\d{4})"/g;
    var km;
    while ((km = keyRe.exec(html))) {
      symbolRecords.push({
        num: parseInt(km[1], 10),
        year: km[2],
        issuer: "al",
        type: "al",
        dates: [],
        dateKey: ""
      });
    }
  }

  function loadDocSymbols() {
    if (symbolWait) return symbolWait;
    function textOf(url) {
      return fetch(url).then(function (r) { return r.ok ? r.text() : ""; }).catch(function () { return ""; });
    }
    symbolWait = Promise.all([
      textOf(rootUrl() + "Tool/CoSoVanBanPhapLuat/index.html"),
      textOf(rootUrl() + "Tool/CoSoVanBanPhapLuat/vb-2026-bo-sung.js")
    ]).then(function (parts) {
      var symbols = [];
      var seen = {};
      parts.forEach(function (html) { if (html) harvestDocSymbols(html, symbols, seen); });
      symbolLine = symbols.join(", ");
      return symbols;
    }).catch(function () {
      symbolLine = "";
      symbolRecords = [];
      return [];
    });
    return symbolWait;
  }

  var REF_RES = [
    /\b\d{1,4}\/\d{4}\/[A-Za-zĐđ][A-Za-z0-9Đđ.-]*/g,
    /\b\d{1,4}\/\d{4}-[A-Za-zĐđ][A-Za-z0-9Đđ.-]*/g,
    /(?<![\d\/])\b\d{1,4}\/[A-Za-zĐđ]{1,16}(?:-[A-Za-z0-9Đđ]{1,24})+(?:\s+ngày\s+\d{1,2}\/\d{1,2}\/\d{4}|\s+dated\s+\d{1,2}\/\d{1,2}\/\d{4})?/g,
    /\b(?:Joint\s+Circulars?|Thông\s*tư\s+liên\s+tịch|Thông\s*tư|Nghị\s*định|Nghị\s*quyết|Quyết\s*định|Pháp\s*lệnh|Bộ\s*luật|Luật|Regulations?|Circulars?|Decrees?|Resolutions?|Decisions?|Ordinances?|Laws?)\s+(?:số\s+|No\.?\s*)?\d{1,4}(?:\/\d{4}(?:\/[A-Za-zĐđ][A-Za-z0-9Đđ.-]*|-[A-Za-zĐđ][A-Za-z0-9Đđ.-]*)?|\/[A-Za-zĐđ][A-Za-z0-9Đđ.-]*)?(?:\s+ngày\s+\d{1,2}\/\d{1,2}\/\d{4}|\s+dated\s+\d{1,2}\/\d{1,2}\/\d{4})?(?:\s*(?:,|and|và)\s*\d{1,4}(?![\d\/]))*/gi
  ];

  function issuerEq(cite, sym) {
    if (!cite) return true;
    if (!sym) return false;
    if (sym === cite) return true;
    if (sym.indexOf(cite + " ") === 0) return true;
    if (cite.indexOf(sym + " ") === 0) return true;
    return false;
  }

  function yearsOf(sym) {
    return sym.year ? [sym.year] : [];
  }

  function recordMatches(cite, sym) {
    if (!cite || !sym || cite.num !== sym.num) return false;
    if (cite.issuer && !issuerEq(cite.issuer, sym.issuer)) return false;
    if (cite.year && yearsOf(sym).indexOf(cite.year) < 0) return false;
    if (cite.dateKey && sym.issued && cite.dateKey !== sym.issued) return false;
    if (!cite.issuer && !cite.year && cite.type && !typesCompatible(cite.type, sym)) return false;
    return true;
  }

  function splitRecords(raw) {
    var folded = fold(raw);
    var bits = String(raw || "").split(/\s+(?:and|và)\s+/i);
    if (bits.length > 1 && bits.every(function (b) { return /\d/.test(b); })) {
      var type = typeFromWords(folded);
      var out = [];
      bits.forEach(function (b) {
        var rec = parseRecord(b);
        if (!rec) {
          var m = fold(b).match(/(\d{1,4})/);
          if (m) rec = { num: parseInt(m[1], 10), year: "", issuer: "", type: type, dates: [], dateKey: "" };
        } else if (!rec.type && type) rec.type = type;
        if (rec) out.push(rec);
      });
      if (out.length) return out;
    }
    var one = parseRecord(raw);
    return one ? [one] : [];
  }

  function refsIn(text) {
    var out = [];
    var seen = {};
    var src = String(text || "");
    REF_RES.forEach(function (re) {
      re.lastIndex = 0;
      var m;
      while ((m = re.exec(src))) {
        var raw = m[0];
        var key = fold(raw);
        if (seen[key]) continue;
        seen[key] = 1;
        out.push(raw);
      }
    });
    return out;
  }

  function poolFor(extra) {
    var pool = symbolRecords.slice();
    refsIn(extra).forEach(function (raw) {
      splitRecords(raw).forEach(function (rec) { pool.push(rec); });
    });
    return pool;
  }

  function unknownDocRefs(answer, extra) {
    var pool = poolFor(extra);
    var found = [];
    refsIn(answer).forEach(function (raw) {
      var cites = splitRecords(raw);
      var ok = cites.length && cites.every(function (c) {
        return pool.some(function (sym) { return recordMatches(c, sym); });
      });
      if (!ok) found.push(raw);
    });
    return found;
  }

  function annotateCitations(answer, extra, langCode) {
    return loadDocSymbols().then(function () {
      var text = String(answer || "");
      if (!unknownDocRefs(text, extra).length) return text;
      var note = langCode === "en"
        ? "Check this reference against the official text or the legal database in the app."
        : "Đối chiếu số hiệu này với văn bản chính thức hoặc mục cơ sở dữ liệu trong ứng dụng.";
      if (text.indexOf(note) >= 0) return text;
      return text.replace(/\s+$/, "") + "\n\n" + note;
    });
  }

  var TOOL_KEYS = [
    ["tinh-lai-suat", ["lai suat", "tinh lai", "interest rate", "interest calculator", "interest rate calculator", "calculate interest"]],
    ["tinh-an-phi", ["an phi", "le phi", "phi thads", "court fee", "court fees", "enforcement fee", "filing fee", "calculate court fee"]],
    ["tinh-tuoi-thoi-han", ["thoi han", "tam giam", "tam giu", "tinh tuoi", "time limit", "time-limit", "detention period", "age calculator", "calculate age", "deadline calculator"]],
    ["kiem-sat-an-ds", ["an dan su", "kiem sat dan su", "kdtm", "hanh chinh", "lao dong", "civil case supervision", "civil cases", "supervision of civil cases", "civil case", "civil procedure", "civil procedure form", "commercial cases", "administrative cases", "labour cases"]],
    ["kiem-sat-an-hs", ["an hinh su", "kiem sat hinh su", "criminal case", "criminal cases", "supervision of criminal cases", "criminal case supervision"]],
    ["kiem-sat-thads", ["thi hanh an dan su", "thads", "thi hanh an hanh chinh", "civil judgment enforcement", "enforcement of civil judgments", "administrative judgment enforcement"]],
    ["kiem-sat-thahs", ["thi hanh an hinh su", "thahs", "criminal judgment execution", "criminal judgment", "sentence reduction"]],
    ["giai-quyet-kn-tc", ["khieu nai", "to cao", "complaint", "denunciation", "complaints and denunciations", "settle a complaint"]],
    ["co-so-van-ban-pl", ["co so du lieu", "van ban phap luat", "legal database", "database of legal texts", "precedent database"]],
    ["khoi-kien-cong-ich", ["nghi quyet 205", "resolution 205", "nq 205", "cong ich", "public interest litigation", "public-interest litigation"]],
    ["nghiep-vu-van-phong", ["van phong", "nghiep vu van phong", "office skill", "office professional skills", "records and archives"]],
    ["an-danh-tool", ["an danh", "che thong tin", "anonymizer", "anonymise", "anonymization", "document anonymization", "anonymize", "mask personal data", "redact a document"]],
    ["huong-dan-so-do-tu-duy", ["so do tu duy", "mind map", "mind-map", "mindmap", "mind map guide"]],
    ["scan-pdf-word", ["nhan dang chu", "ocr vietnamese", "pdf to word", "photo to pdf", "scan to word"]],
    ["bien-ban-hop", ["bien ban hop", "giong noi", "speech to text", "meeting minutes", "transcribe speech"]],
    ["docx-to-md-tool", ["docx to markdown", "word to markdown", "markdown converter"]],
    ["so-sanh-van-ban", ["so sanh van ban", "compare documents", "document comparison", "diff two texts"]],
    ["tra-cuu-linh-vuc", ["tra cuu toi danh", "tra cuu tranh chap", "offenses disputes index", "offence index", "dispute index"]],
    ["tu-dien-thuat-ngu", ["tu dien thuat ngu", "viet tat", "glossary", "abbreviations", "glossary and abbreviations"]],
    ["file-renamer-tool", ["doi ten file", "batch rename", "file renamer", "rename files"]],
    ["hoi-dap-nghiep-vu", ["hoi dap nghiep vu", "questions and answers", "professional q a", "professional questions"]]
  ];

  function toolPhrases(id, keys) {
    var cacheKey = id;
    if (!toolPhrases._c) toolPhrases._c = {};
    if (toolPhrases._c[cacheKey]) return toolPhrases._c[cacheKey];
    var titles = bothTitles(id);
    var item = { t: [titles[0] || "", titles[1] || titles[0] || ""], k: keys || [] };
    if (!item.t[1]) item.t[1] = (keys || []).filter(function (k) { return /^[\x00-\x7F]+$/.test(k); }).join(", ");
    var phrases = phrasesOf(item);
    toolPhrases._c[cacheKey] = { item: item, phrases: phrases };
    return toolPhrases._c[cacheKey];
  }

  function toolIndex() {
    return TOOL_KEYS.map(function (row) {
      var pack = toolPhrases(row[0], row[1]);
      return { id: row[0], en: enKeywords(pack.item) };
    });
  }

  function toolPhraseGeneric(p) {
    if (TOOL_GENERIC[p]) return true;
    var parts = p.split(" ").filter(function (w) { return !STOP[w]; });
    if (!parts.length) return true;
    for (var i = 0; i < parts.length; i++) if (!GENERIC_WORD[parts[i]]) return false;
    return true;
  }

  function navIntent(q) {
    return /\bo dau\b|\bnam dau\b|\bmo dau\b|\bo muc nao\b|\bnam o muc nao\b|\bmo o dau\b|\bco cong cu nao\b|\bcach dung\b|\bcach mo\b|\bhuong dan\b|\bwhere is\b|\bwhere are\b|\bwhere can\b|\bwhich tool\b|\bwhich card\b|\bopen the\b|\bhow do i\b|\bhow to use\b|\bhow to open\b|\bhow does\b|\bcalculator\b/.test(q)
      || /\btinh (lai|an phi|tuoi|le phi|thoi han)\b/.test(q);
  }

  function toolHit(q) {
    var intent = navIntent(q);
    var best = null;
    for (var i = 0; i < TOOL_KEYS.length; i++) {
      var pack = toolPhrases(TOOL_KEYS[i][0], TOOL_KEYS[i][1]);
      var score = 0;
      var distinctive = false;
      pack.phrases.forEach(function (p) {
        if (!containsPhrase(q, p)) return;
        var w = weight(p);
        if (!w) return;
        if (toolPhraseGeneric(p)) {
          if (!intent || w < 12) return;
          score += Math.min(w, 16);
          return;
        }
        score += w;
        if (w >= 20) distinctive = true;
      });
      var ok = intent ? score >= 12 : (distinctive && score >= 20);
      if (ok && (!best || score > best.score)) best = { id: TOOL_KEYS[i][0], score: score };
    }
    return best;
  }

  function precedentsInYear(list, year) {
    return (list || []).filter(function (a) { return yearOf(a.ngay) === String(year); });
  }

  function answerAnLe(q) {
    var year = (q.match(/\b(20\d{2})\b/) || [])[1];
    var about = /an le|precedent/.test(q);
    if (!about) return null;
    var countish = /bao nhieu|how many|so luong|count/.test(q);
    var where = /o dau|where|which section|mo danh sach/.test(q);
    if (year && (countish || /nam\s+20|in 20|adopted|adoption|ngay ban hanh/.test(q))) {
      return loadAnLe().then(function (list) {
        var rows = precedentsInYear(list, year);
        var nums = rows.map(function (a) { return numOf(a.so); });
        var en = isEn();
        var text = en
          ? "The legal database has " + rows.length + " precedent" + (rows.length === 1 ? "" : "s") + " whose adoption date falls in " + year + ". The count uses the date of issue shown on each precedent (ngay ban hanh, the adoption date), not the publication date. Numbers: " + (nums.join(", ") || "(none)") + "."
          : "Cơ sở dữ liệu văn bản pháp luật có " + rows.length + " án lệ có ngày ban hành (ngày thông qua, mục «Ngày ban hành») trong năm " + year + ", không tính theo ngày công bố. Số án lệ: " + (rows.map(function (a) { return a.so; }).join(", ") || "(không có)") + ".";
        return {
          text: text,
          links: [{
            tool: "co-so-van-ban-pl",
            query: "gid=al&cid=al-al&nam=" + year,
            label: en ? "Open the " + year + " precedent list" : "Mở danh sách án lệ năm " + year
          }]
        };
      });
    }
    if (where || countish) {
      return loadAnLe().then(function (list) {
        var en = isEn();
        var text = en
          ? "The legal database currently holds " + list.length + " precedents. Open the full list in the Legal Database."
          : "Cơ sở dữ liệu văn bản pháp luật hiện có " + list.length + " án lệ. Mở danh sách trong mục Án lệ.";
        return {
          text: text,
          links: [{ tool: "co-so-van-ban-pl", query: "gid=al&cid=al-al", label: en ? "Open the precedent list" : "Mở danh sách án lệ" }]
        };
      });
    }
    return null;
  }

  function nqLabel(pair) {
    if (!pair) return "";
    return isEn() ? (pair[1] || pair[0]) : (pair[0] || "");
  }

  function plainBit(html) {
    return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
  }

  function answerNq(q) {
    if (!/nghi quyet 205|resolution 205|nq 205|resolution no 205/.test(q)) return null;
    return loadNq().then(function (data) {
      var en = isEn();
      if (!data || !data.tree) {
        return { text: en ? "Resolution 205 is in the public-interest litigation tool." : "Nghị quyết 205 nằm ở mục kỹ năng khởi kiện công ích.", links: [{ tool: "khoi-kien-cong-ich", query: "", label: en ? "Open Resolution 205" : "Mở Nghị quyết 205" }] };
      }
      var scored = [];
      data.tree.forEach(function (folder, fi) {
        folder.items.forEach(function (item, ii) {
          var score = scoreItem(q, item, folder);
          if (score >= 8) scored.push({ score: score, fi: fi, ii: ii, item: item, folder: folder });
        });
      });
      scored.sort(function (a, b) { return b.score - a.score || a.fi - b.fi || a.ii - b.ii; });
      if (scored.length) {
        var top = scored[0].score;
        var picked = scored.filter(function (h) { return h.score >= top * 0.72; }).slice(0, 3);
        var lines = [];
        var links = [];
        picked.forEach(function (hit) {
          lines.push(nqLabel(hit.folder.f) + " — " + nqLabel(hit.item.t));
          links.push({
            tool: "khoi-kien-cong-ich",
            query: "f=" + hit.fi + "&i=" + hit.ii,
            label: en ? "Open: " + nqLabel(hit.item.t) : "Mở: " + nqLabel(hit.item.t)
          });
        });
        return {
          text: (en ? "Matching sections in the Resolution 205 tool:" : "Mục khớp trong công cụ Nghị quyết 205:") + "\n" + lines.join("\n"),
          links: links
        };
      }
      var folders = data.tree.map(function (folder) { return nqLabel(folder.f); });
      return {
        text: (en ? "Resolution 205 is the public-interest litigation tool. Chapters:" : "Nghị quyết 205 nằm ở công cụ khởi kiện công ích. Các chương:") + "\n" + folders.join("\n"),
        links: [{ tool: "khoi-kien-cong-ich", query: "f=6&i=0", label: en ? "Open Resolution No. 205/2025/QH15" : "Mở Nghị quyết số 205/2025/QH15" }]
      };
    });
  }

  function answerTool(q) {
    var hit = toolHit(q);
    if (!hit) return null;
    if (hit.id === "co-so-van-ban-pl" && /an le|precedent/.test(q)) return null;
    if (hit.id === "khoi-kien-cong-ich") return null;
    return loadTools().then(function (tools) {
      var card = null;
      for (var i = 0; i < tools.length; i++) if (tools[i].id === hit.id) card = tools[i];
      var en = isEn();
      var name = tr("tool." + hit.id + ".title") || (card && card.title) || hit.id;
      var desc = tr("tool." + hit.id + ".desc") || (card && card.desc) || "";
      if (en && desc && /[àáảãạăâèéêìíòóôơùúưỳýđ]/i.test(desc)) desc = "";
      var text = en
        ? "That is in the home card “" + name + "”." + (desc ? " " + desc : "")
        : "Mục này nằm ở thẻ «" + name + "» trên trang chủ." + (desc ? " " + desc : "");
      return { text: text, links: [{ tool: hit.id, query: "", label: en ? "Open " + name : "Mở " + name }] };
    });
  }

  var CONTEXT_GENERIC = {
    can: 1, luu: 1, gi: 1, bi: 1, lam: 1, viec: 1, nao: 1, bao: 1, lau: 1,
    giup: 1, nen: 1, what: 1, should: 1, when: 1, keep: 1, mind: 1, does: 1,
    how: 1, long: 1, about: 1, your: 1, you: 1, please: 1
  };

  function contextTokOk(w) {
    return !!w && w.length >= 3 && !STOP[w] && !GENERIC_WORD[w] && !GENERIC_UNI[w] && !CONTEXT_GENERIC[w] && !/^\d+$/.test(w);
  }

  function contextSignals(q) {
    var toks = canon(q).split(" ").filter(Boolean);
    var uni = [];
    var bi = [];
    for (var i = 0; i < toks.length; i++) {
      if (contextTokOk(toks[i]) && toks[i].length >= 5) uni.push(toks[i]);
      if (i && contextTokOk(toks[i - 1]) && contextTokOk(toks[i])) bi.push(toks[i - 1] + " " + toks[i]);
    }
    return { uni: uni, bi: bi };
  }

  function contextScore(q, blob) {
    var sig = contextSignals(q);
    var hay = " " + canon(blob) + " ";
    var biHits = 0;
    var uniHits = 0;
    sig.bi.forEach(function (p) { if (hay.indexOf(" " + p + " ") >= 0) biHits++; });
    sig.uni.forEach(function (w) { if (hay.indexOf(" " + w + " ") >= 0) uniHits++; });
    if (biHits < 1 && uniHits < 2) return 0;
    return biHits * 20 + uniHits * 5;
  }

  function toolKeysFor(id) {
    for (var i = 0; i < TOOL_KEYS.length; i++) if (TOOL_KEYS[i][0] === id) return TOOL_KEYS[i][1];
    return [];
  }

  function context(question) {
    var q = canon(question);
    return Promise.all([loadTools(), loadNq()]).then(function (pair) {
      var tools = pair[0] || [];
      var nq = pair[1];
      var lines = [];
      var toolHits = [];
      tools.forEach(function (c) {
        var titles = bothTitles(c.id);
        var blob = [c.title].concat(titles).concat(toolKeysFor(c.id)).join(" ");
        var score = contextScore(q, blob);
        if (score > 0) toolHits.push({ score: score, c: c });
      });
      toolHits.sort(function (a, b) { return b.score - a.score; });
      toolHits.slice(0, 2).forEach(function (hit) {
        var c = hit.c;
        lines.push("TOOL " + c.id + ": " + (tr("tool." + c.id + ".title") || c.title) + " | link tool=" + c.id);
      });
      if (nq && nq.tree) {
        var hits = [];
        nq.tree.forEach(function (folder, fi) {
          folder.items.forEach(function (item, ii) {
            var blob = [item.t[0], item.t[1], (item.k || []).join(" "), folder.f[0], folder.f[1]].join(" ");
            var score = contextScore(q, blob);
            if (score > 0) hits.push({ s: score, fi: fi, ii: ii, item: item });
          });
        });
        hits.sort(function (a, b) { return b.s - a.s; });
        hits.slice(0, 3).forEach(function (hit) {
          lines.push("NQ205 " + nqLabel(hit.item.t) + " | link tool=khoi-kien-cong-ich f=" + hit.fi + "&i=" + hit.ii);
        });
      }
      return lines.join("\n");
    });
  }

  function answer(question) {
    var q = canon(question);
    var an = answerAnLe(q);
    if (an) return an;
    var nq = answerNq(q);
    if (nq) return nq;
    var tool = answerTool(q);
    if (tool) return tool;
    return Promise.resolve(null);
  }

  g.KNKS_KNOW = {
    answer: answer,
    context: context,
    loadAnLe: loadAnLe,
    loadNq: loadNq,
    precedentsInYear: precedentsInYear,
    yearOf: yearOf,
    numOf: numOf,
    fold: fold,
    canon: canon,
    enKeywords: enKeywords,
    toolIndex: toolIndex,
    loadDocSymbols: loadDocSymbols,
    docSymbolLine: function () { return symbolLine; },
    unknownDocRefs: unknownDocRefs,
    annotateCitations: annotateCitations
  };
})(window);
