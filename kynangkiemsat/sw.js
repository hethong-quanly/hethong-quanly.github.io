/* Kỹ năng Kiểm sát — service worker.
   Cache HTML tools + static assets so the installed app works offline.
   Skip large Windows zips, Tesseract, video. CDN fonts/css cached at runtime. */
const CACHE = "knks-v92";
const SCOPE = self.registration.scope;

const PRECACHE = [
  "./",
  "./index.html",
  "./offline.html",
  "./privacy.html",
  "./hoi-dap.html",
  "./cai-dat.html",
  "./static/js/don-vi.js",
  "./static/qr-cai-dat.png",
  "./manifest.json",
  "./theme.js",
  "./knks-i18n.js",
  "./i18n/pack-core.js",
  "./i18n/pack-vbpl.js",
  "./i18n/pack-vbpl-2026.js",
  "./i18n/pack-vbpl-2026-lib.js",
  "./i18n/pack-vanphong.js",
  "./i18n/pack-kiemsat.js",
  "./i18n/pack-tools.js",
  "./i18n/pack-abbr.js",
  "./i18n/pack-qd195.js",
  "./i18n/pack-muc-moi.js",
  "./i18n/pack-binh-luan.js",
  "./i18n/pack-tra-cuu.js",
  "./i18n/pack-tu-dien.js",
  "./i18n/pack-ca-nhan.js",
  "./i18n/pack-huong-dan.js",
  "./i18n/pack-2026-12.js",
  "./theme-tool.css",
  "./static/css/knks-tim-nhanh.css",
  "./static/js/knks-ca-nhan.js",
  "./static/js/knks-tim-nhanh.js",
  "./static/js/knks-linh-vuc.js",
  "./static/js/knks-cam-nang.js",
  "./static/js/tro-ly-ao.js",
  "./static/js/knks-chat.js",
  "./static/js/knks-knowledge.js",
  "./static/knks-brand.js",
  "./static/css/knks-chat.css",
  "./static/js/soan-qd-phan-cong.js",
  "./apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512-maskable.png",
  "./icons/favicon-32.png",
  "./static/logo_moi.png",
  "./static/tru-so-vksnd.jpg",
  "./Tool/App_tinh_lai_suat/index.html",
  "./Tool/App_tinh_lai_suat/static/logo_moi.png",
  "./Tool/App_DS/index.html",
  "./Tool/GiaiQuyetKnTc/index.html",
  "./Tool/KiemSatThads/index.html",
  "./Tool/KiemSatThahs/index.html",
  "./Tool/KiemSatAnHs/index.html",
  "./Tool/KiemSatAnHs/binh-luan-muc-luc.js",
  "./Tool/KiemSatAnHs/binh-luan.js",
  "./Tool/KiemSatAnHs/bieu-mau/thong-tu-03-2026.pdf",
  "./Tool/KiemSatAnHs/bieu-mau/danh-muc-tt03.doc",
  "./Tool/KiemSatAnDs/index.html",
  "./Tool/KiemSatAnDs/bieu-mau/qd-410.pdf",
  "./Tool/KiemSatAnDs/bieu-mau/qd-195.pdf",
  "./Tool/KiemSatAnDs/bieu-mau/danh-muc-ds.docx",
  "./Tool/KiemSatAnDs/bieu-mau/danh-muc-hc.docx",
  "./Tool/KiemSatAnDs/bieu-mau/danh-muc-pl09.docx",
  "./Tool/KiemSatAnDs/bieu-mau/bo-65-ds.docx",
  "./Tool/KiemSatAnDs/bieu-mau/bo-65-hc.docx",
  "./Tool/KiemSatAnDs/bieu-mau/bieu-pl09.doc",
  "./Tool/NghiepVuVanPhong/index.html",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-hinh-su.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-dan-su.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-hanh-chinh.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-pha-san.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-khieu-nai-to-cao.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-thi-hanh-an-dan-su.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-vi-pham-tu-phap.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/phu-luc-tu-hinh.xls",
  "./Tool/NghiepVuVanPhong/bieu-mau/quyet-dinh-ban-hanh.doc",
  "./Tool/NghiepVuVanPhong/bieu-mau/che-do-bao-cao.doc",
  "./Tool/NghiepVuVanPhong/bieu-mau/huong-dan-bieu-mau.doc",
  "./Tool/NghiepVuVanPhong/bieu-mau/huong-dan-vi-pham.doc",
  "./Tool/NghiepVuVanPhong/bieu-mau/to-trinh.doc",
  "./Tool/NghiepVuVanPhong/bieu-mau/qd-358-ban-hanh.pdf",
  "./Tool/NghiepVuVanPhong/bieu-mau/che-do-bao-cao-358.doc",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-hinh-su-358.xlsx",
  "./Tool/NghiepVuVanPhong/bieu-mau/hd-bieu-hinh-su.docx",
  "./Tool/NghiepVuVanPhong/bieu-mau/bieu-dan-su-358.xlsx",
  "./Tool/NghiepVuVanPhong/bieu-mau/hd-bieu-dan-su.docx",
  "./Tool/NghiepVuVanPhong/bieu-mau/htcttk-156.xlsx",
  "./Tool/NghiepVuVanPhong/bieu-mau/hd-htcttk.docx",
  "./Tool/NghiepVuVanPhong/bieu-mau/so-van-ban-den-to-tung.xlsx",
  "./Tool/TroLyAoKiemSat/index.html",
  "./Tool/CoSoVanBanPhapLuat/index.html",
  "./Tool/CoSoVanBanPhapLuat/vb-2026-bo-sung.js",
  "./Tool/SoanQdPhanCong/index.html",
  "./Tool/AnDanh/index.html",
  "./Tool/FileRenamer/index.html",
  "./Tool/DocxToMd/index.html",
  "./static/css/cong-cu.css",
  "./static/js/cong-cu.js",
  "./static/vendor/jszip.min.js",
  "./static/vendor/pdfjs/pdf.min.js",
  "./static/vendor/pdfjs/pdf.worker.min.js",
  "./AnDanh/index.html",
  "./AnDanh/andanh.js",
  "./AnDanh/andanh-docx.js",
  "./AnDanh/andanh-ui.js",
  "./Tool/FileRenamer/doi-ten.js",
  "./Tool/DocxToMd/docx-md.js",
  "./Tool/PdfToMd/index.html",
  "./Tool/ScanPdfWord/index.html",
  "./Tool/ScanPdfWord/scan-pdf-word.js",
  "./Tool/BienBanHop/index.html",
  "./Tool/BienBanHop/bien-ban.js",
  "./Tool/SoSanhVanBan/index.html",
  "./Tool/SoSanhVanBan/so-sanh.js",
  "./Tool/SoSanhVanBan/so-sanh.css",
  "./Tool/TraCuuLinhVuc/index.html",
  "./Tool/TraCuuLinhVuc/tra-cuu.js",
  "./Tool/TraCuuLinhVuc/tra-cuu.css",
  "./Tool/TraCuuLinhVuc/muc-luc.js",
  "./Tool/TuDienThuatNgu/index.html",
  "./Tool/TuDienThuatNgu/tu-dien.js",
  "./Tool/TuDienThuatNgu/tu-dien.css",
  "./Tool/TuDienThuatNgu/tu-dien-data.js",
  "./Tool/GocCaNhan/index.html",
  "./Tool/GocCaNhan/goc-ca-nhan.js",
  "./Tool/GocCaNhan/goc-ca-nhan.css",
  "./Tool/HuongDanSuDung/index.html",
  "./Tool/HuongDanSuDung/huong-dan.css",
  "./Tool/HuongDanSuDung/huong-dan.js",
  "./Tool/HuongDanSuDung/huong-dan-data.js",
  "./static/vendor/transformers/transformers.min.js",
  "./static/vendor/pdf-lib.min.js",
  "./static/vendor/fontkit.umd.min.js",
  "./static/vendor/fonts/NotoSans-Regular.ttf",
  "./Data/TinhTuoiThoiHan.html",
  "./Data/HuongDan.html",
  "./Data/TaoSoDo.html",
  "./Data/so-do.js",
  "./Data/so-do.css",
  "./Data/Slide.html",
  "./Tool/KhoiKienCongIch/index.html",
  "./Tool/KhoiKienCongIch/nq205-data.js",
  "./Tool/KhoiKienCongIch/nq205-app.js"
];

const CDN = [
  "https://cdn.tailwindcss.com",
  "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap",
  "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@300;400;500;600;700;800;900&display=swap",
  "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&display=swap",
  "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700;800&family=Noto+Sans+SC:wght@400;600;700&display=swap",
  "https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-solid-900.woff2",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-regular-400.woff2",
  "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/webfonts/fa-brands-400.woff2"
];

const CDN_HOSTS = new Set([
  "cdn.tailwindcss.com",
  "fonts.googleapis.com",
  "fonts.gstatic.com",
  "cdn.jsdelivr.net",
  "cdnjs.cloudflare.com"
]);

function abs(path) {
  return new URL(path, SCOPE).href;
}

function skipUrl(url) {
  const p = url.pathname || "";
  if (/\.(zip|exe|mp4|docx|xlsx|md)$/i.test(p)) return true;
  if (/Tesseract-OCR|_internal|Recording\.mp4|Nen\.jpg/i.test(p)) return true;
  return false;
}

async function putAll(cache, urls) {
  await Promise.all(
    urls.map(async (u) => {
      try {
        const req = new Request(u, { mode: u.startsWith("http") && !u.startsWith(SCOPE) ? "cors" : "same-origin", cache: "reload" });
        const res = await fetch(req);
        if (res && res.ok) await cache.put(req, res);
      } catch (e) { /* ignore missing optional assets */ }
    })
  );
}

async function cacheFontFiles(cache) {
  const cssUrls = CDN.filter((u) => u.includes("fonts.googleapis.com"));
  for (const cssUrl of cssUrls) {
    try {
      const res = await fetch(cssUrl, { mode: "cors", cache: "reload" });
      if (!res.ok) continue;
      const text = await res.text();
      await cache.put(cssUrl, new Response(text, { headers: res.headers }));
      const files = [...text.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1].replace(/['"]/g, "").trim());
      await putAll(cache, files.filter((u) => /^https:/.test(u)));
    } catch (e) { /* fonts optional */ }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await putAll(cache, PRECACHE.map(abs));
    await putAll(cache, CDN.filter((u) => !u.includes("fonts.googleapis.com")));
    await cacheFontFiles(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

async function fromCache(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const url = new URL(request.url);
  if (url.origin === new URL(SCOPE).origin) {
    const bare = await caches.match(abs("./index.html"));
    if (bare && (url.pathname === new URL(SCOPE).pathname || url.pathname === new URL("./index.html", SCOPE).pathname)) {
      return bare;
    }
  }
  return null;
}

async function networkFirst(request) {
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok && !skipUrl(new URL(request.url))) {
      const cache = await caches.open(CACHE);
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (e) {
    const cached = await fromCache(request);
    if (cached) return cached;
    if (request.mode === "navigate") {
      const offline = await caches.match(abs("./offline.html"));
      if (offline) return offline;
    }
    throw e;
  }
}

async function cacheFirst(request) {
  const cached = await fromCache(request);
  if (cached) {
    fetch(request).then((fresh) => {
      if (fresh && fresh.ok && !skipUrl(new URL(request.url))) {
        caches.open(CACHE).then((c) => c.put(request, fresh));
      }
    }).catch(() => {});
    return cached;
  }
  return networkFirst(request);
}

function shareTargetPath(url) {
  return /\/Tool\/ScanPdfWord\/index\.html$/i.test(url.pathname);
}

function shareDb() {
  return new Promise(function (resolve, reject) {
    const req = indexedDB.open("knks-scan-share", 1);
    req.onupgradeneeded = function () {
      if (!req.result.objectStoreNames.contains("files")) req.result.createObjectStore("files");
    };
    req.onsuccess = function () { resolve(req.result); };
    req.onerror = function () { reject(req.error); };
  });
}

async function receiveShare(req) {
  const payload = [];
  try {
    const form = await req.formData();
    const files = form.getAll("files");
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (!f || typeof f.arrayBuffer !== "function" || !f.size) continue;
      payload.push({ name: f.name || "share", type: f.type || "application/octet-stream", buf: await f.arrayBuffer() });
    }
    const db = await shareDb();
    await new Promise(function (resolve, reject) {
      const tx = db.transaction("files", "readwrite");
      tx.objectStore("files").put(payload, "inbox");
      tx.oncomplete = function () { db.close(); resolve(); };
      tx.onerror = function () { db.close(); reject(tx.error); };
    });
  } catch (e) { /* still open the tool */ }
  return Response.redirect(abs("./Tool/ScanPdfWord/index.html?shared=1"), 303);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method === "POST" && url.origin === new URL(SCOPE).origin && shareTargetPath(url)) {
    event.respondWith(receiveShare(req));
    return;
  }
  if (req.method !== "GET") return;
  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  const sameOrigin = url.origin === new URL(SCOPE).origin;
  // Biểu mẫu .docx/.xlsx đã precache: phục vụ từ cache khi có (dùng được offline), không thì tải mạng (không cache thêm).
  if (sameOrigin && /\.(docx|xlsx)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((c) => c || fetch(req))
    );
    return;
  }
  if (skipUrl(url)) return;

  const isCdn = CDN_HOSTS.has(url.hostname);
  if (!sameOrigin && !isCdn) return;

  if (req.mode === "navigate") {
    event.respondWith(networkFirst(req));
    return;
  }
  if (sameOrigin && /\.html?$/i.test(url.pathname)) {
    event.respondWith(networkFirst(req));
    return;
  }
  event.respondWith(cacheFirst(req));
});
