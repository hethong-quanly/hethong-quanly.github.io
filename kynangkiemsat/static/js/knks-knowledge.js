/* Answers drawn from the app's own data: tools, Nghị quyết 205, precedents.
   Counts and lists are computed when the question is asked, not hardcoded. */
(function (g) {
  "use strict";
  var anLeCache = null;
  var anLeWait = null;
  var nqWait = null;
  var toolsWait = null;

  function fold(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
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

  var TOOL_KEYS = [
    ["tinh-lai-suat", ["lai suat", "interest rate", "interest calculator"]],
    ["tinh-an-phi", ["an phi", "le phi", "court fee", "enforcement fee"]],
    ["tinh-tuoi-thoi-han", ["thoi han", "tam giam", "tam giu", "tinh tuoi", "time limit", "detention", "age calculator"]],
    ["kiem-sat-an-ds", ["an dan su", "kiem sat dan su", "civil case supervision", "civil cases"]],
    ["kiem-sat-an-hs", ["an hinh su", "kiem sat hinh su", "criminal case"]],
    ["kiem-sat-thads", ["thi hanh an dan su", "thads", "civil judgment enforcement"]],
    ["kiem-sat-thahs", ["thi hanh an hinh su", "thahs", "criminal judgment"]],
    ["giai-quyet-kn-tc", ["khieu nai", "to cao", "complaint"]],
    ["co-so-van-ban-pl", ["co so du lieu", "van ban phap luat", "legal database", "an le", "precedent"]],
    ["khoi-kien-cong-ich", ["nghi quyet 205", "resolution 205", "nq 205", "cong ich", "public-interest"]],
    ["nghiep-vu-van-phong", ["van phong", "office skill"]],
    ["an-danh-tool", ["an danh", "che thong tin", "anonym"]],
    ["huong-dan-so-do-tu-duy", ["so do tu duy", "mind map", "mind-map"]],
    ["scan-pdf-word", ["scan", "nhan dang chu"]],
    ["bien-ban-hop", ["bien ban", "giong noi", "speech to text"]],
    ["docx-to-md-tool", ["markdown", "docx"]],
    ["file-renamer-tool", ["doi ten file", "rename"]],
    ["hoi-dap-nghiep-vu", ["hoi dap", "questions and answers"]]
  ];

  function toolHit(q) {
    var best = null;
    for (var i = 0; i < TOOL_KEYS.length; i++) {
      var keys = TOOL_KEYS[i][1];
      for (var j = 0; j < keys.length; j++) {
        if (q.indexOf(keys[j]) >= 0 && (!best || keys[j].length > best.len)) {
          best = { id: TOOL_KEYS[i][0], len: keys[j].length, key: keys[j] };
        }
      }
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

  function answerNq(q) {
    if (!/nghi quyet 205|resolution 205|nq 205|resolution no\.? 205/.test(q)) return null;
    return loadNq().then(function (data) {
      var en = isEn();
      if (!data || !data.tree) {
        return { text: en ? "Resolution 205 is in the public-interest litigation tool." : "Nghị quyết 205 nằm ở mục kỹ năng khởi kiện công ích.", links: [{ tool: "khoi-kien-cong-ich", query: "", label: en ? "Open Resolution 205" : "Mở Nghị quyết 205" }] };
      }
      var scored = [];
      data.tree.forEach(function (folder, fi) {
        folder.items.forEach(function (item, ii) {
          var score = 0;
          (item.k || []).forEach(function (k) {
            var fk = fold(k);
            if (fk === "nghi quyet 205" || fk === "resolution 205" || fk === "nq 205" || fk === "resolution") return;
            if (fk.length >= 4 && q.indexOf(fk) >= 0) score += fk.length;
          });
          fold(item.t[0]).split(/[^a-z0-9]+/).forEach(function (w) {
            if (w.length >= 5 && q.indexOf(w) >= 0) score += 3;
          });
          if (score >= 8) scored.push({ score: score, fi: fi, ii: ii, item: item, folder: folder });
        });
      });
      scored.sort(function (a, b) { return b.score - a.score; });
      var links = [];
      var lines = [];
      if (scored.length && scored[0].score >= 8) {
        scored.slice(0, 3).forEach(function (hit) {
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
      var name = tr("tool." + hit.id + ".title") || (card && (en ? card.title : card.title)) || hit.id;
      var desc = tr("tool." + hit.id + ".desc") || (card && card.desc) || "";
      if (en && desc && /[àáảãạăâèéêìíòóôơùúưỳýđ]/i.test(desc)) desc = "";
      var text = en
        ? "That is in the home card “" + name + "”." + (desc ? " " + desc : "")
        : "Mục này nằm ở thẻ «" + name + "» trên trang chủ." + (desc ? " " + desc : "");
      return { text: text, links: [{ tool: hit.id, query: "", label: en ? "Open " + name : "Mở " + name }] };
    });
  }

  function context(q) {
    return Promise.all([loadTools(), loadNq()]).then(function (pair) {
      var tools = pair[0] || [];
      var nq = pair[1];
      var lines = [];
      tools.forEach(function (c) {
        var blob = fold(c.title + " " + c.desc + " " + c.id);
        var words = q.split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; });
        if (words.some(function (w) { return blob.indexOf(w) >= 0; })) {
          lines.push("TOOL " + c.id + ": " + (tr("tool." + c.id + ".title") || c.title) + " — " + (tr("tool." + c.id + ".desc") || c.desc) + " | link tool=" + c.id);
        }
      });
      if (nq && nq.tree) {
        nq.tree.forEach(function (folder, fi) {
          folder.items.forEach(function (item, ii) {
            var blob = fold(item.t.join(" ") + " " + (item.k || []).join(" "));
            var words = q.split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; });
            if (words.some(function (w) { return blob.indexOf(w) >= 0; })) {
              lines.push("NQ205 " + nqLabel(item.t) + " | link tool=khoi-kien-cong-ich f=" + fi + "&i=" + ii);
            }
          });
        });
      }
      return lines.slice(0, 8).join("\n");
    });
  }

  function answer(question) {
    var q = fold(question);
    var an = answerAnLe(q);
    if (an) return an;
    var nq = answerNq(q);
    if (nq) return nq;
    var tool = answerTool(q);
    if (tool) return tool;
    return Promise.resolve(null);
  }

  g.KNKS_KNOW = { answer: answer, context: context, loadAnLe: loadAnLe, precedentsInYear: precedentsInYear, yearOf: yearOf, numOf: numOf, fold: fold };
})(window);
