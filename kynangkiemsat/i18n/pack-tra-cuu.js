/* English for the offences and disputes index. Official instrument titles stay translatable via the library packs. */
(function (g) {
  var P = {
    phrases: {
      "Tra cứu tội danh và tranh chấp — Kỹ năng Kiểm sát": "Offenses and disputes index — procuratorial Skills",
      "Tra cứu tội danh và tranh chấp": "Offenses and disputes index",
      "Mục lục nghiệp vụ gắn với thư viện văn bản của ứng dụng": "Working index linked to the app document library",
      "Hình sự — tội danh": "Criminal — offences",
      "Lĩnh vực khác — tranh chấp": "Other fields — disputes",
      "Tìm tội danh, số Điều, nhóm tranh chấp": "Search offences, article numbers or dispute groups",
      "Căn cứ điều luật gốc": "Primary legal basis",
      "Văn bản lọc từ kho của ứng dụng": "Instruments filtered from the app library",
      "Văn bản hướng dẫn chuyên sâu": "Specialized guidance",
      "Văn bản nền cốt lõi": "Core instruments",
      "Chưa có văn bản hướng dẫn riêng trong kho; xem thêm ở CSDL.": "No dedicated guidance instrument is in the library yet; see also the legal database.",
      "Lối tắt trong ứng dụng": "Shortcuts in the app",
      "Mở trong thư viện": "Open in the library",
      "Nguồn của bản ghi": "Record source",
      "Đang mở kho văn bản…": "Opening the document library…",
      "Đang nối kho văn bản của ứng dụng.": "Connecting to the app document library.",
      "Không có mục khớp.": "No matching item.",
      "Tất cả": "All"
    }
  };
  if (g.KNKS_I18N && g.KNKS_I18N.addPhrases) g.KNKS_I18N.addPhrases(P.phrases);
  else {
    g.__KNKS_PHRASE_QUEUE = g.__KNKS_PHRASE_QUEUE || [];
    g.__KNKS_PHRASE_QUEUE.push(P);
  }
})(typeof window !== "undefined" ? window : globalThis);
