/* Shared support chatbot for every page that loads theme.js.
   Uses the existing Cloudflare AI proxy (and a saved personal key, if any).
   No new secrets. */
(function (g) {
  "use strict";
  if (g.__KNKS_CHAT) return;
  g.__KNKS_CHAT = 1;

  var PROXY = "https://morning-night-5d0eknks-ai-proxy.mrphuc2009.workers.dev/api/chat";
  var AI_LS = "knks.ai.v2";
  var history = [];
  var busy = false;
  var cardsCache = null;

  var COPY = {
    vi: {
      title: "Trợ lý hỗ trợ",
      open: "Mở trợ lý hỗ trợ",
      close: "Đóng",
      note: "Câu trả lời của AI có thể sai. Phải đối chiếu với văn bản pháp luật chính thức trước khi dùng.",
      ph: "Hỏi cách dùng công cụ hoặc kỹ năng kiểm sát…",
      send: "Gửi",
      hello: "Xin chào! Tôi là trợ lý ảo! Tôi có thể giúp gì cho bạn?",
      wait: "Đang soạn câu trả lời…",
      fail: "Không gọi được trợ lý lúc này. Bạn thử lại sau ít phút.",
      empty: "Bạn nhập một câu hỏi ngắn."
    },
    en: {
      title: "Support assistant",
      open: "Open the support assistant",
      close: "Close",
      note: "AI answers can be wrong. Check them against the official legal texts before you rely on them.",
      ph: "Ask how to use a tool, or about procuracy skills…",
      send: "Send",
      hello: "Hello! I'm a virtual assistant! How can I help you?",
      wait: "Drafting a reply…",
      fail: "The assistant could not be reached just now. Please try again in a few minutes.",
      empty: "Type a short question."
    }
  };

  function lang() {
    try {
      if (g.KNKS_I18N && g.KNKS_I18N.lang) return g.KNKS_I18N.lang() === "en" ? "en" : "vi";
      var v = localStorage.getItem("knks_lang");
      return v === "en" ? "en" : "vi";
    } catch (e) { return "vi"; }
  }
  function copy() { return COPY[lang()]; }
  function t(key) {
    if (g.KNKS_I18N && g.KNKS_I18N.t) {
      var v = g.KNKS_I18N.t(key);
      if (v && v !== key) return v;
    }
    return "";
  }

  function scriptSrc() {
    var s = document.querySelector('script[src*="knks-chat.js"]');
    return (s && s.src) || "";
  }
  function ensureCss() {
    if (document.getElementById("knks-chat-css")) return;
    var href = scriptSrc();
    if (!href) return;
    var link = document.createElement("link");
    link.id = "knks-chat-css";
    link.rel = "stylesheet";
    link.href = new URL("../css/knks-chat.css", href).href;
    document.head.appendChild(link);
  }

  function shellCovers() {
    var ws = document.getElementById("os-workspace");
    return !!(ws && ws.classList.contains("visible"));
  }

  function setHidden(root, hide) {
    if (root.hidden !== hide) root.hidden = hide;
  }

  function place(root) {
    var lift = 16;
    var fab = document.querySelector(".fab");
    if (fab) {
      var r = fab.getBoundingClientRect();
      if (r.width > 8 && r.height > 8) lift = Math.max(lift, Math.round(g.innerHeight - r.top) + 12);
    }
    var cam = document.querySelector(".cam");
    if (cam && getComputedStyle(cam).display !== "none" && cam.getBoundingClientRect().height > 80) {
      setHidden(root, true);
      return;
    }
    var bar = document.querySelector(".os-taskbar.visible");
    if (bar && !document.getElementById("os-workspace")) {
      lift = Math.max(lift, Math.round(bar.getBoundingClientRect().height) + 12);
    }
    var foot = document.querySelector(".footer, .site-footer");
    if (foot) {
      var fr = foot.getBoundingClientRect();
      if (fr.height > 8 && fr.top < g.innerHeight && fr.bottom > g.innerHeight - 8) {
        lift = Math.max(lift, Math.round(g.innerHeight - fr.top) + 10);
      }
    }
    setHidden(root, shellCovers());
    var next = lift + "px";
    if (root.style.getPropertyValue("--knks-chat-lift") !== next) {
      root.style.setProperty("--knks-chat-lift", next);
    }
  }

  var placeFrame = 0;
  function schedulePlace(root) {
    if (placeFrame) return;
    placeFrame = g.requestAnimationFrame(function () {
      placeFrame = 0;
      place(root);
    });
  }

  function fromChat(node) {
    var el = node && (node.nodeType === 1 ? node : node.parentElement);
    return !!(el && el.closest && el.closest("#knks-chat-root"));
  }

  function savedKey() {
    try {
      var c = JSON.parse(localStorage.getItem(AI_LS) || "{}");
      if (c && c.key && String(c.key).trim()) return { provider: c.provider || "groq", key: String(c.key).trim(), model: c.model || "" };
    } catch (e) {}
    return null;
  }

  function parseCards(html) {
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
      var enTitle = t("tool." + id + ".title") || title;
      var enDesc = t("tool." + id + ".desc") || desc;
      out.push({ id: id, title: title, desc: desc, url: url, enTitle: enTitle, enDesc: enDesc });
    }
    return out;
  }

  function loadCards() {
    if (cardsCache) return Promise.resolve(cardsCache);
    var href = scriptSrc();
    var indexUrl = href ? new URL("../../index.html", href).href : "index.html";
    return fetch(indexUrl).then(function (r) { return r.text(); }).then(function (html) {
      cardsCache = parseCards(html);
      return cardsCache;
    }).catch(function () { cardsCache = []; return cardsCache; });
  }

  function shortTitle(card) {
    var en = lang() === "en";
    var full = en ? ((card && (card.enTitle || card.title)) || "") : ((card && card.title) || "");
    var cut = String(full).split("—")[0].split(" - ")[0].trim();
    return cut || (card && card.id) || "";
  }

  function systemHead() {
    var en = lang() === "en";
    var lines = en
      ? [
        "You are the support assistant of the web app \"Kỹ năng Kiểm sát\" (procuratorial Skills), a toolkit for staff of the People's Procuracy in Viet Nam.",
        "Answer questions about how to use the app's tools and about procuracy professional skills.",
        "Reply in English. Be concise. Use short paragraphs or a short list.",
        "Do not invent article numbers, dates, document numbers, signers, or URLs. If you are not sure, say so and tell the user to check the official text.",
        "Cite a document number only when you are sure of it. Do not expand a short name into a full symbol.",
        "Home-card titles are for navigation. A number written only there is not a source for a citation.",
        "Do not ask for or repeat personal data such as names, identity numbers, addresses, or account numbers.",
        "The home cards actually in the app are:"
      ]
      : [
        "Bạn là trợ lý hỗ trợ của ứng dụng web «Kỹ năng Kiểm sát», bộ công cụ cho cán bộ Viện kiểm sát nhân dân.",
        "Trả lời câu hỏi về cách dùng các công cụ trong ứng dụng và về kỹ năng nghiệp vụ kiểm sát.",
        "Trả lời bằng tiếng Việt, ngắn gọn, đoạn văn hoặc danh sách ngắn.",
        "Không bịa số điều, ngày tháng, số hiệu văn bản, người ký hoặc đường dẫn. Nếu không chắc, nói rõ và nhắc đối chiếu văn bản chính thức.",
        "Chỉ nêu số hiệu văn bản khi chắc chắn. Không ghép một tên gọi ngắn thành số hiệu đầy đủ.",
        "Tên thẻ trên trang chủ chỉ để dẫn đường. Số hiệu chỉ xuất hiện ở đó thì không dùng làm căn cứ trích dẫn.",
        "Không hỏi hoặc nhắc lại dữ liệu cá nhân như họ tên, số định danh, địa chỉ, số tài khoản.",
        "Các thẻ trên trang chủ của ứng dụng là:"
      ];
    return lines.join("\n");
  }

  function cardLines(cards) {
    var lines = (cards || []).map(function (c) { return "- " + shortTitle(c); }).filter(function (s) { return s !== "- "; });
    if (!lines.length) lines = [lang() === "en" ? "- (card list unavailable offline)" : "- (chưa tải được danh sách thẻ)"];
    return lines;
  }

  function clean(s) {
    return String(s || "")
      .replace(/<think>[\s\S]*?<\/think>\s*/g, "")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/^\s*\*\s+/gm, "• ")
      .trim();
  }

  /* Groq rejects prompts over 7000 tokens. 12 KB is about 3,000 tokens.
     Never shorten the latest user message. Trim older history, then snippets, then card titles. */
  var PROMPT_CAP = 12 * 1024;

  function bodyBytes(body) {
    var json = JSON.stringify(body);
    if (g.TextEncoder) return new TextEncoder().encode(json).length;
    return unescape(encodeURIComponent(json)).length;
  }

  function proxyBody(system, messages) {
    return { system: system, messages: messages, max_tokens: 700, temperature: 0.3 };
  }

  function ctxIntro() {
    return lang() === "en"
      ? "\n\nThe app snippets below are optional reference. Use them, and cite their links, only when they directly answer the question. Otherwise answer from general Vietnamese legal knowledge and procuratorial practice. Never say that the context does not contain the answer. Cite a document number only when you are sure of it.\nCONTEXT:\n"
      : "\n\nCác đoạn trích dưới đây chỉ để tham khảo. Chỉ dùng chúng và dẫn liên kết khi chúng trả lời đúng câu hỏi. Nếu không, hãy trả lời theo kiến thức pháp luật Việt Nam và nghiệp vụ kiểm sát. Không nói rằng ngữ cảnh không có thông tin. Chỉ nêu số hiệu văn bản khi chắc chắn.\nNGỮ CẢNH:\n";
  }

  function longestFit(full, build) {
    if (!full) return "";
    if (bodyBytes(build(full)) <= PROMPT_CAP) return full;
    var lo = 0;
    var hi = full.length;
    var best = 0;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1;
      if (bodyBytes(build(full.slice(0, mid))) <= PROMPT_CAP) { best = mid; lo = mid + 1; }
      else hi = mid - 1;
    }
    return full.slice(0, best).replace(/\n[^\n]*$/, "");
  }

  function fitPrompt(cards, ctx, messages) {
    var head = systemHead();
    var intro = ctxIntro();
    var titles = cardLines(cards);
    var list = (messages || []).map(function (m) {
      return { role: m.role, content: String(m.content || "") };
    });
    if (!list.length) list = [{ role: "user", content: "" }];
    var last = list[list.length - 1];
    var older = list.slice(0, -1);
    var context = String(ctx || "");
    function assemble(olderMsgs, contextText, titleLines) {
      var sys = head;
      if (titleLines && titleLines.length) sys += "\n" + titleLines.join("\n");
      if (contextText) sys += intro + contextText;
      return proxyBody(sys, olderMsgs.concat([last]));
    }
    var packed = assemble(older, context, titles);
    while (older.length && bodyBytes(packed) > PROMPT_CAP) {
      older = older.slice(1);
      packed = assemble(older, context, titles);
    }
    if (context && bodyBytes(packed) > PROMPT_CAP) {
      context = longestFit(context, function (cut) { return assemble(older, cut, titles); });
      packed = assemble(older, context, titles);
    }
    while (titles.length && bodyBytes(packed) > PROMPT_CAP) {
      titles = titles.slice(0, -1);
      packed = assemble(older, context, titles);
    }
    return packed;
  }

  function isSizeError(err) {
    var s = String((err && (err.message || err.code)) || "");
    return /413|too large|request too large|payload too large|limit 7000/i.test(s);
  }

  function callProxy(body) {
    var key = savedKey();
    var headers = { "Content-Type": "application/json" };
    var payload = {
      system: body.system,
      messages: body.messages,
      max_tokens: body.max_tokens,
      temperature: body.temperature
    };
    if (key) {
      headers["X-User-Provider"] = key.provider || "groq";
      headers["X-User-Api-Key"] = key.key;
      if (key.model) payload.model = key.model;
    }
    return fetch(PROXY, { method: "POST", headers: headers, body: JSON.stringify(payload) }).then(function (r) {
      return r.text().then(function (raw) {
        var d = {};
        try { d = JSON.parse(raw); } catch (e) {}
        if (!r.ok) {
          var err = new Error(d.error || raw || ("HTTP " + r.status));
          err.code = r.status;
          throw err;
        }
        if (!d.content) throw new Error("empty");
        return clean(d.content);
      });
    });
  }

  function sendFitted(cards, ctx, messages) {
    var packed = fitPrompt(cards, ctx, messages);
    var usedCtx = packed.system.indexOf("\nCONTEXT:\n") >= 0 || packed.system.indexOf("\nNGỮ CẢNH:\n") >= 0;
    return callProxy(packed).catch(function (err) {
      if (!usedCtx || !isSizeError(err)) throw err;
      return callProxy(fitPrompt(cards, "", messages));
    });
  }

  function buildBody(question) {
    var q = String(question || "");
    var ctxP = (g.KNKS_KNOW && g.KNKS_KNOW.context) ? g.KNKS_KNOW.context(q) : Promise.resolve("");
    return Promise.all([loadCards(), ctxP]).then(function (pair) {
      var packed = fitPrompt(pair[0], pair[1] || "", [{ role: "user", content: q }]);
      return { body: packed, bytes: bodyBytes(packed), cap: PROMPT_CAP };
    });
  }

  function mount() {
    if (document.getElementById("knks-chat-root")) return;
    ensureCss();
    var c0 = copy();
    var root = document.createElement("div");
    root.id = "knks-chat-root";
    root.setAttribute("data-no-i18n", "1");
    root.innerHTML =
      '<button type="button" id="knks-chat-btn" aria-expanded="false" aria-label="' + c0.open + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 6.5A3.5 3.5 0 0 1 8.5 3h7A3.5 3.5 0 0 1 19 6.5v6A3.5 3.5 0 0 1 15.5 16H12l-4 3.2V16H8.5A3.5 3.5 0 0 1 5 12.5v-6z"/><path d="M8.5 9h7M8.5 12h4" stroke-linecap="round"/></svg>' +
      "</button>" +
      '<section id="knks-chat-panel" role="dialog" aria-labelledby="knks-chat-title">' +
      '<div id="knks-chat-head"><span id="knks-chat-title"></span><button type="button" id="knks-chat-x"></button></div>' +
      '<div id="knks-chat-log"></div>' +
      '<p id="knks-chat-note"></p>' +
      '<form id="knks-chat-form"><input id="knks-chat-input" type="text" autocomplete="off"><button type="submit" id="knks-chat-send"></button></form>' +
      "</section>";
    document.body.appendChild(root);

    var btn = document.getElementById("knks-chat-btn");
    var log = document.getElementById("knks-chat-log");
    var input = document.getElementById("knks-chat-input");

    function addMsg(role, text) {
      var d = document.createElement("div");
      d.className = "knks-chat-msg " + role;
      d.textContent = text;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    }
    function fillAnswer(node, result) {
      node.textContent = "";
      var body = document.createElement("div");
      body.textContent = result.text || "";
      node.appendChild(body);
      (result.links || []).forEach(function (lk) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "knks-chat-link";
        b.textContent = lk.label;
        b.setAttribute("data-knks-tool", lk.tool);
        b.setAttribute("data-knks-q", lk.query || "");
        node.appendChild(b);
      });
      log.scrollTop = log.scrollHeight;
    }
    function goLink(tool, query) {
      try {
        if (g.parent && g.parent !== g && typeof g.parent.openTool === "function") {
          g.parent.openTool(tool, query || "");
          return;
        }
      } catch (e) {}
      if (typeof g.openTool === "function") {
        g.openTool(tool, query || "");
        return;
      }
      var base = scriptSrc() ? new URL("../../index.html", scriptSrc()).href : "index.html";
      location.href = base + "?vao=1&tool=" + encodeURIComponent(tool) + "&extra=" + encodeURIComponent(query || "");
    }

    function paint() {
      var c = copy();
      document.getElementById("knks-chat-title").textContent = c.title;
      btn.setAttribute("aria-label", c.open);
      var x = document.getElementById("knks-chat-x");
      x.textContent = "×";
      x.setAttribute("aria-label", c.close);
      document.getElementById("knks-chat-note").textContent = c.note;
      input.setAttribute("placeholder", c.ph);
      input.setAttribute("aria-label", c.ph);
      document.getElementById("knks-chat-send").textContent = c.send;
      if (!log.childNodes.length) addMsg("bot", c.hello);
    }

    function open(on) {
      root.classList.toggle("open", on);
      btn.setAttribute("aria-expanded", on ? "true" : "false");
      if (on) setTimeout(function () { input.focus(); }, 30);
    }

    function ask(text) {
      var q = String(text || "").trim();
      if (!q || busy) return;
      var c = copy();
      addMsg("me", q);
      input.value = "";
      history.push({ role: "user", content: q });
      if (history.length > 8) history = history.slice(-8);
      var wait = addMsg("bot", c.wait);
      busy = true;
      var know = g.KNKS_KNOW;
      var local = know && know.answer ? know.answer(q) : Promise.resolve(null);
      local.then(function (hit) {
        if (hit && hit.text) {
          fillAnswer(wait, hit);
          history.push({ role: "assistant", content: hit.text });
          return;
        }
        var ctxP = know && know.context ? know.context(q) : Promise.resolve("");
        var symP = know && know.loadDocSymbols ? know.loadDocSymbols() : Promise.resolve([]);
        return Promise.all([loadCards(), ctxP, symP]).then(function (pair) {
          var cards = pair[0], ctx = pair[1] || "";
          return sendFitted(cards, ctx, history.slice()).then(function (answer) {
            if (know && know.annotateCitations) return know.annotateCitations(answer, ctx, lang());
            return answer;
          });
        }).then(function (answer) {
          wait.textContent = answer;
          history.push({ role: "assistant", content: wait.textContent });
        });
      }).catch(function () {
        wait.textContent = copy().fail;
        history.pop();
      }).then(function () { busy = false; });
    }

    btn.addEventListener("click", function () { open(!root.classList.contains("open")); });
    document.getElementById("knks-chat-x").addEventListener("click", function () { open(false); });
    document.getElementById("knks-chat-form").addEventListener("submit", function (e) {
      e.preventDefault();
      if (!input.value.trim()) { addMsg("bot", copy().empty); return; }
      ask(input.value);
    });
    log.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest(".knks-chat-link") : null;
      if (!b) return;
      goLink(b.getAttribute("data-knks-tool"), b.getAttribute("data-knks-q"));
    });
    g.addEventListener("knks-lang", function () {
      log.innerHTML = "";
      history = [];
      paint();
    });
    g.addEventListener("resize", function () { schedulePlace(root); });
    paint();
    schedulePlace(root);
    try {
      new MutationObserver(function (records) {
        for (var i = 0; i < records.length; i++) {
          if (!fromChat(records[i].target)) { schedulePlace(root); return; }
        }
      }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class", "style", "hidden"] });
    } catch (e) {}
  }

  function ensureKnowledge() {
    if (g.KNKS_KNOW) return Promise.resolve();
    var src = scriptSrc();
    if (!src) return Promise.resolve();
    return new Promise(function (ok) {
      var s = document.createElement("script");
      s.src = new URL("knks-knowledge.js", src).href;
      s.onload = function () { ok(); };
      s.onerror = function () { ok(); };
      document.head.appendChild(s);
    });
  }
  function start() {
    if (!document.body) return;
    ensureKnowledge().then(mount);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  g.KNKS_CHAT_API = { buildBody: buildBody, CAP: PROMPT_CAP, bodyBytes: bodyBytes };
})(window);
