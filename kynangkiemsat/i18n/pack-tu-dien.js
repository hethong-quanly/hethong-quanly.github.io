/* English for the glossary and abbreviations tool. Entry texts are bilingual in tu-dien-data.js. */
(function (g) {
  var P = {
    phrases: {
      "Từ điển thuật ngữ và viết tắt — Kỹ năng Kiểm sát": "Glossary and abbreviations — Procuratorial Skills",
      "Từ điển thuật ngữ và viết tắt": "Glossary and abbreviations",
      "Từ điển thuật ngữ & viết tắt": "Glossary & abbreviations",
      "Tra cứu nhanh thuật ngữ nghiệp vụ kiểm sát và tố tụng": "Quick lookup of procuracy and procedure terms",
      "Tìm viết tắt hoặc thuật ngữ": "Search an abbreviation or term",
      "Chỉ mục chữ cái": "Letter index",
      "Nhóm lĩnh vực": "Field groups",
      "Không có mục khớp.": "No matching entry.",
      "Sao chép": "Copy",
      "Đã sao chép mục từ điển.": "Glossary entry copied.",
      "Không sao chép được.": "Could not copy.",
      "Tất cả": "All",
      "Viết tắt & chức danh": "Abbreviations & titles",
      "Hình sự": "Criminal",
      "Dân sự – KDTM – LĐ": "Civil, commercial & labour",
      "Hành chính": "Administrative",
      "Thi hành án": "Judgment enforcement",
      "Khiếu nại, tố cáo & Kiểm sát": "Complaints, denunciations & supervision"
    }
  };
  if (g.KNKS_I18N && g.KNKS_I18N.addPhrases) g.KNKS_I18N.addPhrases(P.phrases);
  else {
    g.__KNKS_PHRASE_QUEUE = g.__KNKS_PHRASE_QUEUE || [];
    g.__KNKS_PHRASE_QUEUE.push(P);
  }
})(typeof window !== "undefined" ? window : globalThis);
