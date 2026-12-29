/* Kỹ năng Kiểm sát — đa ngôn ngữ Việt / Anh.
   Lưu lựa chọn trong localStorage "knks_lang" ('vi' | 'en').
   Khi knks_lang === 'en', toàn bộ nội dung hiển thị (giao diện, bảng, kết quả JS,
   mẫu quyết định, căn cứ pháp lý) được dịch sang tiếng Anh. Chuyển lại VI khôi phục nguyên văn. */
(function (global) {
  "use strict";
  var KEY = "knks_lang";
  var listeners = [];

  function stored() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === "en" || v === "vi") return v;
    } catch (e) {}
    return "vi";
  }

  function lang() { return stored(); }
  function isEn() { return stored() === "en"; }

  function norm(s) {
    return String(s == null ? "" : s).replace(/\s+/g, " ").trim().normalize("NFC");
  }

  var VI = {};
  var EN = {};
  function add(key, vi, en) { VI[key] = vi; EN[key] = en; }

  /* ---------- Từ điển theo khóa (giao diện tĩnh + JS) ---------- */
  add("app.name", "Kỹ năng Kiểm sát", "procuratorial Skills");
  add("app.title", "Kỹ năng Kiểm sát - VKSND TPCT", "procuratorial Skills — People's Procuracy of Can Tho City");
  add("landing.h1", "KỸ NĂNG NGHIỆP VỤ", "PROFESSIONAL SKILLS");
  add("landing.h1.html", "KỸ NĂNG <span class=\"bg-gradient-to-r from-proc-blue to-proc-neon bg-clip-text text-transparent\">NGHIỆP VỤ</span>", "PROFESSIONAL <span class=\"bg-gradient-to-r from-proc-blue to-proc-neon bg-clip-text text-transparent\">SKILLS</span>");
  add("landing.tagline", "♥ PHỤC VỤ CÔNG TÁC KIỂM SÁT ♥", "♥ SERVING PROCURACY WORK ♥");
  add("landing.logoAlt", "Logo Kỹ năng Kiểm sát", "Kỹ năng Kiểm sát logo");
  add("landing.photoAlt", "Trụ sở Viện kiểm sát nhân dân thành phố Cần Thơ", "Headquarters of the People's Procuracy of Can Tho City");
  add("home.h1", "KỸ NĂNG - ỨNG DỤNG - NGHIỆP VỤ KIỂM SÁT", "SKILLS - APPLICATION - PROCURACY WORK");
  add("theme.group", "Chọn giao diện", "Choose theme");
  add("theme.light", "Sáng", "Light");
  add("theme.dark", "Tối", "Dark");
  add("theme.lightTitle", "Giao diện sáng", "Light theme");
  add("theme.darkTitle", "Giao diện tối", "Dark theme");
  add("lang.group", "Ngôn ngữ / Language", "Language");
  add("unit.btn", "Đơn vị công tác", "Work unit");
  add("unit.btnTitle", "Chọn đơn vị công tác", "Choose your work unit");
  add("install.btn", "Cài đặt", "Install");
  add("pwa.bannerAria", "Cài ứng dụng", "Install the app");
  add("pwa.bannerTitle", "Cài đặt app điện thoại", "Install the mobile app");
  add("pwa.bannerDesc", "Sử dụng tiện lợi, nhanh chóng, chính xác.", "Convenient, fast and accurate to use.");
  add("pwa.close", "Đóng", "Close");
  add("footer.author", "Thiên Phúc © 2026", "Thiên Phúc © 2026");
  add("footer.links", "Tải ứng dụng · Quyền riêng tư", "Download app · Privacy");
  add("footer.app", "Tải ứng dụng", "Download app");
  add("footer.privacy", "Quyền riêng tư", "Privacy");
  add("taskbar.menu", "⬥ Danh mục chính", "⬥ Main menu");
  add("taskbar.home", "Kỹ năng", "Skills");
  add("taskbar.main", "Menu chính", "Main menu");
  add("net.online", "Trực tuyến", "Online");
  add("net.offline", "Ngoại tuyến", "Offline");
  add("kind.online", "CẦN MẠNG", "NEEDS NETWORK");
  add("kind.desktop", "MÁY TÍNH · WINDOWS", "DESKTOP · WINDOWS");
  add("pwa.update", "Có bản mới", "Update available");
  add("pwa.reload", "Tải lại", "Reload");
  add("pwa.sheetTitle", "Cài ra màn hình chính", "Add to Home Screen");
  add("pwa.sheetLead", "Không cần cửa hàng ứng dụng. Lần đầu mở khi có mạng để tải sẵn công cụ HTML.", "No app store needed. Open once while online so the HTML tools can be cached.");
  add("pwa.sheet1", "Mở trang này bằng Safari (iPhone / iPad) hoặc Chrome (Android).", "Open this page in Safari (iPhone / iPad) or Chrome (Android).");
  add("pwa.sheet1.html", "Mở trang này bằng <strong>Safari</strong> (iPhone / iPad) hoặc <strong>Chrome</strong> (Android).", "Open this page in <strong>Safari</strong> (iPhone / iPad) or <strong>Chrome</strong> (Android).");
  add("pwa.sheet2", "iPhone: bấm nút Chia sẻ (hình vuông có mũi tên lên) rồi chọn Thêm vào Màn hình chính.", "iPhone: tap the Share button (square with an up arrow), then Add to Home Screen.");
  add("pwa.sheet2.html", "iPhone: bấm nút Chia sẻ (hình vuông có mũi tên lên) rồi chọn <strong>Thêm vào Màn hình chính</strong>.", "iPhone: tap the Share button (square with an up arrow), then <strong>Add to Home Screen</strong>.");
  add("pwa.sheet3.html", "Android: <a href=\"cai-dat.html\"><strong>tải ứng dụng Android (APK)</strong></a>, hoặc bấm <strong>Cài app</strong> trên banner / menu Chrome → Cài đặt ứng dụng.", "Android: <a href=\"cai-dat.html\"><strong>download the Android app (APK)</strong></a>, or tap <strong>Install</strong> on the banner / Chrome menu → Install app.");
  add("pwa.sheet4.html", "Mở icon <strong>KN Kiểm sát</strong> trên màn hình.", "Open the <strong>procuratorial Skills</strong> app icon on your Home Screen.");
  add("pwa.gotIt", "Đã hiểu", "Got it");
  add("toast.needNet", "Mục này cần kết nối mạng.", "This item requires a network connection.");
  add("tool.unsaved", "Công cụ này còn dữ liệu chưa lưu (trang scan chưa xuất, hoặc bản ghi chưa lưu). Đóng sẽ bỏ phần chưa lưu. Vẫn đóng?", "This tool still has unsaved data (scan pages not exported, or a recording not saved). Closing drops what is not saved. Close anyway?");
  add("confirm.ext", "Lưu ý: «{name}» là dịch vụ bên ngoài. Mọi nội dung bạn nhập sẽ được gửi lên máy chủ của bên thứ ba (có thể ở nước ngoài).\n\nChỉ nhập văn bản đã ẩn danh (che họ tên, CCCD, địa chỉ…), không nhập tài liệu mật. Kết quả chỉ để tham khảo.\n\nXem Chính sách dữ liệu: privacy.html\n\nTiếp tục mở?", "Note: “{name}” is an external service. Anything you enter will be sent to a third-party server (possibly abroad).\n\nOnly enter anonymized text (names, ID numbers, addresses masked). Do not enter classified documents. Results are for reference only.\n\nSee the Privacy policy: privacy.html\n\nContinue?");
  add("badge.skill", "KỸ NĂNG", "SKILL");
  add("badge.method", "CÔNG CỤ", "TOOL");
  add("badge.guide", "HƯỚNG DẪN", "GUIDE");
  add("badge.ai", "TRỢ LÝ ẢO", "AI ASSISTANT");
  add("day.0", "CN", "Sun"); add("day.1", "T2", "Mon"); add("day.2", "T3", "Tue");
  add("day.3", "T4", "Wed"); add("day.4", "T5", "Thu"); add("day.5", "T6", "Fri"); add("day.6", "T7", "Sat");
  add("law.note", "Nguyên văn điều luật, tên văn bản pháp luật và mẫu quyết định được giữ tiếng Việt. Giao diện có chú thích tiếng Anh ngắn.", "The official wording of legal provisions, instrument titles and decision templates is kept in Vietnamese. Short English labels are provided on the interface.");

  /* Thẻ công cụ trang chủ */
  add("tool.kiem-sat-ban-an-chung.title", "Trợ lý ảo Kiểm sát văn bản tư pháp", "Virtual Assistant for Supervising Judicial Documents");
  add("tool.kiem-sat-ban-an-chung.desc", "Kiểm sát bản án hình sự, dân sự; quyết định thi hành án dân sự, hình sự; quyết định giải quyết khiếu nại, tố cáo.", "Supervise criminal and civil judgments; decisions on the enforcement of civil judgments and the execution of criminal judgments; and decisions settling complaints and denunciations.");
  add("tool.kiem-sat-ban-an-nang-cao.title", "Kiểm sát Bản án hình sự, dân sự", "Supervision of criminal and civil judgments");
  add("tool.kiem-sat-ban-an-nang-cao.desc", "Bản nâng cấp tối ưu đặc biệt.", "An enhanced, specialized version.");
  add("tool.soan-qd-phan-cong.title", "Tự động soạn thảo Quyết định phân công KSV", "Auto-draft the Decision assigning a procurator");
  add("tool.soan-qd-phan-cong.desc", "Tự động đọc và trích xuất thông tin từ Thông báo thụ lý, QĐ thi hành án hình sự/ dân sự và soạn thảo QĐ phân công KSV, trích thông tin để nhập sổ quản lý của khâu công tác.", "Automatically read and extract information from a Notice of acceptance or a decision on the execution of a criminal judgment / enforcement of a civil judgment, draft the Decision assigning a procurator, and pull fields for the section register.");
  add("tool.giai-quyet-kn-tc.title", "Kiểm sát việc giải quyết - giải quyết khiếu nại, tố cáo", "Supervision of settling complaints and denunciations");
  add("tool.giai-quyet-kn-tc.desc", "Tự động tính thời hạn thụ lý, xác minh, giải quyết đơn khiếu nại, tố cáo; kiểm sát hạn CQĐT/Tòa án; bảng tra cứu và quy trình kỹ năng theo BLTTHS, Luật Khiếu nại, Luật Tố cáo và QĐ 50/QĐ-VKSTC 2026. Có thêm Trợ lý ảo kiểm sát văn bản.", "Automatically calculate time limits for accepting, verifying and settling complaints and denunciations; supervise Investigating Agency/Court deadlines; lookup tables and procedural steps under the Criminal Procedure Code, the Law on Complaints, the Law on Denunciations and Decision 50/QD-VKSTC 2026. Also includes the Document Supervision Virtual Assistant.");
  add("tool.kiem-sat-thads.title", "Kiểm sát thi hành án dân sự, hành chính", "Supervision of civil and administrative judgment enforcement");
  add("tool.kiem-sat-thads.desc", "Tính hạn ra QĐ THA, xác minh, thẩm định giá, bán đấu giá, thu chi tiền; tính phí THA theo Thông tư 72/2026/TT-BTC; tính % hạ giá sau đấu giá không thành; phương pháp kiểm sát kê biên, giao tài sản theo Luật 106/2025, NĐ 151–152/2026. Có thêm Trợ lý ảo kiểm sát văn bản.", "Calculate deadlines for enforcement decisions, verification, valuation, auction and receipts/disbursements; enforcement fees under Circular 72/2026/TT-BTC; price-reduction percentages after a failed auction; methods for supervising attachment and delivery of assets under Law 106/2025 and Decrees 151–152/2026. Also includes the Document Supervision Virtual Assistant.");
  add("tool.kiem-sat-thahs.title", "Kiểm sát thi hành án hình sự", "Supervision of criminal judgment execution");
  add("tool.kiem-sat-thahs.desc", "Hồ sơ tạm giữ, tạm giam, phạm nhân; chế độ ăn, mặc, lễ Tết, căn tin, bếp ăn, lưu ký tiền; tính hạn QĐ THA, giảm án, tha tù theo Luật 127/2025, Luật 128/2025, NĐ 170–213/2026. Biểu mẫu nghiệp vụ theo Quyết định số 259/QĐ-VKSTC ngày 20/7/2023. Có thêm Trợ lý ảo kiểm sát văn bản.", "Records on custody, temporary detention and prisoners; food, clothing, Tet/holiday regimes, canteen, kitchen and cash deposits; deadlines for execution decisions, sentence reduction and early release under Laws 127/2025 and 128/2025 and Decrees 170–213/2026. Professional forms under Decision No. 259/QD-VKSTC of 20/7/2023. Also includes the Document Supervision Virtual Assistant.");
  add("tool.kiem-sat-an-hs.title", "Kiểm sát án hình sự", "Supervision of criminal cases");
  add("tool.kiem-sat-an-hs.desc", "Toàn bộ quá trình THQCT, kiểm sát nguồn tin, phê chuẩn lệnh/QĐ CQĐT, điều tra, truy tố, xét xử theo Quy chế 06, Quy chế 09, BLTTHS, Luật Tổ chức VKSND và quy trình duyệt báo cáo đề xuất của VKSND hai cấp TP Cần Thơ. Biểu mẫu tố tụng theo Thông tư số 03/2026/TT-VKSTC ngày 09/02/2026. Có thêm Trợ lý ảo kiểm sát văn bản.", "The full exercise of the right to prosecute: supervising the handling of sources of crime reports, approving Investigating Agency warrants/decisions, investigation, prosecution and trial under Regulations 06 and 09, the Criminal Procedure Code, the Law on Organization of People's Procuracies, and the two-level approval process of the People's Procuracy of Can Tho City. Procedural forms under Circular No. 03/2026/TT-VKSTC of 09/02/2026. Also includes the Document Supervision Virtual Assistant.");
  add("tool.kiem-sat-an-ds.title", "Kỹ năng kiểm sát án dân sự, án KDTM, Hành chính, Lao động và các việc khác", "Skills for supervising civil, commercial, administrative and labour cases and other matters");
  add("tool.kiem-sat-an-ds.desc", "Phương pháp kiểm sát, tính hạn tố tụng dân sự và bảng tra cứu theo Bộ luật Tố tụng dân sự (sửa bởi Luật 85/2025). Biểu mẫu theo Quyết định số 195/QĐ-VKSTC ngày 30/6/2026 (thay thế Quyết định số 410/QĐ-VKSTC ngày 25/11/2021): tải được 70 mẫu dân sự 01/DS–70/DS; mẫu hành chính, hòa giải, đối thoại chưa có tệp. Quy chế Quyết định 436 ngày 28/11/2025 chưa có toàn văn. Có thêm Trợ lý ảo kiểm sát văn bản.", "Supervision methods, civil-procedure time limits and lookup tables under the Civil Procedure Code (as amended by Law 85/2025). Forms under Decision No. 195/QD-VKSTC of 30/6/2026 (replacing Decision No. 410/QD-VKSTC of 25/11/2021): the 70 civil forms 01/DS–70/DS can be downloaded; administrative, mediation and dialogue forms have no files yet. The full text of Regulation Decision 436 of 28/11/2025 is not yet available. Also includes the Document Supervision Virtual Assistant.");
  add("tool.nghiep-vu-van-phong.title", "Nghiệp vụ văn phòng", "Office work");
  add("tool.nghiep-vu-van-phong.desc", "Văn thư, lưu trữ, tài sản công, lịch trực bảo vệ, thống kê (156 chỉ tiêu, biểu mẫu HS/DS), CNTT, tham mưu báo cáo, thi đua khen thưởng, xây dựng cơ bản. Mục chỉ tiêu gồm điểm KPI theo Quyết định 287/QĐ-VKSTC năm 2026 (Bảng danh mục nhiệm vụ KPI dùng chung) (bản nâng cấp đánh giá nhiệm vụ) và biểu mẫu thống kê theo Quyết định số 358/QĐ-VKSTC ngày 23/9/2025. Tính hạn theo NĐ 30/2020, Luật Lưu trữ 2024, QĐ 358/QĐ-VKSTC ngày 23/9/2025, QĐ 274/2025, TT 05/2026.", "Records management, archives, public assets, security duty roster, statistics (156 indicators, criminal/civil forms), IT, advisory reporting, emulation and rewards, and capital construction. The indicators tab includes KPI scores under Decision 287/QD-VKSTC 2026 (common KPI task catalogue) and statistical forms under Decision No. 358/QD-VKSTC of 23/9/2025. Time limits follow Decree 30/2020, the 2024 Archives Law, Decision 358/QD-VKSTC of 23/9/2025, Decision 274/2025 and Circular 05/2026.");
  add("tool.co-so-van-ban-pl.title", "Thư viện Pháp luật", "Legal Library");
  add("tool.co-so-van-ban-pl.desc", "Tra cứu Bộ luật, Luật, Nghị định, Thông tư, Nghị quyết, Quyết định; quy trình nghiệp vụ hình sự, dân sự, hành chính; án lệ TANDTC; thông báo rút kinh nghiệm; nghị định, thông tư, nghị quyết, quy trình và rút kinh nghiệm đã tách hình sự, dân sự, tố tụng hành chính, kinh doanh thương mại, thi hành án. Bộ luật và Luật lấy theo chỉ mục Cổng vbpl ngày 14/4/2026, cộng văn bản ngành đã rà.", "Look up Codes, Laws, Decrees, Circulars, Resolutions and Decisions; criminal, civil and administrative professional procedures; precedents of the Supreme People's Court; lessons-learned notices; and instruments already split by criminal, civil, administrative procedure, commercial and judgment-execution work. Codes and Laws follow the vbpl.gov.vn index as of 14/4/2026, plus instruments already reviewed in-sector.");
  add("tool.khoi-kien-cong-ich.title", "Khởi kiện công ích về Nghị quyết số 205", "Public-interest lawsuits under Resolution No. 205");
  add("tool.khoi-kien-cong-ich.desc", "Hướng dẫn nghiệp vụ, 32 biểu mẫu và soạn thảo theo Nghị quyết 205 và Thông tư liên tịch 09/2025: tiếp nhận, thu thập chứng cứ, kiến nghị, khởi kiện vụ án dân sự bảo vệ quyền lợi công ích.", "Professional guidance, 32 forms and drafting under Resolution 205 and Joint Circular 09/2025: intake, evidence gathering, recommendations and filing a civil case to protect the public interest.");
  add("nq205.docTitle", "Phần Mềm Trợ Lý Nghiệp Vụ Kiểm sát - Nghị quyết số 205", "Procuracy professional-skills assistant — Resolution No. 205");
  add("nq205.logoAlt", "Logo TPA", "TPA logo");
  add("nq205.title", "Hệ Thống Trợ Lý Số về thực hiện Nghị quyết số 205", "Digital assistant system for implementing Resolution No. 205");
  add("nq205.sub", "Viện kiểm sát nhân dân thành phố Cần Thơ", "People's Procuracy of Can Tho City");
  add("nq205.menu", "☰ Danh Mục", "☰ Menu");
  add("nq205.themeDark", "🌙 Nền Tối", "🌙 Dark background");
  add("nq205.themeLight", "☀️ Nền Sáng", "☀️ Light background");
  add("nq205.search", "Tìm nhanh tiêu chí, biểu mẫu...", "Quick search for criteria and forms...");
  add("nq205.pick", "Vui lòng chọn một mục nghiệp vụ bên trái để xem nội dung văn bản", "Choose a professional topic on the left to read the text");
  add("nq205.welcome", "Kính chào Ngài, Ngài hãy nhấn Danh mục để chọn các đề mục. Hệ thống sẽ ngay lập tức mở và hiển thị toàn văn nội dung hướng dẫn nghiệp vụ chi tiết của chương/mục đó tại đây để ngài nghiên cứu, rà soát hồ sơ..", "Welcome. Open the menu and choose a heading. The system will immediately open and show the full professional guidance for that chapter or item here so you can study it and review the file.");
  add("nq205.dlPdf", "📥 Tải về máy (.pdf)", "📥 Download (.pdf)");
  add("nq205.dlWord", "📥 Tải file Word", "📥 Download Word file");
  add("nq205.noForm", "Không có nội dung biểu mẫu để tải về.", "There is no form content to download.");
  add("nq205.printHint", "Hệ thống sẽ chuyển sang chế độ in tài liệu.\nNgài vui lòng chọn mục 'Lưu dưới dạng PDF' (Save as PDF) tại phần 'Máy in' (Destination) để tải văn bản về máy.", "The system will switch to print mode.\nPlease choose 'Save as PDF' under 'Destination' (printer) to download the document.");
  add("tool.tinh-lai-suat.title", "Tính lãi suất", "Interest Rate Calculator");
  add("tool.tinh-lai-suat.desc", "Tự động tính tiền lãi trong hạn, lãi quá hạn, lãi chậm trả trong giao dịch dân sự.", "Automatically calculate in-term interest, overdue interest and late-payment interest in civil transactions.");
  add("tool.tinh-an-phi.title", "Phương pháp tính án phí, lệ phí và phí THADS", "Method for calculating court fees, charges and civil judgment enforcement fees");
  add("tool.tinh-an-phi.desc", "Án phí, lệ phí Tòa án theo Nghị quyết 326/2016; phí thi hành án dân sự theo Thông tư 72/2026; mức chi phí tố tụng có công thức trong Pháp lệnh.", "Court fees and charges under Resolution 326/2016/UBTVQH14; civil judgment enforcement fees under Circular 72/2026/TT-BTC; litigation-cost rates that the ordinance states as a formula.");
  add("tool.tinh-tuoi-thoi-han.title", "Tính tuổi — Tính thời hạn", "Age & Time-limit Calculator");
  add("tool.tinh-tuoi-thoi-han.desc", "Tự động tính tuổi của đối tượng, tính chính xác ngày tháng năm, giờ phút, kiểm soát chặt chẽ thời hạn tạm giữ, tạm giam tố tụng.", "Automatically calculate a person's age and exact dates and times, and closely track custody and temporary detention time limits in criminal proceedings.");
  add("tool.notebook-lm.title", "Hình sự & Tố tụng hình sự", "Criminal law & criminal procedure");
  add("tool.notebook-lm.desc", "Tra cứu Điều luật, hỗ trợ lập luận tố tụng dựa trên kho tri thức hiện hành.", "Look up articles of law and support procedural reasoning from a current knowledge base.");
  add("tool.huong-dan-so-do-tu-duy.title", "Tạo sơ đồ tư duy", "Mind-map guide");
  add("tool.huong-dan-so-do-tu-duy.desc", "Thao tác chi tiết và bộ prompt mẫu để tạo sơ đồ tư duy tự động.", "Step-by-step operations and sample prompts to generate mind maps automatically.");
  add("tool.an-danh-tool.title", "Tự động che thông tin (ẩn danh) văn bản", "Anonymizer — automatically mask personal data in documents");
  add("tool.an-danh-tool.desc", "Ẩn họ tên, CCCD, SĐT, địa chỉ, ngày sinh, số tài khoản… trong file Word/TXT ngay trên trình duyệt trước khi công bố hoặc giao cho AI. Tệp không gửi lên mạng.", "Mask full names, ID numbers, phone numbers, addresses, dates of birth, account numbers and more in Word/TXT files in the browser before publication or use with AI. Files never leave your device.");
  add("tool.file-renamer-tool.title", "Tự động đổi tên file hàng loạt", "Batch File Renamer");
  add("tool.file-renamer-tool.desc", "Chuẩn hóa tên file (bỏ dấu, ký tự lạ, rút gọn) để AI dễ đọc, hoặc đánh số hàng loạt như số bút lục. Chạy trên trình duyệt, tải về .zip hoặc đổi tên trực tiếp (Chrome máy tính).", "Normalize file names (strip diacritics and odd characters, shorten names) so AI can read them more easily, or batch-number files like case-file folio numbers. Runs in the browser; download a .zip or rename in place (Chrome on desktop).");
  add("tool.docx-to-md-tool.title", "Chuyển Word (.docx) sang Markdown", "Word/DOCX to Markdown");
  add("tool.docx-to-md-tool.desc", "Chuyển .docx sang Markdown giữ tiêu đề, in đậm, danh sách, bảng — trước khi đưa cho AI. Chạy trên trình duyệt, không gửi tệp đi.", "Convert .docx to Markdown while keeping headings, bold text, lists and tables — before sending text to AI. Runs in the browser; files are not uploaded.");
  add("tool.pdf-to-md-tool.title", "Chuyển PDF, ảnh scan sang Markdown (có OCR tiếng Việt)", "PDF/scan to Markdown & Vietnamese OCR");
  add("tool.pdf-to-md-tool.desc", "Trích chữ từ PDF và nhận dạng chữ (OCR) cho bản scan, ảnh chụp ngay trên máy — xuất .md/.txt để đưa cho AI. Không gửi tệp lên mạng.", "Extract text from PDFs and run OCR on scans and photos on your device — export .md/.txt for AI. Files are not uploaded.");
  add("tool.scan-pdf-word.title", "Chuyển file scan, hình ảnh, PDF sang PDF, Word hoặc Markdown", "Turn scans, photos and PDFs into PDF, Word or Markdown");
  add("tool.scan-pdf-word.desc", "Chụp liên tiếp bằng camera, nắn bốn góc, chọn bộ lọc, nhận dạng chữ tiếng Việt, rồi xuất PDF, Word, Markdown hoặc TXT trên máy.", "Capture a batch with the camera, straighten with four corners, pick a filter, run Vietnamese text recognition, then export PDF, Word, Markdown or TXT on the device.");
  add("tool.bien-ban-hop.title", "Chuyển giọng nói thành văn bản", "Speech to text");
  add("tool.bien-ban-hop.desc", "Ghi âm hoặc đưa tệp âm thanh, video vào; nhận tiếng Việt, tiếng Anh, tiếng Trung và các ngôn ngữ phổ biến trên máy; xuất biên bản Word. Âm thanh không gửi đi trừ khi bạn tự bật chế độ nhanh.", "Record or import an audio or video file; recognize Vietnamese, English, Chinese and other common languages on the device; export Word minutes. Audio is not uploaded unless you turn on fast mode yourself.");
  add("tool.so-sanh-van-ban.title", "So sánh văn bản", "Compare documents");
  add("tool.so-sanh-van-ban.desc", "Đối chiếu hai văn bản theo dòng hoặc theo từ, đánh dấu phần thêm, xóa, sửa. Dán chữ hoặc mở tệp Word, PDF, TXT, Markdown trên máy.", "Compare two documents by line or by word, and mark additions, deletions and edits. Paste text or open Word, PDF, TXT or Markdown files on the device.");
  add("tool.tra-cuu-linh-vuc.title", "Tra cứu tội danh & tranh chấp", "Offenses & disputes index");
  add("tool.tra-cuu-linh-vuc.desc", "Mục lục tội danh theo chương Bộ luật Hình sự 2015 và nhóm tranh chấp, việc kiểm sát. Tìm không dấu, lọc văn bản từ kho của ứng dụng, mở trang kỹ năng tương ứng.", "Index of offences by chapter of the 2015 Criminal Code, plus dispute and supervision groups. Search without diacritics, filter instruments from the app library, and open the matching skills page.");
  add("tool.tu-dien-thuat-ngu.title", "Từ điển thuật ngữ & viết tắt", "Glossary & abbreviations");
  add("tool.tu-dien-thuat-ngu.desc", "Tra cứu thuật ngữ và viết tắt kiểm sát, tố tụng. Tìm không dấu, lọc theo chữ cái và nhóm lĩnh vực, sao chép nhanh và mở trang kỹ năng liên quan.", "Look up procuracy and procedure terms and abbreviations. Search without diacritics, filter by letter and field, copy an entry, and open the related skills page.");
  add("tool.goc-ca-nhan.title", "Góc cá nhân", "Personal workspace");
  add("tool.goc-ca-nhan.desc", "Ghim công cụ, xem mục mở gần đây, ghi chú nhanh và sao lưu dữ liệu trên máy.", "Pin tools, review recently opened items, keep quick notes and back up data on this device.");
  add("tool.huong-dan-su-dung.title", "Hướng dẫn sử dụng", "User guide");
  add("tool.huong-dan-su-dung.desc", "Hướng dẫn từng bước dùng phần mềm, tải bản Word và in hoặc xuất PDF.", "Step-by-step guide to the app, with a Word download and print or PDF export.");
  add("home.guide", "Hướng dẫn", "Guide");
  add("home.guideTitle", "Mở hướng dẫn sử dụng", "Open the user guide");
  add("hdsd.title", "Hướng dẫn sử dụng — Kỹ năng Kiểm sát", "User guide — Procuratorial Skills");
  add("hdsd.kicker", "Kỹ năng Kiểm sát", "Procuratorial Skills");
  add("hdsd.h1", "Hướng dẫn sử dụng", "User guide");
  add("hdsd.logoAlt", "Logo Kỹ năng Kiểm sát", "Procuratorial Skills logo");
  add("hdsd.heroKicker", "Tài liệu dành cho người mới và người đang dùng", "A guide for new and returning users");
  add("hdsd.heroTitle", "KN Kiểm sát — bộ công cụ nghiệp vụ trên trình duyệt", "Procuracy Skills — professional tools in the browser");
  add("hdsd.heroLead", "Phần mềm tập hợp kỹ năng kiểm sát theo lĩnh vực, kho văn bản, tra cứu và các công cụ tính toán. Hầu hết thao tác chạy trên máy của bạn. Địa chỉ truy cập: https://kynangkiemsat.web.app", "The app gathers field-by-field supervision skills, a legal library, lookup tools and calculators. Most actions run on your device. Address: https://kynangkiemsat.web.app");
  add("hdsd.dlDocx", "Tải bản Word (.docx)", "Download Word file (.docx)");
  add("hdsd.print", "In / Xuất PDF", "Print / Export PDF");
  add("hdsd.tocAria", "Mục lục hướng dẫn", "Guide contents");
  add("hdsd.tocToggle", "Mục lục", "Contents");
  add("hdsd.tocTitle", "Mục lục", "Contents");
  add("hdsd.searchLbl", "Tìm trong hướng dẫn", "Search this guide");
  add("hdsd.searchPh", "Gõ không dấu, ví dụ: ghim, thoi han, so sanh", "Type with or without diacritics, e.g. pin, time limit, compare");
  add("hdsd.empty", "Không có mục khớp với từ khóa.", "No section matches this keyword.");
  add("qs.aria", "Tìm nhanh toàn ứng dụng", "Search the whole app");
  add("qs.placeholder", "Tìm công cụ, văn bản, tội danh, thuật ngữ…", "Search tools, instruments, offences, terms…");
  add("qs.kbd", "Ctrl K", "Ctrl K");
  add("qs.clear", "Xóa", "Clear");
  add("qs.close", "Đóng", "Close");
  add("qs.loading", "Đang tải nguồn tìm kiếm…", "Loading search sources…");
  add("qs.empty", "Không có kết quả khớp.", "No matching results.");
  add("qs.more", "Xem thêm", "Show more");
  add("qs.groupTools", "Công cụ và kỹ năng", "Tools and skills");
  add("qs.groupDocs", "Văn bản pháp luật", "Legal instruments");
  add("qs.groupLinhVuc", "Tội danh và tranh chấp", "Offences and disputes");
  add("qs.groupTuDien", "Thuật ngữ và viết tắt", "Terms and abbreviations");
  add("qs.groupBinhLuan", "Bình luận khoa học hình sự", "Criminal Law Commentary");
  add("pin.bar", "Lối tắt đã ghim", "Pinned shortcuts");
  add("pin.on", "Ghim công cụ", "Pin tool");
  add("pin.off", "Bỏ ghim công cụ", "Unpin tool");

  /* Đơn vị công tác */
  add("dv.title", "Đơn vị công tác", "Work unit");
  add("dv.welcome", "Chào bạn! Chọn nơi bạn công tác để ứng dụng điền sẵn tên cơ quan trong Quyết định phân công KSV và các mẫu văn bản. Phần chọn đơn vị chỉ lưu trên máy này. Phần «Đăng ký thử nghiệm» phía dưới là tuỳ chọn: chỉ khi bạn bấm gửi thì họ tên, đơn vị và Gmail mới được gửi, và chỉ để thêm vào danh sách thử nghiệm trên Google Play. Bạn vẫn dùng được ứng dụng nếu bỏ qua.", "Welcome! Choose your work unit so the app can pre-fill the agency name in the Decision assigning a procurator and in document templates. The work-unit choice is saved only on this device. “Tester registration” below is optional: only if you tap send are your name, unit and Gmail sent, and only to add you to the Google Play test list. You can skip it and still use the app.");
  add("dv.lead", "Chọn nơi bạn công tác để ứng dụng điền sẵn tên cơ quan trong Quyết định phân công KSV và các mẫu văn bản. Phần chọn đơn vị chỉ lưu trên máy này. Phần «Đăng ký thử nghiệm» phía dưới là tuỳ chọn: chỉ khi bạn bấm gửi thì họ tên, đơn vị và Gmail mới được gửi, và chỉ để thêm vào danh sách thử nghiệm trên Google Play.", "Choose your work unit so the app can pre-fill the agency name in the Decision assigning a procurator and in document templates. The work-unit choice is saved only on this device. “Tester registration” below is optional: only if you tap send are your name, unit and Gmail sent, and only to add you to the Google Play test list.");
  add("dv.lang", "Ngôn ngữ / Language", "Language");
  add("dv.cap", "Cấp", "Level");
  add("dv.cap.toi-cao", "VKSND tối cao", "Supreme People's Procuracy");
  add("dv.cap.cap-cao", "VKSND cấp cao", "High-level People's Procuracy");
  add("dv.cap.tinh", "VKSND tỉnh, thành phố", "Provincial / municipal People's Procuracy");
  add("dv.cap.khu-vuc", "VKSND khu vực", "Regional People's Procuracy");
  add("dv.cc", "VKSND cấp cao tại", "High-level People's Procuracy in");
  add("dv.tinh", "Tỉnh, thành phố", "Province or city");
  add("dv.kv", "Viện kiểm sát nhân dân khu vực", "Regional People's Procuracy");
  add("dv.kvItem", "Khu vực {n} - {tinh}", "Region {n} — {tinh}");
  add("dv.hoten", "Họ và tên (tuỳ chọn)", "Full name (optional)");
  add("dv.chuc", "Chức danh (tuỳ chọn)", "Title (optional)");
  add("dv.chuc.vt", "Viện trưởng", "Chief Procurator");
  add("dv.chuc.pvt", "Phó Viện trưởng", "Deputy Chief Procurator");
  add("dv.chuc.ksvcc", "Kiểm sát viên cao cấp", "Senior Procurator");
  add("dv.chuc.ksvtc", "Kiểm sát viên trung cấp", "Intermediate Procurator");
  add("dv.chuc.ksvsc", "Kiểm sát viên sơ cấp", "Junior Procurator");
  add("dv.chuc.ktv", "Kiểm tra viên", "Inspector");
  add("dv.chuc.cv", "Chuyên viên", "Specialist");
  add("dv.preview", "Đơn vị: {ngan}", "Unit: {ngan}");
  add("dv.previewDoc", "Tiêu đề văn bản: {td} · {dia}, ngày …", "Document heading (kept in Vietnamese): {td} · {dia}, dated …");
  add("dv.save", "Lưu", "Save");
  add("dv.skip", "Bỏ qua", "Skip");
  add("dv.close", "Đóng", "Close");
  add("dv.delete", "Xoá thông tin đơn vị trên máy này", "Delete the work-unit information on this device");
  add("dv.tp", "Thành phố {t}", "City of {t}");
  add("dv.tinhPref", "Tỉnh {t}", "Province of {t}");
  add("dv.hcm", "Thành phố Hồ Chí Minh", "Ho Chi Minh City");

  add("reg.hint", "Muốn dùng bản Android trên Google Play? Phần «Đăng ký thử nghiệm» ở dưới là tuỳ chọn. Không cần đăng ký để lưu đơn vị hoặc dùng ứng dụng.", "Want the Android build on Google Play? “Tester registration” below is optional. You do not need to register in order to save your unit or use the app.");
  add("reg.title", "Đăng ký thử nghiệm", "Tester registration");
  add("reg.optional", "Tuỳ chọn", "Optional");
  add("reg.intro", "Dùng khi bạn muốn được thêm vào danh sách thử nghiệm kín của ứng dụng Android trên Google Play. Không đăng ký vẫn dùng được ứng dụng. Form này không hỏi mật khẩu hay mã OTP.", "Use this if you want to be added to the closed Android test on Google Play. The app still works if you do not register. This form never asks for a password or an OTP.");
  add("reg.privacy", "Xem quyền riêng tư của form này.", "Privacy note for this form.");
  add("reg.name", "Họ và tên", "Full name");
  add("reg.unit", "Đơn vị", "Unit");
  add("reg.email", "Gmail", "Gmail");
  add("reg.emailPh", "ten@gmail.com", "name@gmail.com");
  add("reg.emailHint", "Đúng tài khoản Google sẽ đăng nhập trên điện thoại, dạng ten@gmail.com.", "The Google account you will sign in with on the phone, like name@gmail.com.");
  add("reg.consent", "Tôi đồng ý: họ tên, đơn vị và Gmail này chỉ được dùng để thêm tôi vào danh sách thử nghiệm Kỹ năng Kiểm sát trên Google Play.", "I agree: this name, unit and Gmail will be used only to add me to the procuratorial Skills test list on Google Play.");
  add("reg.send", "Gửi đăng ký", "Submit registration");
  add("reg.sending", "Đang gửi…", "Sending…");
  add("reg.errName", "Hãy nhập họ và tên (ít nhất 2 ký tự).", "Enter a full name (at least 2 characters).");
  add("reg.errUnit", "Hãy nhập đơn vị.", "Enter your unit.");
  add("reg.errEmail", "Hãy nhập Gmail hợp lệ, dạng ten@gmail.com.", "Enter a valid Gmail address, like name@gmail.com.");
  add("reg.errConsent", "Hãy tích ô đồng ý trước khi gửi.", "Tick the consent box before sending.");
  add("reg.errLong", "Nội dung quá dài. Hãy rút ngắn họ tên, đơn vị hoặc Gmail.", "That text is too long. Shorten the name, unit or Gmail.");
  add("reg.errNet", "Chưa gửi được vì không có mạng. Bạn vẫn dùng được ứng dụng.", "Could not send because you are offline. You can still use the app.");
  add("reg.errFail", "Chưa gửi được lên máy chủ. Bạn vẫn dùng được ứng dụng. Thử lại sau, hoặc xem trang Quyền riêng tư để liên hệ.", "Could not save this on the server. You can still use the app. Try again later, or use the contact on the Privacy page.");
  add("reg.doneLead", "Bạn đã đăng ký.", "You are registered.");
  add("reg.step1", "Họ tên, đơn vị và Gmail đã được ghi để thêm bạn vào danh sách thử nghiệm trên Google Play.", "Your name, unit and Gmail have been saved so you can be added to the test list on Google Play.");
  add("reg.step2", "Mở trang chính thức của Google Play bằng nút «Tham gia thử nghiệm trên Google Play». Tên miền play.google.com thuộc về Google. Trang chỉ yêu cầu bấm «Trở thành người thử nghiệm». Trang không hỏi mật khẩu và không hỏi mã OTP.", "Open the official Google Play page with the button “Join the test on Google Play”. The domain play.google.com belongs to Google. The page only asks you to tap “Become a tester”. It never asks for a password or an OTP.");
  add("reg.step3", "Sau đó, trên trang Google Play, bấm «Tải xuống trên Google Play» và cài ứng dụng.", "Then, on the Google Play page, tap “Download it on Google Play” and install the app.");
  add("reg.step4", "Giữ ứng dụng đã cài và mở ứng dụng ít nhất một lần trong 14 ngày.", "Keep the app installed and open it at least once over 14 days.");
  add("reg.sameGmail", "Điện thoại phải đăng nhập bằng đúng Gmail này: {email}", "The phone must be signed in with this same Gmail: {email}");
  add("reg.playBtn", "Tham gia thử nghiệm trên Google Play", "Join the test on Google Play");
  add("reg.continue", "Bạn đóng hộp này và dùng ứng dụng ngay. Đăng ký không bắt buộc.", "You can close this box and use the app now. Registration is not required.");
  add("reg.again", "Đăng ký Gmail khác", "Register a different Gmail");
  add("reg.entry", "Đăng ký thử nghiệm", "Tester registration");
  add("reg.entryHint", "Tuỳ chọn · bản Android trên Google Play", "Optional · Android build on Google Play");
  add("reg.installTitle", "Đăng ký thử nghiệm trên Google Play", "Register for the Google Play test");
  add("reg.installBody", "Nếu bạn được mời thử bản Android, hãy đăng ký trong ứng dụng bằng họ tên, đơn vị và Gmail. Việc đăng ký là tuỳ chọn và không chặn dùng ứng dụng. Sau khi gửi, ứng dụng đưa nút mở trang của Google tại play.google.com. Trang đó chỉ yêu cầu bấm «Trở thành người thử nghiệm», không hỏi mật khẩu hay mã OTP. Dữ liệu chỉ dùng để thêm bạn vào danh sách thử nghiệm.", "If you were invited to try the Android build, register in the app with your full name, unit and Gmail. Registration is optional and does not block the app. After you submit, the app gives you a button that opens Google's page on play.google.com. That page only asks you to tap Become a tester. It does not ask for a password or an OTP. The data is used only to add you to the test list.");
  add("pwa.sheetPlay.html", "Bản thử nghiệm Android trên Google Play (tuỳ chọn): <a href=\"#\" data-mo-dang-ky>Đăng ký thử nghiệm</a>. Không bắt buộc để dùng ứng dụng.", "Closed Android test on Google Play (optional): <a href=\"#\" data-mo-dang-ky>Tester registration</a>. Not required to use the app.");

  /* Cài đặt / quyền riêng tư / offline — khóa ngắn; đoạn dài ở khối HTML phía dưới */
  add("install.title", "Cài ứng dụng — Kỹ năng Kiểm sát", "Install the app — procuratorial Skills");
  add("install.h1", "Cài ứng dụng Kỹ năng Kiểm sát", "Install procuratorial Skills");
  add("install.sub", "Miễn phí · Android, iPhone và máy tính", "Free · Android, iPhone and computers");
  add("privacy.title", "Chính sách dữ liệu — Kỹ năng Kiểm sát", "Privacy policy — procuratorial Skills");
  add("privacy.h1", "Chính sách dữ liệu và quyền riêng tư", "Data and privacy policy");
  add("privacy.kicker", "Kỹ năng Kiểm sát", "procuratorial Skills");
  add("offline.title", "Ngoại tuyến — Kỹ năng Kiểm sát", "Offline — procuratorial Skills");
  add("offline.h1", "Chưa có mạng", "You are offline");
  add("offline.body", "Trang này chưa được tải sẵn. Mở app một lần khi có mạng để lưu công cụ HTML (tính hạn, THADS, THAHS, KN-TC). Công cụ Udify và NotebookLM luôn cần mạng.", "This page has not been cached yet. Open the app once while online to store the HTML tools (time-limit calculators, civil/criminal execution, complaints). The Udify and NotebookLM tools always need a network connection.");
  add("offline.back", "Về danh mục", "Back to the menu");
  add("back.home", "← Về trang chính", "← Back to the home page");

  add("common.runsLocal", "Chạy trên trình duyệt, không gửi tệp đi", "Runs in the browser; files are not uploaded");
  add("common.runsBrowser", "Chạy trên trình duyệt", "Runs in the browser");
  add("common.copy", "Sao chép", "Copy");
  add("common.download", "Tải", "Download");
  add("common.close", "Đóng", "Close");
  add("common.save", "Lưu", "Save");
  add("common.selectFiles", "Chọn tệp", "Choose files");
  add("common.results", "Kết quả", "Results");
  add("common.help", "Hướng dẫn", "Guide");
  add("common.file", "Tệp", "File");
  add("common.status", "Trạng thái", "Status");
  add("common.stop", "Dừng", "Stop");
  add("common.supportFoot", "Công cụ hỗ trợ — kiểm tra lại nội dung trước khi sử dụng.", "Support tool — review the content before use.");

  /* Trang công cụ — tiêu đề */
  add("andanh.title", "Ẩn danh văn bản — Kỹ năng Kiểm sát", "Anonymizer — procuratorial Skills");
  add("andanh.h1", "Tự động che thông tin trong văn bản", "Automatically mask personal data in documents");
  add("andanh.privacy", "Xử lý trên máy của bạn — không gửi tệp lên mạng.", "Processed on your device — files are not uploaded.");
  add("andanh.kicker", "Công cụ nghiệp vụ · chạy trên trình duyệt", "Professional tool · runs in the browser");
  add("andanh.lead", "Chọn file Word (.docx), .txt hoặc dán văn bản. Công cụ nhận diện họ tên, CCCD, SĐT, địa chỉ, ngày sinh, STK, email, biển số, MST.", "Choose a Word (.docx) or .txt file, or paste text. The tool detects full names, ID numbers, phone numbers, addresses, dates of birth, account numbers, emails, license plates and tax codes.");
  add("andanh.dropTitle", "Chọn văn bản cần che thông tin", "Choose a document to anonymize");
  add("andanh.dropHint", "Kéo thả file .docx / .txt vào đây", "Drop a .docx / .txt file here");
  add("andanh.browse", "Chọn tệp .docx / .txt", "Choose a .docx / .txt file");
  add("andanh.sample", "Dùng văn bản mẫu", "Use a sample document");
  add("andanh.paste", "Hoặc dán nội dung", "Or paste text");
  add("andanh.pastePh", "Dán cáo trạng, bản án, báo cáo…", "Paste an indictment, judgment, report…");
  add("andanh.pasteGo", "Nhận diện văn bản đã dán", "Detect personal data in the pasted text");
  add("andanh.replace", "Đổi tệp", "Change file");
  add("andanh.clear", "Xóa phiên", "Clear session");
  add("andanh.style", "Kiểu che", "Mask style");
  add("andanh.cats", "Nhóm phát hiện", "Detection groups");
  add("andanh.custom", "Thêm chuỗi cần ẩn (mỗi dòng một chuỗi)", "Add extra strings to mask (one per line)");
  add("andanh.customPh", "Biệt danh, tên riêng…", "Nicknames, proper names…");
  add("andanh.dl", "Tải văn bản đã ẩn", "Download the anonymized document");
  add("andanh.preview", "Xem trước", "Preview");
  add("andanh.modeSrc", "Gốc đã đánh dấu", "Original, highlighted");
  add("andanh.modeRed", "Đã ẩn", "Masked");
  add("andanh.helpTitle", "Hướng dẫn", "Guide");
  add("andanh.help1", "1. Chọn file .docx/.txt hoặc dán văn bản. 2. Rà soát danh sách. 3. Chọn kiểu che. 4. Tải file đã ẩn.", "1. Choose a .docx/.txt file or paste text. 2. Review the list. 3. Choose a mask style. 4. Download the masked file.");
  add("andanh.help2", "Mọi xử lý chạy trong trình duyệt. Không gửi tệp lên máy chủ.", "All processing runs in the browser. Files are not sent to a server.");
  add("andanh.win", "Cần bản Windows độc lập? Tải AnDanhTool.zip rồi chạy AnDanhTool.exe.", "Need a standalone Windows copy? Download AnDanhTool.zip and run AnDanhTool.exe.");
  add("andanh.win.html", "Cần bản Windows độc lập? <a class=\"winlink\" href=\"../Tool/AnDanh/AnDanhTool.zip\">Tải AnDanhTool.zip</a> rồi chạy AnDanhTool.exe.", "Need a standalone Windows copy? <a class=\"winlink\" href=\"../Tool/AnDanh/AnDanhTool.zip\">Download AnDanhTool.zip</a> and run AnDanhTool.exe.");

  add("renamer.title", "Đổi tên file hàng loạt — Kỹ năng Kiểm sát", "Batch File Renamer — procuratorial Skills");
  add("renamer.h1.html", "Đổi tên file <span>hàng loạt</span>", "Batch <span>file renamer</span>");
  add("renamer.lead", "Chuẩn hóa tên file cho AI dễ đọc (bỏ dấu tiếng Việt, ký tự đặc biệt, rút gọn tên dài) hoặc đánh số hàng loạt (ví dụ đánh số bút lục). Tệp không rời khỏi máy của bạn.", "Normalize file names so AI can read them more easily (strip Vietnamese diacritics and special characters, shorten long names) or batch-number files (for example case-file folio numbers). Files never leave your device.");
  add("renamer.step1", "1. Chọn tệp", "1. Choose files");
  add("renamer.drop", "Kéo thả các tệp vào đây", "Drop files here");
  add("renamer.folder", "Chọn thư mục", "Choose a folder");
  add("renamer.direct", "Đổi tên trực tiếp trong thư mục", "Rename directly in the folder");
  add("renamer.dirNote", "«Đổi tên trực tiếp» dùng được trên Chrome/Edge máy tính: đổi tên ngay trong thư mục bạn chọn.", "“Rename directly” works in Chrome/Edge on a computer: files are renamed in the folder you choose.");
  add("renamer.step2", "2. Cách đổi tên", "2. How to rename");
  add("renamer.mode", "Chế độ", "Mode");
  add("renamer.mode.clean", "Chuẩn hóa tên (bỏ dấu, ký tự lạ, rút gọn)", "Normalize names (strip diacritics and odd characters, shorten)");
  add("renamer.mode.number", "Đánh số thứ tự (bút lục)", "Sequential numbering (folio)");
  add("renamer.mode.both", "Đánh số + chuẩn hóa", "Number + normalize");
  add("renamer.maxLen", "Độ dài tối đa (ký tự)", "Maximum length (characters)");
  add("renamer.prefix", "Tiền tố", "Prefix");
  add("renamer.start", "Bắt đầu từ", "Start from");
  add("renamer.digits", "Số chữ số", "Number of digits");
  add("renamer.onlyBad", "Chỉ đổi tên file có vấn đề (chế độ chuẩn hóa)", "Only rename files that have a problem (normalize mode)");
  add("renamer.abbr", "Viết tắt cụm từ pháp lý khi tên dài (Quyết định → QD, Viện kiểm sát → VKS…)", "Abbreviate long legal phrases in file names (standard Vietnamese legal abbreviations)");
  add("renamer.step3", "3. Xem trước", "3. Preview");
  add("renamer.csv", "Tải bảng đối chiếu (.csv)", "Download the comparison table (.csv)");
  add("renamer.zip", "Tải các tệp đã đổi tên (.zip)", "Download the renamed files (.zip)");
  add("renamer.old", "Tên cũ", "Old name");
  add("renamer.new", "Tên mới", "New name");
  add("renamer.reason", "Lý do", "Reason");
  add("renamer.desk", "Bản máy tính Windows (đổi tên trực tiếp cả thư mục con)", "Windows desktop edition (renames subfolders too)");
  add("renamer.deskLink", "Trang tải FileRenamer.zip", "FileRenamer.zip download page");
  add("renamer.foot", "Công cụ hỗ trợ — kiểm tra bảng đối chiếu trước khi dùng.", "Support tool — check the comparison table before use.");

  add("docx.title", "Chuyển Word (.docx) sang Markdown — Kỹ năng Kiểm sát", "Word to Markdown — procuratorial Skills");
  add("docx.h1.html", "Chuyển Word <span>sang Markdown</span>", "Convert Word <span>to Markdown</span>");
  add("docx.lead.html", "Chuyển tệp <strong>.docx</strong> sang <strong>Markdown (.md)</strong> để đưa cho AI đọc: giữ tiêu đề, in đậm/nghiêng, danh sách, bảng. Mọi xử lý chạy trên máy của bạn, tệp không được gửi lên mạng.", "Convert a <strong>.docx</strong> file to <strong>Markdown (.md)</strong> for AI: headings, bold/italic, lists and tables are kept. All processing runs on your device; files are not uploaded.");
  add("docx.drop", "Kéo thả một hoặc nhiều tệp .docx vào đây", "Drop one or more .docx files here");
  add("docx.docHint", "Tệp .doc (Word 97–2003): mở bằng Word → Lưu thành .docx rồi chọn lại.", ".doc files (Word 97–2003): open in Word → Save as .docx, then choose again.");
  add("docx.pick", "Chọn tệp .docx", "Choose .docx files");
  add("docx.optTable", "Chuyển bảng thành bảng Markdown", "Convert tables to Markdown tables");
  add("docx.optFmt", "Giữ in đậm, in nghiêng", "Keep bold and italic");
  add("docx.step2", "2. Kết quả", "2. Results");

  add("pdf.title", "Chuyển PDF, ảnh sang Markdown — Kỹ năng Kiểm sát", "PDF/image to Markdown — procuratorial Skills");
  add("pdf.h1.html", "Chuyển PDF, ảnh <span>sang Markdown</span>", "Convert PDF and images <span>to Markdown</span>");
  add("pdf.lead.html", "Trích chữ từ <strong>PDF</strong> (có lớp chữ) và nhận dạng chữ (OCR tiếng Việt) cho <strong>PDF scan, ảnh chụp</strong> — rồi xuất <strong>Markdown/TXT</strong> để đưa cho AI. Toàn bộ xử lý trên máy của bạn, không gửi tệp lên mạng.", "Extract text from a <strong>PDF</strong> (with a text layer) and run Vietnamese OCR on <strong>scanned PDFs and photos</strong> — then export <strong>Markdown/TXT</strong> for AI. All processing runs on your device; files are not uploaded.");
  add("pdf.drop", "Kéo thả tệp PDF, JPG, PNG vào đây", "Drop PDF, JPG or PNG files here");
  add("pdf.optOcr", "Tự nhận dạng chữ (OCR) cho trang scan / ảnh", "Automatically run OCR on scanned pages / images");
  add("pdf.optForce", "OCR cả trang đã có lớp chữ (khi chữ trích ra bị lỗi phông)", "Also OCR pages that already have a text layer (when extracted text has font errors)");
  add("pdf.ocrHint", "Lần OCR đầu tiên tải bộ nhận dạng tiếng Việt (~9,6 MB) từ chính ứng dụng. OCR mất khoảng 5–20 giây mỗi trang tùy máy.", "The first OCR run downloads the Vietnamese recognition pack (~9.6 MB) from this app. OCR takes about 5–20 seconds per page, depending on the device.");
  add("pdf.txt", "Tải .txt", "Download .txt");
  add("pdf.md", "Tải .md", "Download .md");
  add("pdf.note", "Kết quả OCR có thể sai dấu, sai số với bản scan mờ — luôn đối chiếu bản gốc trước khi sử dụng.", "OCR may misread diacritics or numbers on a blurry scan — always check the original before use.");
  add("pdf.pages", "Trang", "Pages");

  add("scan.title", "Chuyển scan, ảnh, PDF sang PDF, Word hoặc Markdown — Kỹ năng Kiểm sát", "Scans, photos and PDFs to PDF, Word or Markdown — procuratorial Skills");
  add("scan.h1.html", "Chuyển scan, ảnh, PDF <span>sang PDF, Word, Markdown</span>", "Turn scans, photos and PDFs <span>into PDF, Word or Markdown</span>");
  add("scan.lead.html", "Chụp nhiều trang, nắn mép giấy, nhận dạng chữ tiếng Việt, rồi xuất <strong>PDF</strong>, <strong>Word</strong>, <strong>Markdown</strong> hoặc <strong>TXT</strong>. Mọi xử lý chạy trên máy của bạn, không gửi tệp lên mạng.", "Capture pages, straighten the edges, recognize Vietnamese text, then export <strong>PDF</strong>, <strong>Word</strong>, <strong>Markdown</strong> or <strong>TXT</strong>. Processing runs on your device; files are not uploaded.");
  add("scan.toExport", "Chọn định dạng xuất", "Choose an export format");
  add("scan.textOnly", "Lấy chữ, bỏ qua chỉnh ảnh", "Extract text, skip image edits");
  add("scan.asMd", "Markdown (.md)", "Markdown (.md)");
  add("scan.asTxt", "Văn bản (.txt)", "Plain text (.txt)");
  add("scan.mdHint", "PDF có lớp chữ được trích ngay. Trang scan và ảnh dùng nhận dạng chữ tiếng Việt khi bật tùy chọn.", "A PDF with a text layer is extracted as-is. Scans and photos use Vietnamese text recognition when that option is on.");
  add("scan.needOcr", "Ảnh và trang scan cần bật nhận dạng chữ.", "Photos and scanned pages need text recognition turned on.");
  add("scan.emptyPage", "(trang không có chữ)", "(this page has no text)");
  add("scan.pageMark", "Trang {n}", "Page {n}");
  add("scan.stopped", "Đã dừng.", "Stopped.");
  add("scan.copyDone", "Đã sao chép.", "Copied.");
  add("pdf.moved", "Công cụ này đã gộp vào trang chuyển PDF, Word và Markdown. Đang mở trang đó.", "This tool now opens the combined PDF, Word and Markdown page.");
  add("pdf.movedLink", "Mở công cụ", "Open the tool");
  add("scan.scanner", "Trình duyệt không điều khiển được máy scan nối qua TWAIN hoặc WIA. Nếu dùng máy scan hoặc ứng dụng scan, hãy lưu ra ảnh JPG, PNG, WEBP hoặc PDF rồi đưa vào đây bằng kéo thả, chọn tệp, hoặc chia sẻ vào ứng dụng đã cài.", "The browser cannot drive a scanner connected through TWAIN or WIA. If you use a scanner or a scanner app, save the pages as JPG, PNG, WEBP or PDF, then bring them in by drag and drop, choosing files, or sharing into the installed app.");
  add("scan.step1", "1. Chụp", "1. Capture");
  add("scan.step2", "2. Chỉnh", "2. Adjust");
  add("scan.step3", "3. Xuất", "3. Export");
  add("scan.step4", "4. Chia sẻ", "4. Share");
  add("scan.nameLabel", "Tên tài liệu", "Document name");
  add("scan.dateLine", "Ngày {date}", "Date {date}");
  add("scan.countZero", "Chưa có trang", "No pages yet");
  add("scan.count", "{n} trang", "{n} pages");
  add("scan.pageLabel", "Trang {n} / {total}", "Page {n} / {total}");
  add("scan.drop", "Kéo thả ảnh hoặc PDF vào đây", "Drop images or PDF files here");
  add("scan.cam", "Mở camera", "Open camera");
  add("scan.pick", "Chọn ảnh hoặc PDF", "Choose images or PDF");
  add("scan.phoneHint", "Bấm nút tròn để chụp từng trang. Số trên ảnh thu nhỏ là số trang đã chụp.", "Tap the round button once per page. The number on the thumbnail is how many pages you have captured.");
  add("scan.toEdit", "Sửa các trang", "Edit pages");
  add("scan.camHint", "Đặt tờ giấy trong khung, đủ sáng, rồi bấm nút tròn. Chụp tiếp các trang khác, xong thì bấm Xong.", "Place the page in the frame with enough light, then tap the round button. Capture the next pages, then tap Done.");
  add("scan.camFallback", "Camera trực tiếp chưa mở được. Bấm nút tròn để mở camera của máy, mỗi lần một trang.", "Live camera is unavailable. Tap the round button to open the system camera, one page at a time.");
  add("scan.snap", "Chụp", "Capture");
  add("scan.camDone", "Xong", "Done");
  add("scan.camClose", "Đóng", "Close");
  add("scan.camImport", "Thêm từ tệp", "Add from files");
  add("scan.camWait", "Camera chưa sẵn sàng. Chờ hình hiện rồi chụp lại.", "The camera is not ready yet. Wait for the picture, then capture again.");
  add("scan.corners", "Sửa bốn góc", "Edit four corners");
  add("scan.cornersDone", "Xong bốn góc", "Corners done");
  add("scan.cornersHelp", "Kéo bốn góc vào mép giấy. Trang sẽ được nắn thẳng.", "Drag the four corners onto the page edges. The page will be straightened.");
  add("scan.detect", "Tìm lại mép", "Detect edges");
  add("scan.edgeOk", "Đã tìm mép giấy. Kéo góc nếu lệch.", "Page edges found. Drag a corner if it is off.");
  add("scan.noEdge", "Chưa thấy mép giấy. Hãy kéo bốn góc.", "No page edge found. Drag the four corners.");
  add("scan.rotL", "Xoay trái", "Rotate left");
  add("scan.rotR", "Xoay phải", "Rotate right");
  add("scan.rotated", "Đã xoay trang.", "Page rotated.");
  add("scan.retake", "Chụp lại", "Retake");
  add("scan.add", "Thêm trang", "Add pages");
  add("scan.delete", "Xóa", "Delete");
  add("scan.deleteAsk", "Xóa trang này?", "Delete this page?");
  add("scan.cancel", "Hủy", "Cancel");
  add("scan.f.original", "Gốc", "Original");
  add("scan.f.magic", "Tự động", "Magic");
  add("scan.magicTitle", "Làm rõ nền giấy", "Auto enhance");
  add("scan.f.gray", "Xám", "Grayscale");
  add("scan.f.bw", "Đen trắng", "Black and white");
  add("scan.f.lighten", "Làm sáng", "Lighten");
  add("scan.scopeOne", "Trang này", "This page");
  add("scan.scopeAll", "Mọi trang", "All pages");
  add("scan.bright", "Độ sáng (tối / sáng)", "Brightness (dark / light)");
  add("scan.contrast", "Tương phản", "Contrast");
  add("scan.back", "Quay lại", "Back");
  add("scan.ask", "Xuất các trang đã chỉnh thành tệp nào?", "Which file should the adjusted pages become?");
  add("scan.asPdf", "PDF", "PDF");
  add("scan.pdfHint", "Mỗi trang là một ảnh, đúng thứ tự đang xếp.", "Each page is an image, in the current order.");
  add("scan.asWord", "Word", "Word");
  add("scan.wordHint", "Ảnh nhúng trong tài liệu Word. Có thể thêm chữ nhận dạng để sửa.", "Images embedded in a Word document. You can add recognized text for editing.");
  add("scan.size", "Cỡ trang", "Page size");
  add("scan.a4", "A4", "A4");
  add("scan.letter", "Letter", "Letter");
  add("scan.autoSize", "Tự khớp", "Auto");
  add("scan.margin", "Lề trang", "Page margin");
  add("scan.mNone", "Không lề", "No margin");
  add("scan.mNarrow", "Hẹp", "Narrow");
  add("scan.mNormal", "Vừa", "Normal");
  add("scan.ocr", "Thêm chữ nhận dạng để sửa trong Word", "Add recognized text so it can be edited in Word");
  add("scan.ocrKeep", "Giữ ảnh kèm chữ", "Keep the image with the text");
  add("scan.ocrWarn", "Chữ nhận dạng có thể sai dấu hoặc sai số. Hãy đối chiếu bản giấy trước khi dùng.", "Recognized text may miss diacritics or digits. Check it against the paper copy before use.");
  add("scan.export", "Xuất tệp", "Export file");
  add("scan.exporting", "Đang xuất…", "Exporting…");
  add("scan.rendering", "Đang dựng trang {n}/{total}", "Building page {n}/{total}");
  add("scan.ocrRun", "Đang nhận dạng chữ, trang {n}/{total}", "Recognizing text, page {n}/{total}");
  add("scan.ocrLoad", "Đang nạp bộ nhận dạng tiếng Việt…", "Loading the Vietnamese recognition pack…");
  add("scan.download", "Tải xuống", "Download");
  add("scan.share", "Chia sẻ", "Share");
  add("scan.shareText", "Tệp scan", "Scanned file");
  add("scan.mailSub", "Tệp scan", "Scanned file");
  add("scan.mailBody", "Tệp được tạo trên máy. Hãy đính kèm sau khi tải xuống. Liên kết này không chứa tệp.", "The file was created on this device. Attach it after downloading. This link does not include the file.");
  add("scan.noteShare", "Đính kèm tệp chỉ làm được bằng nút Chia sẻ: máy mở bảng chia sẻ (Zalo, Email, Messenger, Viber, Telegram và ứng dụng khác). Các nút bên dưới chỉ mở kênh đó với một liên kết, không gắn tệp.", "A file can be attached only with the Share button: the device opens the share sheet (Zalo, Email, Messenger, Viber, Telegram and other apps). The buttons below only open that channel with a link; they do not attach the file.");
  add("scan.email", "Email", "Email");
  add("scan.telegram", "Telegram", "Telegram");
  add("scan.zalo", "Zalo", "Zalo");
  add("scan.viber", "Viber", "Viber");
  add("scan.facebook", "Facebook", "Facebook");
  add("scan.again", "Xuất định dạng khác", "Export another format");
  add("scan.morePages", "Thêm trang", "Add pages");
  add("scan.doneMeta", "{pages} trang · {size}", "{pages} pages · {size}");
  add("scan.added", "Đã thêm {n} trang.", "Added {n} pages.");
  add("scan.badType", "Bỏ qua tệp không phải ảnh hoặc PDF: {name}", "Skipped a file that is not an image or PDF: {name}");
  add("scan.pdfLock", "PDF đang khóa mật khẩu, chưa mở được: {name}", "This PDF is password-locked and could not be opened: {name}");
  add("scan.pdfBad", "Không đọc được PDF: {name}", "Could not read the PDF: {name}");
  add("scan.imgBad", "Không mở được ảnh: {name}", "Could not open the image: {name}");
  add("scan.limit", "Tối đa {n} trang mỗi tài liệu.", "At most {n} pages per document.");
  add("scan.needPage", "Hãy thêm ít nhất một trang.", "Add at least one page.");
  add("scan.exportFail", "Không xuất được tệp. Hãy thử lại.", "The file could not be exported. Please try again.");
  add("scan.shareFail", "Máy không nhận tệp để chia sẻ. Hãy tải xuống, rồi đính kèm trong Zalo, Email hoặc ứng dụng khác.", "This device cannot share the file from the browser. Download it, then attach it in Zalo, Email or another app.");
  add("scan.shareDown", "Đã tải tệp xuống máy.", "The file was downloaded.");
  add("scan.shareOk", "Đã mở bảng chia sẻ.", "The share sheet is open.");
  add("scan.sharedIn", "Đã nhận {n} tệp từ bảng chia sẻ.", "Received {n} files from the share sheet.");
  add("scan.ocrEmpty", "Chưa nhận ra chữ. Hãy giữ ảnh, hoặc chụp rõ hơn rồi thử lại.", "No text was recognized. Keep the image, or capture a clearer page and try again.");
  add("scan.importing", "Đang đọc tệp…", "Reading files…");
  add("scan.thumb", "Trang {n}", "Page {n}");
  add("scan.c0", "Góc trên trái", "Top-left corner");
  add("scan.c1", "Góc trên phải", "Top-right corner");
  add("scan.c2", "Góc dưới phải", "Bottom-right corner");
  add("scan.c3", "Góc dưới trái", "Bottom-left corner");
  add("scan.previewAlt", "Trang đang sửa", "Page being edited");

  add("troly.title", "Trợ lý ảo Kiểm sát văn bản tư pháp — Kỹ năng Kiểm sát", "Virtual Assistant for Supervising Judicial Documents — Prosecutorial Skills");
  add("troly.h1.html", "Trợ lý ảo <span>Kiểm sát văn bản tư pháp</span>", "Virtual Assistant <span>for Supervising Judicial Documents</span>");
  add("troly.lead", "Kiểm sát bản án hình sự, dân sự; quyết định thi hành án dân sự, hình sự; quyết định giải quyết khiếu nại, tố cáo của cơ quan tư pháp. Xưng hô «bạn». Công cụ hỗ trợ — đối chiếu văn bản gốc trước khi kiến nghị, kháng nghị.", "Supervise criminal and civil judgments; decisions on the enforcement of civil judgments and the execution of criminal judgments; and decisions of judicial bodies settling complaints and denunciations. The assistant addresses you as “you”. This is a support tool — check the original document before making a recommendation or protest.");
  add("troly.foot", "Công cụ hỗ trợ nghiệp vụ — không thay thế đối chiếu văn bản gốc và ý kiến lãnh đạo Viện.", "A professional support tool — it does not replace checking the original document or the views of the Procuracy leadership.");

  add("soanqd.title", "Soạn QĐ phân công KSV — Kỹ năng Kiểm sát", "Draft the Decision assigning a procurator — Prosecutorial Skills");
  add("soanqd.h1.html", "Soạn <span>Quyết định phân công KSV</span>", "Draft the <span>Decision assigning a procurator</span>");
  add("soanqd.lead", "Dán, kéo thả hoặc tải Thông báo thụ lý / Quyết định thi hành án (kể cả chữ đã OCR từ bản scan). Công cụ trích trường, soạn QĐ phân công KSV (Mẫu 71/HS — Thông tư 03/2026/TT-VKSTC) và dòng sổ quản lý. Kiểm sát viên rà soát trước khi trình Viện trưởng ký.", "Paste, drop or upload a Notice of acceptance or a judgment enforcement/execution decision (including text OCR’d from a scan). The tool extracts fields, drafts the Decision assigning a procurator (Form 71/HS — Circular 03/2026/TT-VKSTC) and a register line. A procurator should review it before submission to the Chief Procurator for signature.");
  add("soanqd.foot", "Mẫu 71/HS — Thông tư 03/2026/TT-VKSTC · Công cụ hỗ trợ soạn thảo, không thay thế việc kiểm tra của lãnh đạo Viện.", "Form 71/HS — Circular 03/2026/TT-VKSTC · A drafting aid, not a substitute for review by Procuracy leadership.");

  add("tuoi.title", "Tính tuổi - Tính thời hạn - Đếm tạm giữ", "Age, time limits and custody calculator");
  add("tuoi.h1", "TÍNH TUỔI - TÍNH THỜI HẠN - TẠM GIỮ", "AGE — TIME LIMITS — CUSTODY");
  add("tuoi.sub", "Công cụ tính toán thời gian tố tụng", "Criminal-procedure time calculator");
  add("hd.title", "Hướng dẫn - Tạo sơ đồ tư duy tự động", "Guide — Generate a mind map automatically");
  add("hd.h1", "HƯỚNG DẪN - Tạo sơ đồ tư duy tự động", "GUIDE — Generate a mind map automatically");
  add("mm.title", "Tạo sơ đồ tư duy — Kỹ năng Kiểm sát", "Mind map maker — procuratorial Skills");
  add("mm.h1.html", "Tạo <span>sơ đồ tư duy</span>", "Make a <span>mind map</span>");
  add("mm.sub", "Dán dàn ý — máy nhận diện cấu trúc, hoặc nhờ AI", "Paste an outline — this device reads the structure, or ask AI");
  add("mm.back", "Hướng dẫn", "Guide");
  add("mm.lead", "Dán dàn ý hoặc mở tệp .txt, .md, .docx. Máy nhận diện thụt dòng, gạch đầu dòng, tiêu đề Markdown và kiểu đánh số I. / 1. / 1.1. / a). Dòng đầu, hoặc dòng «Tên trung tâm», là ô giữa.", "Paste an outline or open a .txt, .md or .docx file. This device reads indentation, bullets, Markdown headings and numbering such as I. / 1. / 1.1. / a). The first line, or a “Central topic” line, becomes the centre.");
  add("mm.inputLabel", "Nội dung dàn ý", "Outline");
  add("mm.placeholder", "Dòng đầu là tên trung tâm. Tiếp theo I., 1., a) hoặc gạch đầu dòng…", "The first line is the central topic. Then use I., 1., a) or bullets…");
  add("mm.import", "Mở tệp .txt, .md, .docx", "Open a .txt, .md or .docx file");
  add("mm.drop", "Hoặc kéo thả tệp vào ô soạn", "Or drop a file on the text box");
  add("mm.build", "Tạo sơ đồ", "Create the map");
  add("mm.local", "Nhận diện trên máy", "Detect on this device");
  add("mm.ai", "Dùng AI nhận diện", "Detect with AI");
  add("mm.privacy.html", "<strong>Trên máy:</strong> dàn ý không rời thiết bị này. <strong>Khi dùng AI:</strong> nội dung được gửi tới máy chủ trung gian của ứng dụng (Cloudflare) rồi tới nhà cung cấp AI (Groq, có thể sang Gemini). Hãy ẩn danh trước; không gửi tài liệu mật. AI chỉ được sắp xếp và rút gọn đúng nội dung bạn đã viết. Kết quả có thể sai — hãy sửa trên sơ đồ trước khi xuất.", "<strong>On this device:</strong> the outline never leaves this device. <strong>With AI:</strong> the text is sent to this app's relay (Cloudflare) and then to an AI provider (Groq, and possibly Gemini). Anonymize it first; do not send confidential documents. AI may only rearrange and shorten what you wrote. The result can be wrong — edit the map before you export.");
  add("mm.aiOk", "Tôi hiểu: bấm «Dùng AI nhận diện» sẽ gửi nội dung ra ngoài, và văn bản đã được ẩn danh.", "I understand: “Detect with AI” sends the text off this device, and the text has been anonymized.");
  add("mm.layout", "Bố cục", "Layout");
  add("mm.layoutBoth", "Hai phía", "Both sides");
  add("mm.layoutLtr", "Trái sang phải", "Left to right");
  add("mm.theme", "Màu", "Colors");
  add("mm.themeEmerald", "Lục", "Green");
  add("mm.themeOcean", "Biển", "Sea");
  add("mm.themePlum", "Mận", "Plum");
  add("mm.themeAmber", "Hổ phách", "Amber");
  add("mm.bg", "Nền ảnh", "Image background");
  add("mm.bgWhite", "Trắng", "White");
  add("mm.bgClear", "Trong suốt", "Transparent");
  add("mm.fit", "Vừa màn hình", "Fit to width");
  add("mm.png", "Tải PNG", "Download PNG");
  add("mm.svg", "Tải SVG", "Download SVG");
  add("mm.pdf", "Tải PDF", "Download PDF");
  add("mm.pdfHint", "PDF luôn nền trắng.", "PDF is always on a white background.");
  add("mm.share", "Chia sẻ", "Share");
  add("mm.edit", "Sửa nhánh", "Edit branches");
  add("mm.editHint", "Sửa chữ, thêm hoặc xoá nhánh, thu gọn, rồi hãy xuất file.", "Edit the wording, add or delete a branch, collapse one, then export.");
  add("mm.add", "Thêm nhánh con", "Add a child branch");
  add("mm.del", "Xoá nhánh", "Delete branch");
  add("mm.collapse", "Thu gọn", "Collapse");
  add("mm.expand", "Mở nhánh", "Expand");
  add("mm.newNode", "Nhánh mới", "New branch");
  add("mm.defaultTitle", "Sơ đồ tư duy", "Mind map");
  add("mm.mapEmpty", "Sơ đồ sẽ hiện ở đây sau khi bạn tạo.", "The map will appear here after you create it.");
  add("mm.mapAria", "Sơ đồ tư duy", "Mind map");
  add("mm.needText", "Hãy dán dàn ý hoặc mở một tệp.", "Paste an outline or open a file.");
  add("mm.localOk", "Đã nhận diện trên máy — không gửi nội dung đi. {n} ô.", "Read on this device — nothing was sent. {n} nodes.");
  add("mm.sentenceOk", "Không thấy dàn ý rõ, đã tách câu trên máy — không gửi nội dung đi. Bạn có thể bấm «Dùng AI nhận diện».", "No clear outline, so sentences were split on this device — nothing was sent. You can use “Detect with AI”.");
  add("mm.proseAsk", "Đây là đoạn văn, chưa có dàn ý. Đánh dấu ô xác nhận rồi bấm «Dùng AI nhận diện», hoặc bấm «Nhận diện trên máy» để tách câu tại chỗ.", "This is a paragraph, not an outline. Tick the confirmation box and use “Detect with AI”, or use “Detect on this device” to split sentences locally.");
  add("mm.consentNeed", "Hãy đánh dấu ô xác nhận trước khi gửi cho AI.", "Tick the confirmation box before sending text to AI.");
  add("mm.aiSending", "Đang gửi cho AI… Nội dung đang rời thiết bị.", "Sending to AI… The text is leaving this device.");
  add("mm.aiOkMsg", "AI đã sắp xếp lại — hãy đối chiếu với bản gốc. {n} ô.", "AI rearranged the text — compare it with the original. {n} nodes.");
  add("mm.aiFail", "AI không trả được sơ đồ ({msg}).", "AI could not return a map ({msg}).");
  add("mm.errLimit", "Hết lượt AI dùng chung. Thử lại sau.", "The shared AI quota is used up. Try again later.");
  add("mm.errOrigin", "Máy chủ AI từ chối trang này.", "The AI relay refused this site.");
  add("mm.errBig", "Nội dung quá dài để gửi.", "The text is too long to send.");
  add("mm.errNet", "Không kết nối được máy chủ AI.", "Could not reach the AI relay.");
  add("mm.fileBad", "Chỉ nhận tệp .txt, .md hoặc .docx.", "Only .txt, .md or .docx files are accepted.");
  add("mm.docxOld", "Tệp .doc cũ: hãy lưu lại thành .docx.", "An old .doc file: save it as .docx first.");
  add("mm.tooLong", "Bản gửi AI đã được cắt còn {n} ký tự.", "The text sent to AI was cut to {n} characters.");
  add("mm.truncated", "Đã giới hạn độ sâu hoặc số nhánh cho dễ đọc.", "Depth or the number of branches was limited so the map stays readable.");
  add("mm.overlap", "Một số nhãn không thấy trong văn bản gốc — hãy sửa trước khi xuất.", "Some labels do not appear in the original text — edit them before exporting.");
  add("mm.badJson", "JSON không hợp lệ", "invalid JSON");
  add("mm.exported", "Đã tải {name}.", "Downloaded {name}.");
  add("mm.shared", "Đã mở bảng chia sẻ.", "The share sheet is open.");
  add("mm.shareFail", "Máy không chia sẻ được tệp — đã tải xuống thay thế.", "This device cannot share the file — it was downloaded instead.");
  add("mm.noMap", "Hãy tạo sơ đồ trước khi xuất.", "Create a map before exporting.");
  add("mm.guideTitle", "Tạo ảnh sơ đồ ngay tại đây", "Create the mind-map image here");
  add("mm.guideDesc", "Dán dàn ý hoặc mở tệp .txt, .md, .docx. Phần mềm nhận diện cấu trúc và vẽ sơ đồ; đoạn văn không có dàn ý có thể gửi AI. Sửa nhánh rồi tải PNG, SVG hoặc PDF.", "Paste an outline or open a .txt, .md or .docx file. The app reads the structure and draws the map; a paragraph with no outline can be sent to AI. Edit the branches, then download PNG, SVG or PDF.");
  add("mm.guideBtn", "Mở trình tạo sơ đồ", "Open the mind-map maker");
  add("mm.badgeLocal", "Trên máy", "On device");
  add("mm.badgeAi", "Qua AI", "Via AI");
  add("lai.title", "Tính Lãi Suất Chuyên Dụng", "Specialized Interest Rate Calculator");
  add("lai.h1", "PHẦN MỀM HỖ TRỢ TÍNH LÃI SUẤT CHUYÊN DỤNG", "SPECIALIZED INTEREST RATE CALCULATOR");
  add("anphi.title", "Phương pháp tính án phí, lệ phí và phí THADS", "Method for calculating court fees, charges and civil judgment enforcement fees");
  add("anphi.h1", "Phương pháp tính án phí, lệ phí và phí THADS", "Method for calculating court fees, charges and civil judgment enforcement fees");


  add("ks.anhs.h1.html", "Kỹ năng kiểm sát <span>án hình sự</span>", "Skills for supervising <span>criminal cases</span>");
  add("ks.ands.h1.html", "Kỹ năng kiểm sát <span>án dân sự, án KDTM, Hành chính, Lao động và các việc khác</span>", "Skills for supervising <span>civil, commercial, administrative and labour cases and other matters</span>");
  add("ks.ands.hanhc", "Tính hạn hành chính", "Administrative deadlines");
  add("ks.thads.h1.html", "Kiểm sát <span>thi hành án dân sự, hành chính</span>", "Supervision of <span>civil and administrative judgment enforcement</span>");
  add("ks.thahs.h1.html", "Kỹ năng kiểm sát <span>thi hành án hình sự</span>", "Supervision of <span>criminal judgment execution</span>");
  add("ks.kntc.h1.html", "Kỹ năng giải quyết <span>khiếu nại — tố cáo</span>", "Skills for settling <span>complaints & denunciations</span>");
  add("ks.vbpl.h1.html", "Cơ sở dữ liệu <span>văn bản pháp luật</span>", "Legal <span>Database</span>");
  add("ks.vp.h1.html", "Kỹ năng nghiệp vụ <span>văn phòng</span>", "Office <span>professional skills</span>");
  add("lai.h1.html", "PHẦN MỀM HỖ TRỢ TÍNH LÃI SUẤT CHUYÊN DỤNG", "SPECIALIZED INTEREST RATE CALCULATOR");
  add("anphi.h1.html", "Phương pháp tính án phí, lệ phí và phí THADS", "Method for calculating court fees, charges and civil judgment enforcement fees");
  add("anphi.lead", "Ba khoản khác nhau, không cộng vào nhau.", "Three different payments. Do not add them together.");
  add("anphi.lead.court", "Án phí, lệ phí Tòa án — Nghị quyết số 326/2016/UBTVQH14 ngày 30/12/2016 của Ủy ban Thường vụ Quốc hội, hiệu lực 01/01/2017. Trang thuộc tính Công báo không ghi văn bản sửa đổi, bổ sung hoặc thay thế. <a href=\"https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-326-2016-ubtvqh14-22191.htm\" target=\"_blank\" rel=\"noopener\">Công báo</a>.", "Court fees and charges — Resolution 326/2016/UBTVQH14 of 30/12/2016 of the National Assembly Standing Committee, effective 01/01/2017. The Official Gazette attribute page lists no amending or replacing instrument. <a href=\"https://congbao.chinhphu.vn/van-ban/nghi-quyet-so-326-2016-ubtvqh14-22191.htm\" target=\"_blank\" rel=\"noopener\">Official Gazette</a>.");
  add("anphi.lead.thads", "Phí thi hành án dân sự — Thông tư số 72/2026/TT-BTC ngày 23/6/2026 của Bộ Tài chính, hiệu lực 01/7/2026, làm hết hiệu lực Thông tư 216/2016/TT-BTC và Thông tư 74/2019/TT-BTC kể từ ngày 01/7/2026 (khoản 2 Điều 8). Đây không phải án phí Tòa án. <a href=\"https://vanban.chinhphu.vn/?docid=218623&amp;pageid=27160\" target=\"_blank\" rel=\"noopener\">Cổng Chính phủ</a> · <a href=\"https://congbao.chinhphu.vn/van-ban/thong-tu-so-72-2026-tt-btc-469864.htm\" target=\"_blank\" rel=\"noopener\">Công báo</a>.", "Civil judgment enforcement fee — Circular 72/2026/TT-BTC of 23/6/2026 of the Ministry of Finance, effective 01/7/2026, ending the effect of Circular 216/2016/TT-BTC and Circular 74/2019/TT-BTC as from 01/7/2026 (clause 2, Article 8). This is not a court fee. <a href=\"https://vanban.chinhphu.vn/?docid=218623&amp;pageid=27160\" target=\"_blank\" rel=\"noopener\">Government portal</a> · <a href=\"https://congbao.chinhphu.vn/van-ban/thong-tu-so-72-2026-tt-btc-469864.htm\" target=\"_blank\" rel=\"noopener\">Official Gazette</a>.");
  add("anphi.lead.cptt", "Chi phí tố tụng — Pháp lệnh Chi phí tố tụng, hợp nhất tại Văn bản hợp nhất số 150/VBHN-VPQH ngày 05/9/2025; sau đó sửa bởi Pháp lệnh số 04/2026/UBTVQH16 (thông qua 15/7/2026, hiệu lực 01/8/2026) và hợp nhất lại tại Văn bản hợp nhất số 121/2026/VBHN-PL-VPQH ngày 04/8/2026. Nghị định số 204/2025/NĐ-CP ngày 11/7/2025 quy định thủ tục lập dự toán, thanh toán kinh phí, không ấn định mức án phí hay phí thi hành án. <a href=\"https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-150-vbhn-vpqh-46197.htm\" target=\"_blank\" rel=\"noopener\">150/VBHN-VPQH</a> · <a href=\"https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-121-2026-vbhn-pl-vpqh-470218/67474.htm\" target=\"_blank\" rel=\"noopener\">121/2026/VBHN-PL-VPQH</a> · <a href=\"https://vanban.chinhphu.vn/?docid=214546&amp;pageid=27160\" target=\"_blank\" rel=\"noopener\">Nghị định 204/2025/NĐ-CP</a>.", "Litigation costs — the Ordinance on Litigation Costs, consolidated in Consolidated Text 150/VBHN-VPQH of 05/9/2025; later amended by Ordinance 04/2026/UBTVQH16 (adopted 15/7/2026, effective 01/8/2026) and consolidated again in Consolidated Text 121/2026/VBHN-PL-VPQH of 04/8/2026. Decree 204/2025/ND-CP of 11/7/2025 sets the budget-estimate and payment procedure. It does not set court-fee or enforcement-fee rates. <a href=\"https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-150-vbhn-vpqh-46197.htm\" target=\"_blank\" rel=\"noopener\">150/VBHN-VPQH</a> · <a href=\"https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-121-2026-vbhn-pl-vpqh-470218/67474.htm\" target=\"_blank\" rel=\"noopener\">121/2026/VBHN-PL-VPQH</a> · <a href=\"https://vanban.chinhphu.vn/?docid=214546&amp;pageid=27160\" target=\"_blank\" rel=\"noopener\">Decree 204/2025/ND-CP</a>.");
  add("anphi.sec.court", "1. Án phí và lệ phí Tòa án", "1. Court fees and court charges");
  add("anphi.legend", "Tính án phí Tòa án có giá ngạch", "Calculate an ad valorem court fee");
  add("anphi.rutgon", "Thủ tục rút gọn", "Summary procedure");
  add("anphi.rutgon.note", "— mức án phí bằng 50% mục A danh mục (khoản 2 Điều 6). Không tự gộp với ô Điều 27: nếu tích cả hai, công cụ lấy 50% biểu rồi mới tính phần 50% Điều 27.", "— the fee level is 50% of Part A of the schedule (clause 2, Article 6). It is not merged silently with Article 27: if both boxes are ticked, the tool takes 50% of the schedule and then the 50% share under Article 27.");
  add("anphi.rutgon.row", "50% mức án phí vì thủ tục rút gọn (khoản 2 Điều 6):", "50% fee level for summary procedure (clause 2, Article 6):");
  add("anphi.tamung", "Tính thêm tạm ứng án phí sơ thẩm có giá ngạch", "Also calculate the first-instance ad valorem advance");
  add("anphi.tamung.note", "— khoản 2 Điều 7: 50% án phí biểu, không thấp hơn án phí không có giá ngạch. Nếu đồng thời rút gọn: khoản 4 Điều 7 lấy 50% của mức tạm ứng khoản 2, không nhân thêm 50% của khoản 2 Điều 6 vào cùng một bước.", "— clause 2, Article 7: 50% of the schedule fee, not below the fee for a case without a monetary value. If summary procedure is also ticked: clause 4, Article 7 takes 50% of that clause 2 advance, and does not apply the 50% in clause 2, Article 6 in the same step.");
  add("anphi.tamung.row", "Tạm ứng án phí sơ thẩm:", "First-instance fee advance:");
  add("anphi.tamung.note2", "Khoản 2 Điều 7: 50% án phí biểu, không thấp hơn án phí không có giá ngạch", "Clause 2, Article 7: 50% of the schedule fee, not below the fee for a case without a monetary value");
  add("anphi.tamung.note4", "Khoản 4 Điều 7: 50% mức tạm ứng khoản 2. Mức khoản 2 tính trên án phí biểu, chưa nhân 50% của khoản 2 Điều 6.", "Clause 4, Article 7: 50% of the clause 2 advance. The clause 2 advance is computed on the schedule fee, without also applying the 50% in clause 2, Article 6.");
  add("unit.vnd", "đồng", "VND");
  add("unit.per", "đồng/người/ngày", "VND per person per day");
  add("anphi.sec.thads", "2. Phí thi hành án dân sự", "2. Civil judgment enforcement fee");
  add("anphi.thads.lead", "Không phải án phí Tòa án. Mức thu theo khoản 1 Điều 5 Thông tư số 72/2026/TT-BTC, tính trên số tiền, giá trị tài sản <strong>thực nhận</strong>. Thông tư không ấn định con số lương tối thiểu vùng: phải nhập mức lương tối thiểu tháng theo vùng nơi cơ quan thi hành án dân sự có trụ sở. Thông tư không quy định cách làm tròn; số hiển thị là kết quả công thức làm tròn đến đồng.", "This is not a court fee. The rate is clause 1, Article 5 of Circular 72/2026/TT-BTC, applied to the money or property <strong>actually received</strong>. The circular does not set the regional minimum-wage figure: enter the monthly regional minimum wage where the enforcement agency has its office. The circular does not set a rounding rule; the figure shown is the formula result rounded to the nearest dong.");
  add("anphi.thads.legend", "Tính phí thi hành án dân sự", "Calculate the civil judgment enforcement fee");
  add("anphi.thads.base", "Căn cứ xác định số tiền đưa vào biểu", "Which sum goes into the schedule");
  add("anphi.thads.base.k1", "Khoản 1 Điều 5 — số tiền, giá trị tài sản thực nhận của người nộp phí", "Clause 1, Article 5 — money or property actually received by the person who pays the fee");
  add("anphi.thads.base.k2", "Khoản 2 Điều 5 — phần thực nhận trong vụ chia tài sản, thừa kế, ly hôn, vừa quyền vừa nghĩa vụ", "Clause 2, Article 5 — the share actually received in a division of common property, inheritance, divorce, or a case where a party has both a right and an obligation");
  add("anphi.thads.base.k3", "Khoản 3 Điều 5 — toàn bộ số thực nhận của tất cả người được nhận chung", "Clause 3, Article 5 — the whole sum actually received by everyone who shares it");
  add("anphi.thads.amount", "Số tiền, giá trị tài sản thực nhận (đồng)", "Money or property actually received (dong)");
  add("anphi.thads.amount.ph", "Nhập số tiền thực nhận", "Enter the sum actually received");
  add("anphi.thads.wage", "Lương tối thiểu tháng theo vùng (đồng)", "Monthly regional minimum wage (dong)");
  add("anphi.thads.wage.ph", "Mức nơi cơ quan thi hành án có trụ sở", "The rate where the enforcement agency has its office");
  add("anphi.thads.coef", "Hệ số so với mức khoản 1", "Factor applied to the clause 1 amount");
  add("anphi.thads.coef.full", "100% mức khoản 1 (kể cả khoản 6 Điều 5: hết hạn tự nguyện và đã thu hoặc đã cưỡng chế)", "100% of the clause 1 amount (including clause 6, Article 5: the voluntary period has ended and money or property has been collected or coercion has been carried out)");
  add("anphi.thads.coef.third", "1/3 mức khoản 1 — tự giao nhận, chưa ra hoặc chưa thực hiện quyết định cưỡng chế (khoản 4 Điều 5)", "1/3 of the clause 1 amount — the parties handed over the money or property themselves, and no coercion decision has been issued or carried out (clause 4, Article 5)");
  add("anphi.thads.coef.stop0", "Không thu — đình chỉ trước quyết định cưỡng chế (điểm a khoản 5 Điều 5)", "No fee — discontinuance before a coercion decision (point a, clause 5, Article 5)");
  add("anphi.thads.coef.stop3", "1/3 mức khoản 1 — đình chỉ sau quyết định cưỡng chế (điểm b khoản 5 Điều 5)", "1/3 of the clause 1 amount — discontinuance after a coercion decision (point b, clause 5, Article 5)");
  add("anphi.thads.exempt", "Không chịu phí hoặc được miễn", "Not subject to the fee, or exempt");
  add("anphi.thads.exempt.none", "Không chọn — vẫn xét khoản 4 Điều 3 theo số tiền và lương vùng", "None — clause 4, Article 3 is still checked against the sum and the regional wage");
  add("anphi.thads.ex.1", "Khoản 1 Điều 3 — cấp dưỡng, bồi thường tính mạng, sức khỏe, danh dự, nhân phẩm, tinh thần, lương, trợ cấp, bảo hiểm xã hội", "Clause 1, Article 3 — maintenance, compensation for life, health, honour, dignity or mental harm, wages, allowances, social insurance");
  add("anphi.thads.ex.2", "Khoản 2 Điều 3 — kinh phí chính sách xã hội không vì mục đích kinh doanh", "Clause 2, Article 3 — social-policy funds that are not for a business purpose");
  add("anphi.thads.ex.3", "Khoản 3 Điều 3 — hiện vật chỉ có ý nghĩa tinh thần, gắn với nhân thân", "Clause 3, Article 3 — an object that has only personal, non-monetary meaning");
  add("anphi.thads.ex.5", "Khoản 5 Điều 3 — thu hồi nợ vay cho Ngân hàng Chính sách xã hội đối với người nghèo, đối tượng chính sách", "Clause 5, Article 3 — recovery of a loan for the Vietnam Bank for Social Policies made to the poor or another policy beneficiary");
  add("anphi.thads.ex.6", "Khoản 6 Điều 3 — trả lại khi Thủ trưởng cơ quan thi hành án chủ động ra quyết định theo điểm b khoản 2 Điều 33 Luật 106/2025/QH15", "Clause 6, Article 3 — property returned when the head of the enforcement agency issues a decision on the agency's own motion under point b, clause 2, Article 33 of Law 106/2025/QH15");
  add("anphi.thads.ex.7", "Khoản 7 Điều 3 — thu được trước quyết định thi hành án hoặc thi hành trong thời hạn tự nguyện (khoản 1 Điều 36 Luật 106/2025/QH15)", "Clause 7, Article 3 — collected before the enforcement decision, or performed within the voluntary period (clause 1, Article 36 of Law 106/2025/QH15)");
  add("anphi.thads.ex.8", "Khoản 8 Điều 3 — hình phạt tiền, tịch thu, án phí, lệ phí tòa án, sung quỹ, truy thu thuế và khoản nộp ngân sách nhà nước", "Clause 8, Article 3 — a fine, confiscation, court fees and charges, sums forfeit to the State, tax recovery and other payments into the state budget");
  add("anphi.thads.ex.9", "Khoản 9 Điều 3 — tiền, tài sản do Quản tài viên, doanh nghiệp quản lý, thanh lý thu được mà Chấp hành viên không ra quyết định cưỡng chế", "Clause 9, Article 3 — money or property collected by an administrator or a management and liquidation enterprise where the enforcement officer has not issued a coercion decision");
  add("anphi.thads.ex.6a", "Miễn — điểm a khoản 1 Điều 6: người có công với cách mạng", "Exemption — point a, clause 1, Article 6: a person with meritorious service to the revolution");
  add("anphi.thads.ex.6b", "Miễn — điểm b khoản 1 Điều 6: hộ nghèo, hộ cận nghèo, người cao tuổi, người khuyết tật, bệnh dài ngày, đồng bào dân tộc thiểu số ở xã đặc biệt khó khăn", "Exemption — point b, clause 1, Article 6: a poor or near-poor household, an older person, a person with a disability, a long-term illness, or an ethnic-minority person in a commune with exceptional hardship");
  add("anphi.thads.cut", "Giảm phí (khoản 2 Điều 6) — chọn một trường hợp, không cộng các tỷ lệ", "Reduction (clause 2, Article 6) — choose one case. Do not add the percentages");
  add("anphi.thads.cut.0", "Không giảm", "No reduction");
  add("anphi.thads.cut.80", "Giảm 80% — điểm a khoản 2 Điều 6 (đã có quyết định chưa có điều kiện theo khoản 1 Điều 38 Luật 106/2025/QH15, sau xử lý được tài sản theo xác minh của người được thi hành án)", "80% reduction — point a, clause 2, Article 6 (a decision that there were no means of enforcement under clause 1, Article 38 of Law 106/2025/QH15, and property was later realised from the creditor's verification)");
  add("anphi.thads.cut.30", "Giảm 30% — điểm b khoản 2 Điều 6 (xử lý được tài sản theo xác minh khi yêu cầu, không phải cưỡng chế có huy động lực lượng; không áp dụng cho tiền, tài sản đã được xác định trong bản án, quyết định)", "30% reduction — point b, clause 2, Article 6 (property realised from verification given with the request, without coercion that mobilises a force; not for money or property already identified in the judgment or decision)");
  add("anphi.thads.cut.20", "Giảm 20% — điểm c khoản 2 Điều 6 (cùng trường hợp điểm b nhưng phải cưỡng chế có huy động lực lượng)", "20% reduction — point c, clause 2, Article 6 (the same case as point b, but coercion that mobilises a force is required)");
  add("anphi.thads.paid", "Phí đã nộp các lần trước (đồng), nếu giao nhiều lần — khoản 3 Điều 7", "Fee already paid on earlier occasions (dong), if delivery is in instalments — clause 3, Article 7");
  add("anphi.thads.btn", "Tính phí thi hành án", "Calculate the enforcement fee");
  add("anphi.thads.out", "Kết quả phí thi hành án dân sự", "Civil judgment enforcement fee result");
  add("anphi.thads.sum", "Biểu khoản 1 Điều 5 và các hệ số (bấm để xem)", "Clause 1, Article 5 schedule and factors (open)");
  add("anphi.thads.t1", "Từ trên 01 lần lương tối thiểu tháng theo vùng đến 5.000.000.000 đồng: 3% số thực nhận (điểm a).", "Above 1 monthly regional minimum wage up to 5,000,000,000 dong: 3% of the sum received (point a).");
  add("anphi.thads.t2", "Từ trên 5.000.000.000 đồng đến 7.000.000.000 đồng: 150.000.000 đồng + 2% phần vượt 5.000.000.000 đồng (điểm b).", "Above 5,000,000,000 dong up to 7,000,000,000 dong: 150,000,000 dong plus 2% of the part above 5,000,000,000 dong (point b).");
  add("anphi.thads.t3", "Từ trên 7.000.000.000 đồng đến 10.000.000.000 đồng: 190.000.000 đồng + 1% phần vượt 7.000.000.000 đồng (điểm c).", "Above 7,000,000,000 dong up to 10,000,000,000 dong: 190,000,000 dong plus 1% of the part above 7,000,000,000 dong (point c).");
  add("anphi.thads.t4", "Từ trên 10.000.000.000 đồng đến 15.000.000.000 đồng: 220.000.000 đồng + 0,5% phần vượt 10.000.000.000 đồng (điểm d).", "Above 10,000,000,000 dong up to 15,000,000,000 dong: 220,000,000 dong plus 0.5% of the part above 10,000,000,000 dong (point d).");
  add("anphi.thads.t5", "Trên 15.000.000.000 đồng: 245.000.000 đồng + 0,01% phần vượt 15.000.000.000 đồng (điểm đ).", "Above 15,000,000,000 dong: 245,000,000 dong plus 0.01% of the part above 15,000,000,000 dong (point dd).");
  add("anphi.thads.t6", "Không vượt quá 01 lần lương vùng: không chịu phí (khoản 4 Điều 3). Khoản 4 Điều 7: từng lần không vượt quá 01 lần lương nhưng tổng lũy kế lớn hơn thì thu trên tổng theo Điều 5 — hãy nhập tổng thực nhận đến thời điểm tính và số phí đã nộp.", "Not above 1 regional wage: no fee (clause 4, Article 3). Clause 4, Article 7: if each occasion is not above 1 wage but the running total is, the fee is charged on the total under Article 5 — enter the total received so far and the fee already paid.");
  add("anphi.thads.z.1", "Không chịu phí theo khoản 1 Điều 3. Số phí: 0 đồng.", "No fee under clause 1, Article 3. Fee: 0 VND.");
  add("anphi.thads.z.2", "Không chịu phí theo khoản 2 Điều 3. Số phí: 0 đồng.", "No fee under clause 2, Article 3. Fee: 0 VND.");
  add("anphi.thads.z.3", "Không chịu phí theo khoản 3 Điều 3. Số phí: 0 đồng.", "No fee under clause 3, Article 3. Fee: 0 VND.");
  add("anphi.thads.z.5", "Không chịu phí theo khoản 5 Điều 3. Số phí: 0 đồng.", "No fee under clause 5, Article 3. Fee: 0 VND.");
  add("anphi.thads.z.6", "Không chịu phí theo khoản 6 Điều 3. Số phí: 0 đồng.", "No fee under clause 6, Article 3. Fee: 0 VND.");
  add("anphi.thads.z.7", "Không chịu phí theo khoản 7 Điều 3. Khoản 4 Điều 5 không lấy 1/3 đối với khoản này. Số phí: 0 đồng.", "No fee under clause 7, Article 3. Clause 4, Article 5 does not charge one third on this sum. Fee: 0 VND.");
  add("anphi.thads.z.8", "Không chịu phí theo khoản 8 Điều 3. Số phí: 0 đồng.", "No fee under clause 8, Article 3. Fee: 0 VND.");
  add("anphi.thads.z.9", "Không chịu phí theo khoản 9 Điều 3. Số phí: 0 đồng.", "No fee under clause 9, Article 3. Fee: 0 VND.");
  add("anphi.thads.z.6a", "Được miễn phí theo điểm a khoản 1 Điều 6. Số phí: 0 đồng.", "Exempt under point a, clause 1, Article 6. Fee: 0 VND.");
  add("anphi.thads.z.6b", "Được miễn phí theo điểm b khoản 1 Điều 6. Số phí: 0 đồng.", "Exempt under point b, clause 1, Article 6. Fee: 0 VND.");
  add("anphi.thads.z.wage", "Không chịu phí: số tiền, giá trị tài sản thực nhận không vượt quá 01 lần mức lương tối thiểu tháng theo vùng (khoản 4 Điều 3).", "No fee: the money or property actually received does not exceed 1 monthly regional minimum wage (clause 4, Article 3).");
  add("anphi.thads.z.stop", "Không thu phí: đình chỉ thi hành án trước khi có quyết định cưỡng chế (điểm a khoản 5 Điều 5). Số phí: 0 đồng.", "No fee is collected: enforcement was discontinued before a coercion decision (point a, clause 5, Article 5). Fee: 0 VND.");
  add("anphi.thads.out.entered", "Số thực nhận đã nhập", "Sum entered as actually received");
  add("anphi.thads.out.else", "Căn cứ số đưa vào biểu nếu không thuộc trường hợp này", "Schedule basis if this case did not apply");
  add("anphi.thads.out.notover", "không vượt quá", "does not exceed");
  add("anphi.thads.out.base", "Căn cứ số đưa vào biểu", "Sum taken into the schedule");
  add("anphi.thads.out.band", "Bậc", "Band");
  add("anphi.thads.out.f", "Công thức mức khoản 1", "Clause 1 formula");
  add("anphi.thads.h.full", "Hệ số 100% mức khoản 1 (khoản 6 Điều 5 nếu đã hết hạn tự nguyện và cơ quan đã thu hoặc đã cưỡng chế).", "Factor 100% of the clause 1 amount (clause 6, Article 5, where the voluntary period has ended and the agency has collected money or property or has carried out coercion).");
  add("anphi.thads.h.third", "Hệ số 1/3 theo khoản 4 Điều 5.", "Factor 1/3 under clause 4, Article 5.");
  add("anphi.thads.h.after", "Hệ số 1/3 theo điểm b khoản 5 Điều 5.", "Factor 1/3 under point b, clause 5, Article 5.");
  add("anphi.thads.out.after", "Sau hệ số", "After the factor");
  add("anphi.thads.c80", "Giảm 80% (điểm a khoản 2 Điều 6)", "80% reduction (point a, clause 2, Article 6)");
  add("anphi.thads.c30", "Giảm 30% (điểm b khoản 2 Điều 6)", "30% reduction (point b, clause 2, Article 6)");
  add("anphi.thads.c20", "Giảm 20% (điểm c khoản 2 Điều 6)", "20% reduction (point c, clause 2, Article 6)");
  add("anphi.thads.out.aftercut", "Số phí sau giảm", "Fee after the reduction");
  add("anphi.thads.out.paid", "Phí đã nộp các lần trước (khoản 3 Điều 7)", "Fee already paid on earlier occasions (clause 3, Article 7)");
  add("anphi.thads.out.due", "Còn phải nộp lần này", "Still payable this time");
  add("anphi.thads.out.over", "Số đã nộp lớn hơn số phí tính được", "The amount already paid is higher than the fee now calculated");
  add("anphi.thads.out.refund", "Khoản 7 Điều 7 chỉ bắt hoàn trả khi tổ chức thu phí xác định là thu nhầm.", "Clause 7, Article 7 requires a refund only when the collecting body finds that it collected the wrong amount.");
  add("anphi.thads.out.exact", "Đã nộp đủ số phí tính được. Còn phải nộp lần này: 0 đồng.", "The fee already paid matches the fee now calculated. Still payable this time: 0 VND.");
  add("anphi.thads.out.pay", "Số phí phải nộp", "Fee payable");
  add("anphi.sec.cptt", "3. Chi phí tố tụng", "3. Litigation costs");
  add("anphi.cptt.lead", "Pháp lệnh không tính án phí (khoản 2 Điều 1). Chỉ những mức trong Danh mục kèm Pháp lệnh số 05/2024/UBTVQH15 là công thức theo người và ngày. Mức này giống nhau trong Văn bản hợp nhất 150/VBHN-VPQH và Văn bản hợp nhất 121/2026/VBHN-PL-VPQH. Pháp lệnh 04/2026/UBTVQH16 không sửa các mức đó. Đi lại, thuê phòng, lưu trú, dịch vụ, định giá, giám định, ủy thác tư pháp ra nước ngoài căn cứ hóa đơn, hợp đồng hoặc văn bản khác — Pháp lệnh không đưa công thức số.", "The ordinance does not calculate court fees (clause 2, Article 1). Only the rates in the schedule to Ordinance 05/2024/UBTVQH15 are a per-person, per-day formula. Those rates are the same in Consolidated Text 150/VBHN-VPQH and Consolidated Text 121/2026/VBHN-PL-VPQH. Ordinance 04/2026/UBTVQH16 does not change them. Travel, lodging, subsistence, services, valuation, expertise and judicial entrustment abroad follow invoices, contracts or another instrument — the ordinance states no numeric formula for them.");
  add("anphi.cptt.legend", "Mức thù lao, phụ cấp có trong Danh mục", "Remuneration and allowances stated in the schedule");
  add("anphi.cptt.kind", "Khoản trong Danh mục", "Schedule item");
  add("anphi.cptt.k1", "Mục 1 — thù lao người được mời xem xét, thẩm định tại chỗ hoặc xem xét tại chỗ: 200.000 đồng/người/ngày", "Item 1 — remuneration of a person invited to an on-site inspection or on-site examination: 200,000 VND per person per day");
  add("anphi.cptt.k2", "Mục 2 — phụ cấp xét xử Hội thẩm: 900.000 đồng/người/ngày", "Item 2 — hearing allowance of a lay judge: 900,000 VND per person per day");
  add("anphi.cptt.k3", "Mục 3 — thù lao bào chữa viên nhân dân: 700.000 đồng/người/ngày", "Item 3 — remuneration of a people's defender: 700,000 VND per person per day");
  add("anphi.cptt.k4", "Mục 4 — thù lao người làm chứng, người chứng kiến: 200.000 đồng/người/ngày", "Item 4 — remuneration of a witness or an attestor: 200,000 VND per person per day");
  add("anphi.cptt.k5", "Mục 5 — thù lao tham gia phiên tòa, phiên họp: 200.000 đồng/người/ngày", "Item 5 — remuneration for attending a hearing or meeting: 200,000 VND per person per day");
  add("anphi.cptt.people", "Số người", "Number of people");
  add("anphi.cptt.days", "Số ngày", "Number of days");
  add("anphi.cptt.btn", "Tính mức thù lao", "Calculate the remuneration");
  add("anphi.cptt.out.item", "Mục", "Item");
  add("anphi.cptt.out.sched", "Danh mục một số chi phí tố tụng", "Schedule of certain litigation costs");
  add("anphi.cptt.out.people", "người", "people");
  add("anphi.cptt.out.days", "ngày", "days");
  add("anphi.cptt.out.src", "Danh mục ban hành kèm Pháp lệnh số 05/2024/UBTVQH15, giữ nguyên trong Văn bản hợp nhất 150/VBHN-VPQH và Văn bản hợp nhất 121/2026/VBHN-PL-VPQH. Khoản này không gồm chi phí đi lại, thuê phòng, lưu trú.", "Schedule issued with Ordinance 05/2024/UBTVQH15, unchanged in Consolidated Text 150/VBHN-VPQH and Consolidated Text 121/2026/VBHN-PL-VPQH. This item does not include travel, lodging or subsistence.");
  add("anphi.cptt.cap.h", "Trần mức giảm — Điều 12", "Ceiling on the reduction — Article 12");
  add("anphi.cptt.cap.lead", "Người thuộc khoản 1 Điều 8 được giảm tiền tạm ứng và chi phí xem xét, thẩm định tại chỗ, giám định, nhưng mức giảm không vượt quá 50% số họ phải nộp. Điều 12 không ấn định đúng 50%. Chỉ áp dụng khi đủ điều kiện Điều 6 (cơ quan, đơn vị công lập đối với xem xét, thẩm định tại chỗ; tổ chức giám định tư pháp công lập theo điểm b khoản 1 Điều 6).", "A person under clause 1, Article 8 may have the advance and the cost of an on-site inspection or of expertise reduced, but the reduction may not exceed 50% of what that person must pay. Article 12 does not fix the reduction at 50%. It applies only when Article 6 is met (a public agency or unit for the on-site inspection; a public judicial-expertise organisation under point b, clause 1, Article 6).");
  add("anphi.cptt.cap.in", "Số tiền tạm ứng hoặc chi phí người đó phải nộp (đồng)", "Advance or cost that person must pay (dong)");
  add("anphi.cptt.cap.ph", "Số đã xác định theo hồ sơ, không phải mức Danh mục", "The sum already fixed in the file, not a schedule rate");
  add("anphi.cptt.cap.btn", "Tính trần giảm 50%", "Calculate the 50% ceiling");
  add("anphi.cptt.cap.r1", "Điều 12: mức giảm không vượt quá 50% của số phải nộp", "Article 12: the reduction may not exceed 50% of the sum payable");
  add("anphi.cptt.cap.r2", "tức không quá", "that is, not more than");
  add("anphi.cptt.cap.r3", "Số còn phải nộp tối thiểu nếu giảm đủ trần", "Minimum still payable if the ceiling reduction is granted");
  add("anphi.cptt.cap.r4", "Mức giảm cụ thể do người có thẩm quyền quyết định, không mặc định bằng 50%.", "The actual reduction is decided by the competent person. It is not automatically 50%.");
  add("anphi.cptt.adv.h", "Tạm ứng và số phải thanh toán — Nghị định 204/2025/NĐ-CP", "Advance and the sum to be paid — Decree 204/2025/ND-CP");
  add("anphi.cptt.adv.lead", "Nghị định không có biểu mức. Mức tạm ứng tối đa không vượt quá chi phí mà Hội đồng định giá hoặc tổ chức, cá nhân giám định đã tính trong hồ sơ (khoản 3 Điều 5; điểm c khoản 3 Điều 6). Nếu tạm ứng thấp hơn chi phí thì thanh toán phần thiếu; nếu tạm ứng cao hơn thì hoàn phần chênh trong tối đa 02 ngày làm việc kể từ ngày gửi hồ sơ thanh toán.", "The decree has no rate schedule. The advance may not exceed the cost the valuation council or the expertise body calculated in the file (clause 3, Article 5; point c, clause 3, Article 6). If the advance is lower than the cost, the shortfall is paid; if it is higher, the difference is refunded within 2 working days from the day the payment file is sent.");
  add("anphi.cptt.adv.kind", "Việc được tạm ứng", "Matter covered by the advance");
  add("anphi.cptt.adv.dg", "Định giá tài sản — Điều 5 Nghị định 204/2025/NĐ-CP", "Property valuation — Article 5 of Decree 204/2025/ND-CP");
  add("anphi.cptt.adv.gd", "Giám định — Điều 6 Nghị định 204/2025/NĐ-CP", "Expertise — Article 6 of Decree 204/2025/ND-CP");
  add("anphi.cptt.adv.est", "Chi phí đã tính trong hồ sơ tạm ứng (đồng)", "Cost calculated in the advance file (dong)");
  add("anphi.cptt.adv.paid", "Số đã tạm ứng (đồng)", "Advance already paid (dong)");
  add("anphi.cptt.adv.actual", "Chi phí thực tế khi thanh toán (đồng). Để trống nếu chỉ xét trần tạm ứng.", "Actual cost at settlement (dong). Leave blank to check only the advance ceiling.");
  add("anphi.cptt.adv.btn", "Đối chiếu tạm ứng", "Compare the advance");
  add("anphi.cptt.adv.cite5", "Điều 5 Nghị định 204/2025/NĐ-CP", "Article 5 of Decree 204/2025/ND-CP");
  add("anphi.cptt.adv.cite6", "Điều 6 Nghị định 204/2025/NĐ-CP", "Article 6 of Decree 204/2025/ND-CP");
  add("anphi.cptt.adv.max", "Mức tạm ứng tối đa không vượt quá chi phí đã tính trong hồ sơ", "The maximum advance does not exceed the cost calculated in the file");
  add("anphi.cptt.adv.overcap", "Số đã tạm ứng vượt trần hồ sơ tạm ứng", "The advance already paid exceeds the file ceiling");
  add("anphi.cptt.adv.by", "phần vượt", "the excess is");
  add("anphi.cptt.adv.undercap", "Số đã tạm ứng không vượt chi phí đã tính trong hồ sơ", "The advance already paid does not exceed the cost calculated in the file");
  add("anphi.cptt.adv.short", "Phần còn phải thanh toán", "Shortfall still to be paid");
  add("anphi.cptt.adv.back", "Phần tạm ứng vượt chi phí thực tế, phải hoàn trong tối đa 02 ngày làm việc kể từ ngày gửi hồ sơ thanh toán", "Advance above the actual cost, to be refunded within 2 working days from the day the payment file is sent");
  add("anphi.cptt.adv.even", "Tạm ứng bằng chi phí thực tế. Không phát sinh phần thiếu hoặc phần hoàn.", "The advance equals the actual cost. There is no shortfall and nothing to refund.");
  add("anphi.cptt.time.sum", "Thời hạn thủ tục trong Nghị định 204/2025/NĐ-CP (không phải công thức tiền)", "Procedural time limits in Decree 204/2025/ND-CP (not a money formula)");
  add("anphi.cptt.time.1", "Hồ sơ thanh toán chưa đủ: thông báo trong 03 ngày kể từ ngày nhận hồ sơ; thanh toán trong 10 ngày kể từ ngày nhận hồ sơ đầy đủ, hợp lệ (khoản 3 Điều 4; khoản 6 Điều 5; khoản 6 Điều 6; khoản 3 Điều 7; điểm c khoản 2 Điều 8; khoản 3 Điều 9; khoản 3 Điều 11).", "Incomplete payment file: notice within 3 days from receipt; payment within 10 days from receipt of a complete, valid file (clause 3, Article 4; clause 6, Article 5; clause 6, Article 6; clause 3, Article 7; point c, clause 2, Article 8; clause 3, Article 9; clause 3, Article 11).");
  add("anphi.cptt.time.2", "Hồ sơ đề nghị tạm ứng định giá: gửi trong 05 ngày làm việc kể từ ngày nhận yêu cầu định giá (khoản 1 Điều 5). Tạm ứng trong 10 ngày kể từ ngày nhận đủ hồ sơ (khoản 3 Điều 5).", "Valuation advance file: send it within 5 working days from receipt of the valuation request (clause 1, Article 5). The advance is paid within 10 days from receipt of a complete file (clause 3, Article 5).");
  add("anphi.cptt.time.3", "Giám định hình sự: tổ chức, cá nhân gửi hồ sơ tạm ứng trong 05 ngày làm việc kể từ ngày nhận quyết định trưng cầu (điểm b khoản 1 Điều 6). Hồ sơ thanh toán định giá hoặc giám định: gửi trong 10 ngày kể từ ngày có kết quả (khoản 4 Điều 5; khoản 4 Điều 6).", "Criminal expertise: the organisation or person sends the advance file within 5 working days from receipt of the expertise decision (point b, clause 1, Article 6). The valuation or expertise payment file is sent within 10 days from the result (clause 4, Article 5; clause 4, Article 6).");
  add("anphi.cptt.time.4", "Hội thẩm gửi hồ sơ thanh toán trong 10 ngày kể từ ngày kết thúc phiên tòa (khoản 1 Điều 7). Nghị định có hiệu lực kể từ ngày ký 11/7/2025 và chấm dứt hiệu lực Nghị định 81/2014/NĐ-CP (Điều 12).", "A lay judge sends the payment file within 10 days from the end of the hearing (clause 1, Article 7). The decree takes effect on the date of signature, 11/7/2025, and ends the effect of Decree 81/2014/ND-CP (Article 12).");

  /* ---------- Cụm UI (khớp nguyên văn, dùng cho trang lớn) ---------- */
  var PHRASE = {
    "Phương pháp kiểm sát": "Supervision methods",
    "Hồ sơ · phê chuẩn": "Case file · approvals",
    "Hồ sơ": "Case file",
    "Biểu mẫu TT 03": "Forms — Circular 03",
    "Biểu mẫu QĐ 410": "Forms — Decision 410",
    "Biểu mẫu QĐ 259": "Forms — Decision 259",
    "Tính hạn": "Deadline calculator",
    "Bảng tra cứu": "Lookup table",
    "Sổ việc": "Work register",
    "Hạ giá": "Price reduction",
    "Phí THA": "Enforcement fees",
    "Chế độ · lưu ký": "Regimes · deposits",
    "Quy trình kỹ năng": "Procedural steps",
    "Quy trình 09 mảng": "Nine workstreams",
    "Chỉ tiêu · KPI": "Indicators · KPI",
    "Kỹ năng kiểm sát án hình sự": "Skills for supervising criminal cases",
    "Kỹ năng kiểm sát án dân sự": "Skills for supervising civil cases",
    "Kỹ năng kiểm sát án dân sự, án KDTM, Hành chính, Lao động và các việc khác": "Skills for supervising civil, commercial, administrative and labour cases and other matters",
    "Kỹ năng kiểm sát thi hành án dân sự": "Supervision of civil judgment enforcement",
    "Kiểm sát thi hành án dân sự, hành chính": "Supervision of civil and administrative judgment enforcement",
    "Kỹ năng kiểm sát thi hành án hình sự": "Supervision of criminal judgment execution",
    "Kỹ năng giải quyết khiếu nại — tố cáo": "Skills for settling complaints and denunciations",
    "Kỹ năng giải quyết khiếu nại, tố cáo": "Skills for settling complaints and denunciations",
    "Cơ sở dữ liệu văn bản pháp luật": "Legal Database",
    "Kỹ năng nghiệp vụ văn phòng": "Office professional skills",
    "văn bản pháp luật": "legal instruments",
    "án hình sự": "criminal cases",
    "án dân sự": "civil cases",
    "văn phòng": "office work",
    "khiếu nại — tố cáo": "complaints & denunciations",
    "☰ Danh mục": "☰ Catalogue",
    "Tra cứu trong kho": "Search the collection",
    "Tra cứu": "Search",
    "Kho văn bản pháp luật và nghiệp vụ kiểm sát": "Collection of legal instruments and procuracy practice",
    "← Quay lại danh sách": "← Back to the list",
    "1. Chọn khâu": "1. Choose the work stage",
    "1. Chọn mảng": "1. Choose the workstream",
    "1. Loại việc": "1. Type of matter",
    "2. Tình huống": "2. Situation",
    "3. Ngày trên hồ sơ": "3. Date on the file",
    "3. Ngày trên đơn": "3. Date on the petition",
    "Mốc": "Milestone",
    "Giờ": "Hour",
    "Giờ nhận hồ sơ": "Time the file was received",
    "Giờ nhận": "Time received",
    "Ghi chú sổ": "Register note",
    "Sổ việc trên máy này": "Work register on this device",
    "Bảng tra cứu thời hạn — biểu mẫu": "Time-limit lookup — forms",
    "Bảng tra cứu thời hạn": "Time-limit lookup",
    "Bảng tra cứu thời hạn công tác văn phòng": "Office work time-limit lookup",
    "Ngày nhận đơn": "Date the petition was received",
    "Ngày thụ lý (nếu đã thụ lý)": "Date of acceptance (if already accepted)",
    "Ngày biết QĐ / hành vi (thời hiệu)": "Date the decision / act became known (statute of limitations)",
    "Ngày ban hành QĐ / kết luận": "Date the decision / conclusion was issued",
    "Ngày VKS nhận QĐ (khâu kiểm sát)": "Date the Procuracy received the decision (supervision stage)",
    "Mẫu tạm giam": "Temporary detention template",
    "Mẫu KN hành chính": "Administrative complaint template",
    "Mẫu tố cáo": "Denunciation template",
    "Mẫu kiểm sát CQĐT": "Investigating agency supervision template",
    "Tải Thông tư (PDF ký)": "Download the Circular (signed PDF)",
    "Tải danh mục kèm theo": "Download the accompanying list",
    "ĐẾM THỜI GIAN TẠM GIỮ": "CUSTODY TIMER",
    "TÍNH THỜI HẠN TẠM GIỮ": "CALCULATE THE CUSTODY PERIOD",
    "TÍNH THỜI HẠN TẠM GIAM": "CALCULATE THE TEMPORARY DETENTION PERIOD",
    "TÍNH TUỔI & TÍNH THỜI HẠN": "CALCULATE AGE & TIME LIMITS",
    "TÍNH TOÁN": "CALCULATE",
    "KẾT QUẢ THỜI HẠN TẠM GIỮ": "CUSTODY PERIOD RESULT",
    "KẾT QUẢ THỜI HẠN TẠM GIAM": "TEMPORARY DETENTION PERIOD RESULT",
    "KẾT QUẢ TÍNH TOÁN": "CALCULATION RESULT",
    "Thời điểm bắt đầu tạm giữ": "Start of custody",
    "Thời hạn tạm giữ": "Custody period",
    "Giờ - Phút": "Hour – minute",
    "Ngày - Tháng - Năm": "Day – month – year",
    "Lấy thời gian hiện tại": "Use the current time",
    "Lấy ngày hiện tại": "Use today's date",
    "Chọn thời hạn": "Choose a period",
    "Nhập số giờ tùy chọn": "Enter a custom number of hours",
    "Số giờ": "Hours",
    "Tùy chọn": "Custom",
    "Ngày bắt đầu tạm giam": "Start date of temporary detention",
    "Thời hạn tạm giam (ghi trong lệnh)": "Temporary detention period (as stated in the warrant)",
    "Số ngày đã tạm giữ (để trừ vào thời hạn tạm giam)": "Days already held in custody (deducted from the temporary detention period)",
    "Tuổi / Thời hạn tố tụng": "Age / procedural time limit",
    "Thời gian gốc Mốc bắt đầu": "Original time — starting point",
    "Thời hạn gốc": "Original period",
    "Cộng thêm": "Add",
    "Trừ đi": "Subtract",
    "Ví dụ nhanh": "Quick examples",
    "Thời hạn (điền các giá trị mong muốn, có thể để trống)": "Period (fill in the values you need; fields may be left blank)",
    "Năm": "Year",
    "Ngày": "Day",
    "Tháng": "Month",
    "Giờ (0-23)": "Hour (0-23)",
    "Phút (0-59)": "Minute (0-59)",
    "1 năm": "1 year",
    "2 năm": "2 years",
    "1 tháng": "1 month",
    "2 tháng": "2 months",
    "3 tháng": "3 months",
    "4 tháng": "4 months",
    "6 tháng": "6 months",
    "18 tuổi": "18 years of age",
    "20 ngày": "20 days",
    "Tổng quan": "Overview",
    "Video hướng dẫn": "Tutorial video",
    "Slide hướng dẫn": "Tutorial slides",
    "Video hướng dẫn chi tiết": "Detailed tutorial video",
    "Xem video ngay": "Watch the video",
    "Slide hướng dẫn từng bước": "Step-by-step slides",
    "Xem slide": "View slides",
    "Trình duyệt của bạn không hỗ trợ video.": "Your browser does not support video.",
    "Tải video hướng dẫn": "Download the tutorial video",
    "Video hướng dẫn tạo sơ đồ tư duy tự động": "Tutorial video on generating a mind map automatically",
    "Toàn màn hình để xem rõ hơn": "Use full screen for a clearer view",
    "Slide hướng dẫn - Tạo sơ đồ tư duy tự động": "Tutorial slides — Generate a mind map automatically",
    "Tạo sơ đồ tư duy tự động": "Generate a mind map automatically",
    "PHẦN MỀM HỖ TRỢ TÍNH LÃI SUẤT CHUYÊN DỤNG": "SPECIALIZED INTEREST RATE CALCULATOR",
    "Nghiệp vụ kỹ thuật số áp dụng trong ngành Kiểm sát nhân dân": "Digital professional tools for the People's Procuracy",
    "Phần mềm Tính Án phí & Lệ phí": "Court fee & levy calculator",
    "Phương pháp tính án phí, lệ phí và phí THADS": "Method for calculating court fees, charges and civil judgment enforcement fees",
    " → 50% mức án phí (khoản 2 Điều 6)": " → 50% of the fee level (clause 2, Article 6)",
    "Khoản 1 Điều 5": "clause 1, Article 5",
    "Khoản 2 Điều 5": "clause 2, Article 5",
    "Khoản 3 Điều 5": "clause 3, Article 5",
    "Điểm a khoản 1 Điều 5": "point a, clause 1, Article 5",
    "Điểm b khoản 1 Điều 5": "point b, clause 1, Article 5",
    "Điểm c khoản 1 Điều 5": "point c, clause 1, Article 5",
    "Điểm d khoản 1 Điều 5": "point d, clause 1, Article 5",
    "Điểm đ khoản 1 Điều 5": "point dd, clause 1, Article 5",
    "Vui lòng nhập giá trị tranh chấp hợp lệ.": "Enter a valid value in dispute.",
    "Vui lòng nhập số tiền, giá trị tài sản thực nhận lớn hơn 0.": "Enter a sum actually received that is greater than 0.",
    "Vui lòng nhập mức lương tối thiểu tháng theo vùng. Thông tư không ấn định con số này.": "Enter the monthly regional minimum wage. The circular does not set that figure.",
    "Vui lòng nhập số người và số ngày từ 1 trở lên.": "Enter a number of people and a number of days of at least 1.",
    "Vui lòng nhập số tiền phải nộp từ 0 trở lên.": "Enter a sum payable of 0 or more.",
    "Vui lòng nhập chi phí đã tính và số đã tạm ứng từ 0 trở lên.": "Enter the calculated cost and the advance already paid, each 0 or more.",
    "Chi phí thực tế không hợp lệ.": "The actual cost is not valid.",
    "Công cụ hỗ trợ nghiệp vụ Kiểm sát - Bản quyền nội bộ": "Procuracy professional support tool — for internal use",
    "Tính toán án phí (có giá ngạch)": "Calculate court fees (ad valorem)",
    "Án phí dân sự sơ thẩm": "First-instance civil court fee",
    "Án phí KDTM sơ thẩm": "First-instance commercial court fee",
    "Án phí Lao động sơ thẩm": "First-instance labour court fee",
    "Thuận tình ly hôn / Hòa giải thành trước khi mở phiên tòa": "Uncontested divorce / successful mediation before the hearing opens",
    "(chỉ chịu 50% án phí – Điều 27 NQ 326/2016)": "(only 50% of the fee is payable — Art. 27 of Resolution 326/2016; official wording in Vietnamese)",
    "Tính toán ngay": "Calculate now",
    "Biên lai tính phí chi tiết": "Detailed fee calculation",
    "Giá trị tranh chấp:": "Value in dispute:",
    "Công thức áp dụng:": "Formula applied:",
    "Án phí gốc:": "Base court fee:",
    "Giảm 50% (Điều 27 NQ 326/2016):": "50% reduction (Art. 27 of Resolution 326/2016):",
    "Tổng án phí phải nộp:": "Total court fee payable:",
    "* Áp dụng theo Nghị quyết 326/2016/UBTVQH14": "* Applied under Resolution 326/2016/UBTVQH14 (fee schedule kept in Vietnamese)",
    "Bảng Tra cứu đầy đủ (Nghị quyết 326)": "Full lookup table (Resolution 326 — official wording in Vietnamese)",
    "Ghi chú pháp lý": "Legal notes",
    "Chọn tệp": "Choose files",
    "Chọn tệp .docx": "Choose .docx files",
    "Sao chép": "Copy",
    "Đóng": "Close",
    "Lưu": "Save",
    "Dừng": "Stop",
    "Tải .md": "Download .md",
    "Tải .txt": "Download .txt",
    "Kết quả": "Results",
    "Tệp": "File",
    "Trạng thái": "Status",
    "Hướng dẫn": "Guide",
    "1. Chọn tệp": "1. Choose files",
    "2. Kết quả": "2. Results",
    "Xem trước": "Preview",
    "Chạy trên trình duyệt": "Runs in the browser",
    "Chạy trên trình duyệt, không gửi tệp đi": "Runs in the browser; files are not uploaded",
    "Nếu kho chưa có văn bản, tôi hỏi AI và dẫn trang chính thức đã kiểm.": "If the collection does not have the instrument, I ask the AI and give an official page that has been checked.",
    "Mở bản ghi": "Open the record",
    "Kết quả trong kho": "Results in the collection",
    "Đang hỏi AI…": "Asking the AI…",
    "Chưa có trong kho. Trang văn bản dưới đây đã được kiểm trên cổng chính thức.": "Not in the collection. The document page below was checked on an official portal.",
    "Chưa có trong kho. Chưa kiểm được trang văn bản cụ thể.": "Not in the collection. A specific document page could not be checked.",
    "Phần AI chỉ để tham khảo. Phần mềm không kiểm chứng nội dung điều luật do AI viết.": "The AI part is for reference only. The app does not verify statutory text written by the AI.",
    "Trang văn bản đã kiểm trên cổng chính thức:": "Document page checked on an official portal:",
    "Trang tìm kiếm Công báo (không phải trang văn bản):": "Official Gazette search page (not a document page):",
    "Tìm từ khóa này trên Công báo": "Search this keyword on the Official Gazette",
    "Công báo Chính phủ": "Official Gazette",
    "Luật Căn cước 26/2023/QH15 — Văn bản Chính phủ": "Law on Identity 26/2023/QH15 — Government documents portal",
    "Luật Căn cước 26/2023/QH15 — Công báo Chính phủ": "Law on Identity 26/2023/QH15 — Official Gazette",
    "Luật Bảo hiểm xã hội 41/2024/QH15 — Văn bản Chính phủ": "Law on Social Insurance 41/2024/QH15 — Government documents portal",
    "Luật Bảo hiểm xã hội 41/2024/QH15 — Công báo Chính phủ": "Law on Social Insurance 41/2024/QH15 — Official Gazette",
    "Cổng án lệ Tòa án nhân dân tối cao (trang chủ, chưa phải một án lệ cụ thể)": "Supreme People's Court precedent portal (home page, not a specific precedent)",
    "Đã hết lượt AI dùng chung (8 lượt mỗi phút, 40 lượt mỗi ngày). Bạn thử lại sau ít phút. Tra cứu trong kho vẫn dùng được.": "The shared AI allowance is used up (8 turns a minute, 40 a day). Please try again in a few minutes. Search in the collection still works.",
    "AI dùng chung đang bận. Bạn đợi khoảng một phút rồi hỏi lại.": "The shared AI is busy. Please wait about a minute and ask again.",
    "Không gọi được AI. Bạn thử lại sau.": "The AI could not be reached. Please try again later."
  };

  /* ---------- Dịch toàn bộ nội dung hiển thị (EN 100%) ---------- */
  var VN_RE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ]/;
  var PLACE_EN = {
    "Hà Nội": "Hanoi", "Cao Bằng": "Cao Bang", "Tuyên Quang": "Tuyen Quang",
    "Điện Biên": "Dien Bien", "Lai Châu": "Lai Chau", "Sơn La": "Son La",
    "Lào Cai": "Lao Cai", "Thái Nguyên": "Thai Nguyen", "Lạng Sơn": "Lang Son",
    "Quảng Ninh": "Quang Ninh", "Bắc Ninh": "Bac Ninh", "Phú Thọ": "Phu Tho",
    "Hải Phòng": "Hai Phong", "Hưng Yên": "Hung Yen", "Ninh Bình": "Ninh Binh",
    "Thanh Hóa": "Thanh Hoa", "Nghệ An": "Nghe An", "Hà Tĩnh": "Ha Tinh",
    "Quảng Trị": "Quang Tri", "Huế": "Hue", "Đà Nẵng": "Da Nang",
    "Quảng Ngãi": "Quang Ngai", "Gia Lai": "Gia Lai", "Khánh Hòa": "Khanh Hoa",
    "Đắk Lắk": "Dak Lak", "Đăk Lăk": "Dak Lak", "Lâm Đồng": "Lam Dong",
    "Đồng Nai": "Dong Nai", "Hồ Chí Minh": "Ho Chi Minh City",
    "Tây Ninh": "Tay Ninh", "Đồng Tháp": "Dong Thap", "Vĩnh Long": "Vinh Long",
    "An Giang": "An Giang", "Cần Thơ": "Can Tho", "Cà Mau": "Ca Mau"
  };
  var WORDS = {};
  var PHRASE_KEYS = [];
  var PHRASE_IDX = {};
  var applying = false;
  var packsLoaded = {};

  function addPhrases(map) {
    if (!map) return;
    var k, keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      k = keys[i];
      if (!k) continue;
      PHRASE[k] = map[k];
    }
    rebuildPhraseIndex();
  }

  function addWords(map) {
    if (!map) return;
    var k, keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      k = keys[i];
      WORDS[k] = map[k];
      WORDS[k.toLowerCase()] = map[k];
    }
  }

  function rebuildPhraseIndex() {
    var dk = Object.keys(VI);
    for (var si = 0; si < dk.length; si++) {
      var vk = dk[si];
      if (VI[vk] && EN[vk] && EN[vk] !== VI[vk]) {
        if (!PHRASE[VI[vk]]) PHRASE[VI[vk]] = EN[vk];
        var nv = norm(VI[vk]);
        if (nv && !PHRASE[nv]) PHRASE[nv] = EN[vk];
      }
    }
    var pk = Object.keys(PLACE_EN);
    for (var pi = 0; pi < pk.length; pi++) {
      if (!PHRASE[pk[pi]]) PHRASE[pk[pi]] = PLACE_EN[pk[pi]];
    }
    /* Viết tắt đứng riêng để abbrEn xử lý (bản dịch máy cũ kiểu «QĐ» → «decision making» làm hỏng CQĐT…) */
    var ak = Object.keys(ABBR_EN);
    for (var ai = 0; ai < ak.length; ai++) if (ak[ai] !== "CN" && ak[ai] !== "T7" && PHRASE[ak[ai]] != null) delete PHRASE[ak[ai]];
    var allk = Object.keys(PHRASE);
    for (var aj = 0; aj < allk.length; aj++) {
      var kk = allk[aj];
      if (abbrOnly(kk)) delete PHRASE[kk];
    }
    PHRASE_KEYS = Object.keys(PHRASE).sort(function (a, b) { return b.length - a.length; });
    PHRASE_IDX = {};
    for (var i = 0; i < PHRASE_KEYS.length; i++) {
      var k = PHRASE_KEYS[i];
      var c = k.charAt(0);
      if (!PHRASE_IDX[c]) PHRASE_IDX[c] = [];
      PHRASE_IDX[c].push(k);
    }
  }

  function i18nBase() {
    var scripts = document.getElementsByTagName("script");
    for (var i = 0; i < scripts.length; i++) {
      var src = scripts[i].src || "";
      if (src.indexOf("knks-i18n.js") !== -1) {
        return src.replace(/knks-i18n\.js(\?.*)?$/, "");
      }
    }
    try {
      var t = document.querySelector('script[src*="theme.js"]');
      if (t && t.src) return t.src.replace(/theme\.js(\?.*)?$/, "");
    } catch (e) {}
    return "";
  }

  function loadScript(src) {
    return new Promise(function (resolve) {
      if (packsLoaded[src]) { resolve(); return; }
      var el = document.createElement("script");
      el.src = src;
      el.async = false;
      el.onload = function () { packsLoaded[src] = 1; resolve(); };
      el.onerror = function () { resolve(); };
      (document.head || document.documentElement).appendChild(el);
    });
  }

  function packsForPath(path) {
    var list = ["i18n/pack-core.js"];
    if (/CoSoVanBanPhapLuat|TraCuuLinhVuc/.test(path)) list.push("i18n/pack-vbpl.js", "i18n/pack-vbpl-2026.js", "i18n/pack-vbpl-2026-lib.js", "i18n/pack-2026-12.js");
    if (/TraCuuLinhVuc/.test(path)) list.push("i18n/pack-tra-cuu.js");
    if (/TuDienThuatNgu/.test(path)) list.push("i18n/pack-tu-dien.js");
    if (/HuongDanSuDung/.test(path)) list.push("i18n/pack-huong-dan.js");
    if (/GocCaNhan/.test(path)) list.push("i18n/pack-ca-nhan.js");
    else if (/NghiepVuVanPhong/.test(path)) list.push("i18n/pack-vanphong.js");
    else if (/KiemSat|GiaiQuyetKnTc/.test(path)) {
      list.push("i18n/pack-kiemsat.js", "i18n/pack-2026-12.js", "i18n/pack-muc-moi.js");
      if (/KiemSatAnHs/.test(path)) list.push("i18n/pack-binh-luan.js");
    }
    else if (/\/Tool\/|\/Data\/|\/AnDanh\//.test(path) || /TinhTuoiThoiHan|HuongDan|Slide|SoanQd|TroLyAo|App_DS|App_tinh|FileRenamer|DocxToMd|PdfToMd|AnDanh/.test(path)) {
      list.push("i18n/pack-tools.js", "i18n/pack-2026-12.js");
    }
    list.push("i18n/pack-abbr.js", "i18n/pack-qd195.js");
    return list;
  }

  function loadPacks() {
    var base = i18nBase();
    var packs = packsForPath(location.pathname || "");
    var chain = Promise.resolve();
    packs.forEach(function (p) {
      chain = chain.then(function () { return loadScript(base + p); });
    });
    return chain.then(function () {
      if (global.__KNKS_PHRASE_QUEUE) {
        var q = global.__KNKS_PHRASE_QUEUE;
        global.__KNKS_PHRASE_QUEUE = [];
        for (var i = 0; i < q.length; i++) {
          if (q[i].abbrPhrases) addAbbrPhrases(q[i].abbrPhrases);
          else if (q[i].phrases) addPhrases(q[i].phrases);
          else if (q[i].words) addWords(q[i].words);
          else addPhrases(q[i]);
        }
      }
      rebuildPhraseIndex();
    });
  }

  function preserve(s) {
    var hold = [];
    function keep(m) {
      hold.push(m);
      return "\u0000" + (hold.length - 1) + "\u0000";
    }
    s = s.replace(/Thiên Phúc © 2026/g, keep);
    s = s.replace(/Thiên Phúc/g, keep);
    s = s.replace(/Tiếng Việt/g, keep);
    return { s: s, hold: hold };
  }
  function restore(s, hold) {
    return s.replace(/\u0000(\d+)\u0000/g, function (_, n) { return hold[+n]; });
  }

  function applyCase(src, en) {
    if (!en) return en;
    if (src === src.toUpperCase() && src !== src.toLowerCase()) return en.toUpperCase();
    if (src.charAt(0) === src.charAt(0).toUpperCase() && src.slice(1) === src.slice(1).toLowerCase()) {
      return en.charAt(0).toUpperCase() + en.slice(1);
    }
    return en;
  }

  function replaceByIndex(s, map, idx) {
    var out = "", i = 0, n = s.length;
    while (i < n) {
      var list = idx[s.charAt(i)];
      var hit = null;
      if (list) {
        for (var j = 0; j < list.length; j++) {
          var k = list[j];
          if (k.length <= n - i && s.substr(i, k.length) === k) { hit = k; break; }
        }
      }
      if (hit) {
        out += map[hit];
        i += hit.length;
      } else {
        out += s.charAt(i);
        i++;
      }
    }
    return out;
  }

  function replaceWords(s) {
    return s.replace(/[A-Za-zÀ-ỹĐđ]+/g, function (w) {
      if (!VN_RE.test(w)) return w;
      if (ABBR_EN[w] != null || ICON_EN[w] != null) return w;
      var low = w.toLowerCase();
      var en = WORDS[w] || WORDS[low];
      if (en == null) return w;
      return applyCase(w, en);
    });
  }

  function patternDates(s) {
    s = s.replace(/ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/gi, "$1/$2/$3");
    s = s.replace(/Ngày\s+(\d{1,2})\s+tháng\s+(\d{1,2})\s+năm\s+(\d{4})/g, "$1/$2/$3");
    s = s.replace(/ngày\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/gi, "$1/$2/$3");
    s = s.replace(/(\d{1,2})\s*giờ\s*(\d{1,2})\s*phút/gi, "$1:$2");
    s = s.replace(/(\d{1,2})\s*giờ/gi, "$1:00");
    s = s.replace(/\bThứ\s*hai\b/gi, "Monday");
    s = s.replace(/\bThứ\s*ba\b/gi, "Tuesday");
    s = s.replace(/\bThứ\s*tư\b/gi, "Wednesday");
    s = s.replace(/\bThứ\s*năm\b/gi, "Thursday");
    s = s.replace(/\bThứ\s*sáu\b/gi, "Friday");
    s = s.replace(/\bThứ\s*bảy\b/gi, "Saturday");
    s = s.replace(/\bChủ\s*nhật\b/gi, "Sunday");
    s = s.replace(/\bCN\b(?=\s*[,)])/g, "Sun");
    return s;
  }


  var DEACCENT_MAP = {"à":"a","á":"a","ả":"a","ã":"a","ạ":"a","ă":"a","ằ":"a","ắ":"a","ẳ":"a","ẵ":"a","ặ":"a","â":"a","ầ":"a","ấ":"a","ẩ":"a","ẫ":"a","ậ":"a","è":"e","é":"e","ẻ":"e","ẽ":"e","ẹ":"e","ê":"e","ề":"e","ế":"e","ể":"e","ễ":"e","ệ":"e","ì":"i","í":"i","ỉ":"i","ĩ":"i","ị":"i","ò":"o","ó":"o","ỏ":"o","õ":"o","ọ":"o","ô":"o","ồ":"o","ố":"o","ổ":"o","ỗ":"o","ộ":"o","ơ":"o","ờ":"o","ớ":"o","ở":"o","ỡ":"o","ợ":"o","ù":"u","ú":"u","ủ":"u","ũ":"u","ụ":"u","ư":"u","ừ":"u","ứ":"u","ử":"u","ữ":"u","ự":"u","ỳ":"y","ý":"y","ỷ":"y","ỹ":"y","ỵ":"y","đ":"d","À":"A","Á":"A","Ả":"A","Ã":"A","Ạ":"A","Ă":"A","Ằ":"A","Ắ":"A","Ẳ":"A","Ẵ":"A","Ặ":"A","Â":"A","Ầ":"A","Ấ":"A","Ẩ":"A","Ẫ":"A","Ậ":"A","È":"E","É":"E","Ẻ":"E","Ẽ":"E","Ẹ":"E","Ê":"E","Ề":"E","Ế":"E","Ể":"E","Ễ":"E","Ệ":"E","Ì":"I","Í":"I","Ỉ":"I","Ĩ":"I","Ị":"I","Ò":"O","Ó":"O","Ỏ":"O","Õ":"O","Ọ":"O","Ô":"O","Ồ":"O","Ố":"O","Ổ":"O","Ỗ":"O","Ộ":"O","Ơ":"O","Ờ":"O","Ớ":"O","Ở":"O","Ỡ":"O","Ợ":"O","Ù":"U","Ú":"U","Ủ":"U","Ũ":"U","Ụ":"U","Ư":"U","Ừ":"U","Ứ":"U","Ử":"U","Ữ":"U","Ự":"U","Ỳ":"Y","Ý":"Y","Ỷ":"Y","Ỹ":"Y","Ỵ":"Y","Đ":"D"};
  function deaccent(s) {
    return String(s).replace(/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ]/g, function (c) { return DEACCENT_MAP[c] || c; });
  }


  /* Số hiệu văn bản (NĐ-CP, NQ-HĐTP, QĐ-VKSTC…): giữ nguyên, chỉ bỏ dấu, không dịch từng chữ */
  var CODE_RE = /[0-9A-Za-zĐđ]+(?:[\/\-][0-9A-Za-zĐđ&]+)*\/[0-9A-Za-zĐđ&]+(?:[\/\-][0-9A-Za-zĐđ&]+)*/g;
  function protectCodes(s) {
    return s.replace(CODE_RE, function (m) { return /[ĐđA-Z]/.test(m) && /\d/.test(m) ? deaccent(m) : m; });
  }
  function exactPhrase(t) {
    var n = norm(t);
    if (!n) return n;
    if (ABBR_PHRASE[n] != null) return ABBR_PHRASE[n];
    if (!VN_RE.test(n)) return protectCodes(n);
    return PHRASE[n] || PLACE_EN[n] || null;
  }
  /* «03 ngày», «Còn 3 ngày», «Quá hạn 2 giờ»… */
  function countPhrase(n) {
    var m;
    if ((m = n.match(/^0*(\d+) ngày làm việc$/))) return m[1] + (m[1] === "1" ? " working day" : " working days");
    if ((m = n.match(/^0*(\d+) ngày$/))) return m[1] + (m[1] === "1" ? " day" : " days");
    if ((m = n.match(/^0*(\d+) giờ$/))) return m[1] + (m[1] === "1" ? " hour" : " hours");
    if ((m = n.match(/^0*(\d+) mốc$/))) return m[1] + (m[1] === "1" ? " milestone" : " milestones");
    if ((m = n.match(/^Còn 0*(\d+) (ngày làm việc|ngày|giờ)$/))) return m[1] + " " + ({ "ngày làm việc": "working day", "ngày": "day", "giờ": "hour" })[m[2]] + (m[1] === "1" ? "" : "s") + " left";
    if ((m = n.match(/^Quá hạn 0*(\d+) (ngày làm việc|ngày|giờ)$/))) return "Overdue by " + m[1] + " " + ({ "ngày làm việc": "working day", "ngày": "day", "giờ": "hour" })[m[2]] + (m[1] === "1" ? "" : "s");
    return null;
  }
  var SEP_RE = /( · | — | – | › | → | \| )/;
  /* Dịch theo mẫu và theo từng đoạn (nhóm · mảng, nhãn — giá trị…) trước khi rơi về dịch từng từ */
  function smartTranslate(n, depth) {
    if (depth > 3) return null;
    var hit = exactPhrase(n);
    if (hit != null) return hit;
    var m;
    if ((m = n.match(/^([^\s\wÀ-ỹĐđ“"(\[]+)\s*(.+)$/)) && VN_RE.test(m[2])) {
      var r0 = smartTranslate(m[2], depth + 1);
      if (r0 != null) return m[1] + " " + r0;
    }
    if ((m = n.match(/^\[([^\]]+)\] (.+)$/))) {
      var k0 = exactPhrase(m[1]), t0 = smartTranslate(m[2], depth + 1);
      if (k0 != null && t0 != null) return "[" + k0 + "] " + t0;
    }
    if ((m = n.match(/^(\d+) văn bản(.*)$/))) {
      var rest = m[2] ? smartTranslate(m[2].trim(), depth + 1) : "";
      if (rest == null) return null;
      return m[1] + (m[1] === "1" ? " document" : " documents") + (m[2] ? (/^\s/.test(m[2]) ? " " : "") + rest : "");
    }
    if ((m = countPhrase(n)) != null) return m;
    if ((m = n.match(/^(\d+) kết quả$/))) return m[1] + (m[1] === "1" ? " result" : " results");
    if ((m = n.match(/^Năm (\d{4})$/))) return "Year " + m[1];
    if ((m = n.match(/^Lọc: (“.*”|".*")$/))) return "Filter: " + m[1];
    if ((m = n.match(/^Không tìm thấy kết quả cho (“.*”|".*")\.?$/))) return "No results found for " + m[1] + ".";
    if ((m = n.match(/^Mẫu số (\S+)$/))) return "Form No. " + deaccent(m[1]);
    if ((m = n.match(/^Mẫu (\S+)$/))) return "Form " + deaccent(m[1]);
    if ((m = n.match(/^Án lệ số (\d+\/\d{4}\/AL)$/))) return "Precedent No. " + m[1];
    if ((m = n.match(/^Án lệ (\d+\/\d{4}\/AL)$/))) return "Precedent " + m[1];
    if ((m = n.match(/^(.*\S)\s*:\s*(.+)$/)) && m[1].length < 40 && !/[“"]/.test(m[1])) {
      var a = exactPhrase(m[1]);
      if (a != null) {
        var b = smartTranslate(m[2], depth + 1);
        if (b != null) return a + ": " + b;
      }
    }
    if (SEP_RE.test(n)) {
      var parts = n.split(SEP_RE), out = "";
      for (var i = 0; i < parts.length; i++) {
        if (i % 2) { out += parts[i]; continue; }
        var seg = parts[i].trim();
        if (!seg) { out += parts[i]; continue; }
        var tr = smartTranslate(seg, depth + 1);
        if (tr == null) return null;
        out += tr;
      }
      return out;
    }
    return null;
  }

  /* ---------- Chữ viết tắt tiếng Việt → tiếng Anh (chỉ chế độ EN) ----------
     Viết tắt không dấu (KN, TC, TTHS, BLTTHS, VKS, QĐ…) lọt qua VN_RE nên được xử lý riêng ở bước cuối.
     Số hiệu văn bản chính thức (02/2018/TTLT-VKSNDTC-…, 152/2026/NĐ-CP, …/QĐ-VKSTC), mã quy trình (HS-PT-01),
     URL, tên tệp được giữ nguyên (chỉ bỏ dấu Đ→D trong số hiệu như trước). */
  var ABBR_EN = {
    "KN": "complaint", "TC": "denunciation", "KN-TC": "complaints & denunciations", "KNTC": "complaints & denunciations",
    "KN-TC-KN": "complaints, denunciations & protests",
    "TTHS": "criminal procedure", "TTDS": "civil procedure", "TTHC": "administrative procedure",
    "BLTTHS": "Criminal Procedure Code", "BLTTDS": "Civil Procedure Code", "BLHS": "Criminal Code", "BLDS": "Civil Code",
    "BLLĐ": "Labour Code", "BLLD": "Labour Code", "LTTHC": "Law on Administrative Procedures",
    "HNGĐ": "marriage & family", "HNGD": "marriage & family", "DS-HNGĐ": "civil, marriage & family", "DS-HNGD": "civil, marriage & family",
    "KDTM": "business & commercial", "HĐTM": "commercial contract", "HĐLĐ": "labour contract",
    "VKS": "procuracy", "VKSND": "People's Procuracy", "VKSNDTC": "Supreme People's Procuracy", "VKSTC": "Supreme People's Procuracy",
    "VKSQS": "Military Procuracy", "KSND": "people's procuracy", "VKSCC": "High People's Procuracy",
    "TAND": "People's Court", "TANDTC": "Supreme People's Court", "TANDCC": "High People's Court", "TA": "court", "TAQS": "Military Court",
    "HĐXX": "trial panel", "HDXX": "trial panel", "HĐTP": "Council of Judges", "HDTP": "Council of Judges",
    "KSV": "procurator", "KTV": "procuracy inspector", "ĐTV": "investigator", "DTV": "investigator", "CHV": "enforcement officer",
    "VT": "Chief Procurator", "PVT": "Deputy Chief Procurator", "PTT": "deputy head", "LĐ": "leadership",
    "CQĐT": "investigating agency", "CQDT": "investigating agency", "CQTHTT": "procedure-conducting agency",
    "CQTHADS": "civil judgment enforcement agency", "CQTHAHS": "criminal judgment execution agency",
    "THA": "judgment enforcement", "THADS": "civil judgment enforcement", "THAHS": "criminal judgment execution",
    "THAHC": "administrative judgment enforcement", "KSTHA": "supervision of judgment enforcement",
    "THQCT": "exercise of the right to prosecute", "VAHS": "criminal case", "HSVA": "case file", "HSKS": "supervision file",
    "KS": "supervision", "KSĐT": "investigation supervision", "KSDT": "investigation supervision", "KSXX": "trial supervision",
    "KSXXHS": "criminal trial supervision", "TTKS": "direct supervision",
    "XX": "trial", "XXPT": "appellate trial", "XXGĐT": "cassation trial", "PT": "appeal", "ST": "first instance",
    "GĐT": "cassation", "GDT": "cassation", "ĐT": "investigation", "DT": "investigation", "ĐTBS": "additional investigation",
    "TĐC": "suspension", "KLĐT": "investigation conclusion", "KLDT": "investigation conclusion",
    "KNKT": "recommendation for prosecution", "RKN": "lessons learned", "TBRKN": "lessons-learned notice",
    "GQ": "resolution", "LV": "working days", "HL": "effective",
    "QĐ": "decision", "QD": "decision", "NĐ": "decree", "TT": "circular", "TTLT": "joint circular", "NQ": "resolution",
    "HD": "guidance", "CV": "official letter", "QC": "regulation", "KH": "plan", "KL": "conclusion", "BC": "report",
    "BB": "record", "TB": "notice", "CT": "directive", "PL": "appendix", "VB": "document", "VBHN": "consolidated text",
    "VBQPPL": "legal normative document", "QPPL": "legal normative", "VBPL": "legal document", "CSDL": "database",
    "TVPL": "Thu Vien Phap Luat", "TTĐT": "e-information", "TTDT": "e-information",
    "HS": "criminal", "DS": "civil", "HC": "administrative", "KT": "prosecution",
    "QĐHC": "administrative decision", "HVHC": "administrative act",
    "UBND": "People's Committee", "HĐND": "People's Council", "UBTVQH": "NA Standing Committee", "QH": "National Assembly",
    "BCA": "Ministry of Public Security", "BTP": "Ministry of Justice", "BQP": "Ministry of National Defence", "BTC": "Ministry of Finance",
    "BNG": "Ministry of Foreign Affairs", "CA": "police", "CAND": "People's Public Security", "CSGT": "traffic police",
    "CSĐT": "criminal police investigation", "CSDT": "criminal police investigation", "ANĐT": "security investigation", "ANDT": "security investigation",
    "CBCC": "civil servants", "TCCB": "personnel", "CNTT": "IT", "TĐKT": "emulation & commendation", "XDCB": "capital construction",
    "TSC": "public assets", "TSCĐ": "fixed assets", "PCCC": "fire safety", "ATTT": "information security", "BMNN": "state secrets",
    "PCTN": "anti-corruption", "PCTNLPTC": "anti-corruption, waste & negativity", "PBGDPL": "legal education & dissemination",
    "LLCT": "political theory", "QP-AN": "defence & security", "CĐS": "digital transformation", "ĐHKS": "Procuracy University",
    "KHKS": "Procuratorial Science", "BCĐ": "steering committee", "ĐVHC": "administrative unit", "TMCP": "joint-stock commercial",
    "CCCD": "citizen ID", "CMND": "ID card", "SĐT": "phone number", "SDT": "phone number", "STK": "account number", "MST": "tax code",
    "GCN": "certificate", "QSDĐ": "land use rights", "QSDD": "land use rights", "GCNQSDĐ": "land use right certificate",
    "GCNQSDD": "land use right certificate", "BĐS": "real estate", "ĐKDN": "business registration", "HTX": "cooperative",
    "DN": "enterprise", "BHXH": "social insurance", "NSNN": "state budget", "DTTS": "ethnic minority", "NCTN": "juvenile",
    "BPNC": "preventive measures", "BPĐT": "investigative measures", "BPKCTT": "interim emergency measures",
    "BPXLHC": "administrative handling measures", "XLHC": "administrative handling", "BP": "measure", "VPHC": "administrative violations",
    "XLVPHC": "handling of administrative violations", "BPXLCH": "diversion measures", "XLCH": "diversion",
    "NLCTXH": "social worker", "CSSC": "compulsory rehabilitation facility",
    "ĐG": "auction", "TĐG": "price appraisal", "ĐGTS": "property auction", "XM": "verification", "CC": "coercive enforcement",
    "HĐ": "contract", "TS": "property", "TK": "bank account", "ĐK": "conditions", "VNĐ": "VND", "NT": "serious",
    "TG": "custody", "TGTG": "custody & temporary detention", "TG-TG": "custody & temporary detention", "TGTGQ": "custody, temporary detention & management",
    "VP": "office", "TP": "city", "TPCT": "Can Tho City", "TPHCM": "Ho Chi Minh City", "STT": "No.", "XHCN": "socialist",
    "VD": "e.g.", "MH": "screen", "THPT": "high school", "HSMT": "bidding documents", "HCST": "first-instance administrative",
    "CN": "Sun", "T7": "Sat", "TL": "by order", "VA": "case", "CHA": "sentence serving",
    "BMTKNV": "professional statistics forms", "BMHS": "criminal statistics forms", "BA": "judgment", "PCT": "Vice Chairman", "AL": "precedent", "CĐ": "topic"
  };
  /* Chữ trên ô biểu tượng đầu trang (2–3 ký tự) */
  var ICON_EN = { "KN": "CD", "HS": "CJ", "DS": "CE", "AD": "CIV", "AH": "CRM", "VP": "OF", "VB": "DB", "QĐ": "DC", "QD": "DC" };
  var LAW_EN = {
    "KN": "Law on Complaints", "TC": "Law on Denunciations", "TCN": "Law on Denunciations", "TTHC": "Law on Administrative Procedures",
    "HNGĐ": "Law on Marriage and Family", "HNGD": "Law on Marriage and Family", "ĐGTS": "Law on Property Auction",
    "ATTT": "Law on Cyberinformation Security", "VPHC": "Law on Handling Administrative Violations", "XLVPHC": "Law on Handling Administrative Violations",
    "THADS": "Law on Enforcement of Civil Judgments", "THAHS": "Law on Execution of Criminal Judgments", "TTHS": "Criminal Procedure Code",
    "TTDS": "Civil Procedure Code", "TCCQĐTHS": "Law on Organization of Criminal Investigation Agencies"
  };
  var DOC_EN = { "QĐ": "Decision", "QD": "Decision", "NĐ": "Decree", "ND": "Decree", "TT": "Circular", "TTLT": "Joint Circular",
    "NQ": "Resolution", "HD": "Guidance", "CV": "Official Letter", "CT": "Directive", "QC": "Regulation", "KH": "Plan",
    "BC": "Report", "TB": "Notice", "QĐHC": "Administrative decision" };
  var AB_L = "(^|[^A-Za-z0-9À-ỹĐđ_])", AB_R = "(?=$|[^A-Za-z0-9À-ỹĐđ_])";
  /* Bản dịch tay cho chuỗi có viết tắt (i18n/pack-abbr.js) — ưu tiên trước PHRASE dịch máy */
  var ABBR_PHRASE = {};
  function addAbbrPhrases(map) {
    if (!map) return;
    var ks = Object.keys(map);
    for (var i = 0; i < ks.length; i++) ABBR_PHRASE[norm(ks[i])] = map[ks[i]];
  }
  var ABBR_KEYS = Object.keys(ABBR_EN).sort(function (a, b) { return b.length - a.length; });
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  var ABBR_ALT = ABBR_KEYS.map(reEsc).join("|");
  var ABBR_TEST = new RegExp(AB_L + "(" + ABBR_ALT + "|PL\\d{2})" + AB_R);
  var ABBR_TOKEN_RE = new RegExp(AB_L + "(" + ABBR_ALT + ")" + AB_R, "g");
  var HOLD_RES = [
    /https?:\/\/[^\s)»"'<>]+/g,
    /[\w.+-]+@[\w-]+\.[\w.]+/g,
    /\b(?:[0-9A-F]{2}:){3,}[0-9A-F]{2}\b/g,
    /[0-9A-Za-zĐđ.…]*\d[0-9A-Za-zĐđ.…]*(?:[\/\-][0-9A-Za-zĐđ&.…]+)*\/[0-9A-Za-zĐđ&.…]+(?:[\/\-][0-9A-Za-zĐđ&.…]+)*/g,
    /\/[A-ZĐ][A-ZĐ0-9]*(?:-[A-ZĐ0-9…]+)+/g,
    /\b[A-ZĐ]{1,6}(?:-[A-ZĐ]{1,6})*-\d{1,3}\b/g,
    /[^\s"«»()]+\.(?:pdf|htm|html|docx?|xlsx?|txt|zip|apk|exe|md|json|png|jpe?g)\b/gi,
    /\b(?:Chương|Chuong|Chapter)\s+[IVXLCDM]+\b/gi
  ];
  /* \b của JS không nhận Đ/Í… là chữ: đổi \b đầu mẫu thành nhóm tiền tố, các \b khác thành lookahead (không dùng lookbehind cho Safari cũ) */
  /* Trang kiểm sát án / thống kê: «KN» là kháng nghị (protest); trang KN-TC: khiếu nại (complaint) */
  var KN_PROTEST = false, SRC_HAS_KHANG_NGHI = false, THA_CRIM = false;
  try { KN_PROTEST = /KiemSatAnHs|KiemSatAnDs|NghiepVuVanPhong/.test(location.pathname || ""); THA_CRIM = /KiemSatThahs/.test(location.pathname || ""); } catch (e) {}
  function abbrRule(src, fn) {
    var lead = src.indexOf("\\b") === 0;
    if (lead) src = AB_L + src.slice(2);
    src = src.split("\\b").join(AB_R);
    return [new RegExp(src, "g"), fn, lead];
  }
  function lawName(k) { return LAW_EN[k] || null; }
  var ABBR_RULES = [
    abbrRule("\\bVKSND\\s+(?:TC|tối cao|Tối cao|Supreme)\\b", function () { return "Supreme People's Procuracy"; }),
    abbrRule("\\bTAND\\s+(?:TC|tối cao|Tối cao|Supreme)\\b", function () { return "Supreme People's Court"; }),
    abbrRule("\\bVKSND\\s+(?:TP\\.?\\s*(?:Cần Thơ|Can Tho)(?: City)?|TPCT)\\b", function () { return "Can Tho City People's Procuracy"; }),
    abbrRule("\\bVKSND\\s+(?:TP\\.?|thành phố)\\s*(?:Đồng Nai|Dong Nai)(?: City)?\\b", function () { return "Dong Nai City People's Procuracy"; }),
    abbrRule("\\bTP\\.?\\s*(?:Hồ Chí Minh|Ho Chi Minh)(?: City)?\\b", function () { return "Ho Chi Minh City"; }),
    abbrRule("\\bTP\\.?\\s*(?:Cần Thơ|Can Tho)(?: City)?\\b", function () { return "Can Tho City"; }),
    abbrRule("\\bTP\\.?\\s+([A-Z][a-z]+(?: [A-Z][a-z]+)?)\\b", function (m, a) { return a + " City"; }),
    abbrRule("\\b(KN-TC|KN|TC)\\s+(TTHS|TTDS|TTHC)\\b", function (m, a, b) {
      var p = { "TTHS": "criminal procedure", "TTDS": "civil procedure", "TTHC": "administrative procedure" }[b];
      return p + " " + (a === "KN" ? "complaint" : a === "TC" ? "denunciation" : "complaints & denunciations");
    }),
    abbrRule("\\bKN(?=\\s+(?:phúc thẩm|giám đốc thẩm|tái thẩm|GĐT|GDT|PT|appeal|appellate|cassation|reopening)\\b)", function () { return "protest"; }),
    abbrRule("\\b(?:KS|Kiểm sát|Supervision of|Control of|Supervising|Procuracy of)\\s+(KN-TC|KNTC)\\b", function () { return "supervision of complaints & denunciations"; }),
    abbrRule("\\b(KN|TC)\\s+(?:hành chính|administrative|Administrative)\\b", function (m, a) { return "administrative " + (a === "KN" ? "complaint" : "denunciation"); }),
    abbrRule("\\b(?:Administrative|administrative)\\s+(KN|TC)\\b", function (m, a) { return "administrative " + (a === "KN" ? "complaint" : "denunciation"); }),
    abbrRule("\\bKN\\s+(?:kỷ luật|disciplinary)\\s+CBCC\\b", function () { return "disciplinary complaint by a civil servant"; }),
    abbrRule("\\b(?:Bộ luật|Code of|Code)\\s+(TTHS|TTDS)\\b", function (m, a) { return lawName(a); }),
    abbrRule("\\b(?:Luật|Law on|Law of|Law)\\s+(KN|TC|TTHC|HNGĐ|HNGD|ĐGTS|ATTT|VPHC|XLVPHC|THADS|THAHS)\\b", function (m, a) { return lawName(a); }),
    abbrRule("\\b(KN|TC|TTHC|HNGĐ|HNGD|ĐGTS|ATTT|VPHC|XLVPHC|THADS|THAHS)\\s+(?:Law|law)\\b", function (m, a) { return lawName(a); }),
    abbrRule("\\b(?:KS|Supervision|supervision)\\s+(THAHS|THADS|THAHC|THA|DS|HS|HC|TG-TG|TGTG|GQ|KN|TC)\\b", function (m, a) {
      var x = { "DS": "civil cases", "HS": "criminal cases", "HC": "administrative cases", "KN": "complaints", "TC": "denunciations", "GQ": "resolution" }[a] || ABBR_EN[a];
      return "supervision of " + x;
    }),
    abbrRule("\\b(?:BA|Judgment|judgment)\\s+(DS|HS|HC)\\b", function (m, a) { return ({ "DS": "civil", "HS": "criminal", "HC": "administrative" })[a] + " judgment"; }),
    abbrRule("\\bLệnh\\s+(TG-TG)\\b", function () { return "custody/detention order"; }),
    abbrRule("\\b(VT)\\s*\\/\\s*PVT\\b", function () { return "Chief/Deputy Chief Procurator"; }),
    abbrRule("(Lưu|Archived?|Saved?|Storage|Keep|Kept)\\s*:\\s*VT\\b", function (m, a) { return a + ": Archives"; }),
    abbrRule("\\bKT\\.\\s*", function () { return "P.P. "; }),
    abbrRule("\\b(?:mới|newly|new)\\s+KT\\b", function () { return "newly prosecuted"; }),
    abbrRule("\\b(Ít|ít|Less|less|Little|little|Minor|minor)\\s+NT\\b", function (m, a) { return (/^[A-ZÍ]/.test(a) ? "Less" : "less") + " serious"; }),
    abbrRule("\\b(rất|Rất|very|Very)\\s+NT\\b", function (m, a) { return (/^[A-ZR]/.test(a) ? "Very" : "very") + " serious"; }),
    abbrRule("(đặc biệt|Đặc biệt|especially|Especially|particularly|Particularly|special|Special|exceptionally|Exceptionally)\\s+NT\\b", function (m, a) { return (/^[A-ZĐ]/.test(a) ? "Particularly" : "particularly") + " serious"; }),
    abbrRule("\\bKH\\s*&\\s*CN\\b", function () { return "science & technology"; }),
    abbrRule("\\b(?:XX)?(GĐT|GDT)\\s*([\\/,])\\s*TT\\b", function (m, a, sep) { return (/^XX/.test(m) ? "cassation/reopening trial" : "cassation" + (sep === "," ? ", " : "/") + "reopening"); }),
    abbrRule("\\bĐT\\s*\\/\\s*XX\\b", function () { return "investigation/trial"; }),
    abbrRule("\\bPL(\\d{2})\\b", function (m, a) { return "Appendix " + a; }),
    abbrRule("\\b(\\d+)\\s+PL\\b", function (m, a) { return a + " appendices"; }),
    abbrRule("\\b(?:ngày|Ngày|days?|Days?|dates?|Dates?|day|Day)\\s+LV\\b", function (m) { return (/^[NDA-Z]/.test(m) ? "Working days" : "working days"); }),
    abbrRule("\\b(?:hạn|Hạn|deadline|Deadline|time limit|Time limit|limit|Limit|term|Term)\\s+(?:for\\s+|of\\s+)?GQ\\b", function (m) { return (/^[A-ZH]/.test(m) ? "Resolution deadline" : "resolution deadline"); }),
    abbrRule("\\bGQ\\s+(?:deadline|time limit|term)\\b", function () { return "resolution deadline"; }),
    abbrRule("\\b(?:hết|out of|expired?|expiry of|no longer)\\s+HL\\b", function () { return "expired"; }),
    abbrRule("\\b(QĐHC|QĐ|QD|NĐ|ND|TTLT|TT|NQ|HD|CV|CT|QC|KH|BC|TB)\\s+(số\\s+|No\\.\\s*)?(?=\\d|\\u0001)", function (m, a, no) { return DOC_EN[a] + " " + (no ? "No. " : ""); }),
    abbrRule("\\b(QĐ|QD)\\s+(?=KS|[A-Z]{2,}\\b)", function () { return "Decision "; })
  ];
  function abbrCase(rep, before, upper) {
    if (!rep) return rep;
    if (upper) return rep.toUpperCase();
    if (/(^\s*|[.!?•·—–|:;\n]\s+|^\s*[\-–•·(\[«“"]\s*)$/.test(before) && /^[a-z]/.test(rep)) return rep.charAt(0).toUpperCase() + rep.slice(1);
    return rep;
  }
  function abbrEn(s) {
    if (s == null) return s;
    var str = String(s);
    if (!ABBR_TEST.test(str)) return str;
    var hold = [];
    function keep(m) { hold.push(/[ĐđA-Z]/.test(m) && /\d/.test(m) ? deaccent(m) : m); return "\u0001" + (hold.length - 1) + "\u0002"; }
    for (var h = 0; h < HOLD_RES.length; h++) str = str.replace(HOLD_RES[h], keep);
    var rest = str.replace(ABBR_TOKEN_RE, "$1").replace(/\u0001\d+\u0002/g, "").replace(/[^A-Za-zÀ-ỹĐđ]/g, "");
    var whole = rest.length > 6 && rest === rest.toUpperCase() && rest !== rest.toLowerCase();
    for (var r = 0; r < ABBR_RULES.length; r++) {
      var rule = ABBR_RULES[r];
      str = str.replace(rule[0], function () {
        var args = Array.prototype.slice.call(arguments);
        var full = args[args.length - 1], off = args[args.length - 2];
        var pre = "";
        if (rule[2]) {
          pre = args[1] || "";
          args.splice(1, 1);
          args[0] = args[0].slice(pre.length);
          off += pre.length;
        }
        return pre + abbrCase(rule[1].apply(null, args), full.slice(0, off), whole);
      });
    }
    str = str.replace(ABBR_TOKEN_RE, function (m, pre, tok, off, full) {
      var rep = (tok === "KN" && KN_PROTEST && !SRC_HAS_KHANG_NGHI) ? "protest" : (tok === "THA" && THA_CRIM) ? "judgment execution" : ABBR_EN[tok];
      if (rep == null) return m;
      return pre + abbrCase(rep, full.slice(0, off + pre.length), whole);
    });
    return str.replace(/\u0001(\d+)\u0002/g, function (_, n) { return hold[+n]; });
  }
  function hasAbbr(s) { return s != null && ABBR_TEST.test(String(s)); }
  /* Chuỗi chỉ gồm viết tắt, số hiệu, số và dấu câu (vd «TTLT 02/2018 · QĐ 50», «KS KN-TC») */
  function abbrOnly(s) {
    var t = String(s);
    if (!ABBR_TEST.test(t)) return false;
    for (var h = 0; h < HOLD_RES.length; h++) t = t.replace(HOLD_RES[h], " ");
    t = t.replace(ABBR_TOKEN_RE, "$1 ").replace(/\bPL\d{2}\b/g, " ");
    return !/[A-Za-zÀ-ỹĐđ]/.test(t);
  }

  function translate(s) {
    if (s == null) return s;
    var raw = String(s);
    var na = norm(raw);
    SRC_HAS_KHANG_NGHI = /kháng nghị|khiếu nại|tố cáo|(^|[^A-Za-zÀ-ỹĐđ])(TC|KN-TC|KNTC)([^A-Za-zÀ-ỹĐđ]|$)/i.test(raw);
    if (na && ABBR_PHRASE[na] != null) return raw.match(/^\s*/)[0] + abbrEn(ABBR_PHRASE[na]) + raw.match(/\s*$/)[0];
    /* Tên tệp (…/TB rut KN … DS.pdf) là định danh: chỉ bỏ dấu, không dịch */
    if (/^[^\n\/]{1,200}\.(?:pdf|htm|html|docx?|xlsx?|txt|zip)$/i.test(na)) return deaccent(raw);
    if (abbrOnly(raw)) return abbrEn(raw);
    var cp = na && countPhrase(na);
    if (cp) return raw.match(/^\s*/)[0] + cp + raw.match(/\s*$/)[0];
    if (!VN_RE.test(raw)) {
      if (!hasAbbr(raw)) return raw;
      var n0 = norm(raw);
      if (PHRASE[n0]) {
        return raw.match(/^\s*/)[0] + abbrEn(PHRASE[n0]) + raw.match(/\s*$/)[0];
      }
      return abbrEn(raw);
    }
    return abbrEn(translateCore(raw)).replace(/(\d)\/\/(?=[A-Z])/g, "$1/");
  }

  function translateCore(raw) {
    if (/\S\s*\n\s*\S/.test(raw) && !PHRASE[norm(raw)] && smartTranslate(norm(raw), 0) == null) {
      return raw.split(/(\n+)/).map(function (part, i) { return i % 2 ? part : translate(part); }).join("");
    }
    var pr = preserve(raw);
    var text = pr.s;
    if (!VN_RE.test(text)) return restore(text, pr.hold);
    var n = norm(text);
    if (PHRASE[n]) return restore(PHRASE[n], pr.hold);
    if (PHRASE[text]) return restore(PHRASE[text], pr.hold);
    var pl = PLACE_EN[text] || PLACE_EN[n];
    if (pl) return restore(pl, pr.hold);
    var smart = smartTranslate(n, 0);
    if (smart != null) {
      var lead = text.match(/^\s*/)[0], trail = text.match(/\s*$/)[0];
      return restore(lead + smart + trail, pr.hold);
    }
    text = protectCodes(text);
    text = patternDates(text);
    text = replaceByIndex(text, PLACE_EN, (function () {
      var idx = {}, keys = Object.keys(PLACE_EN).sort(function (a, b) { return b.length - a.length; });
      for (var i = 0; i < keys.length; i++) {
        var c = keys[i].charAt(0);
        (idx[c] = idx[c] || []).push(keys[i]);
      }
      return idx;
    })());
    if (PHRASE_KEYS.length) text = replaceByIndex(text, PHRASE, PHRASE_IDX);
    text = replaceWords(text);
    if (VN_RE.test(text)) text = deaccent(text);
    return restore(text, pr.hold);
  }

  function skipTranslate(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || !el.closest) return true;
    if (el.closest("script,style,noscript,textarea,input,svg,[data-no-i18n],[translate='no'],[data-knks-lang]")) return true;
    return false;
  }

  function translateNode(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      if (skipTranslate(node)) return;
      if (node._knksOrig == null) node._knksOrig = node.nodeValue;
      var orig = node._knksOrig;
      if (!isEn()) {
        if (node.nodeValue !== orig) node.nodeValue = orig;
        return;
      }
      var pe = node.parentElement;
      var next = (pe && pe.classList && pe.classList.contains("hdr-icon") && ICON_EN[norm(orig)]) ? ICON_EN[norm(orig)] : translate(orig);
      node._knksTranslated = next;
      if (node.nodeValue !== next) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== 1) return;
    if (skipTranslate(node) && node.tagName !== "INPUT" && node.tagName !== "TEXTAREA") return;
    var attrs = ["placeholder", "title", "aria-label", "alt", "content"];
    if (node.tagName === "META" && (node.getAttribute("name") === "description" || node.getAttribute("property") === "og:description")) {
      attrs.push("content");
    }
    for (var i = 0; i < attrs.length; i++) {
      var a = attrs[i];
      if (!node.getAttribute) continue;
      if (node.hasAttribute("data-i18n-" + (a === "placeholder" ? "placeholder" : a === "title" ? "title" : a === "aria-label" ? "aria" : a === "alt" ? "alt" : "x"))) continue;
      var cur = node.getAttribute(a);
      if (cur == null) continue;
      var flag = "data-knks-orig-" + a;
      if (!node.hasAttribute(flag)) node.setAttribute(flag, cur);
      var o = node.getAttribute(flag);
      node.setAttribute(a, isEn() ? translate(o) : o);
    }
    if (node.tagName === "OPTION") {
      /* value often equals label; keep value, translate text via text nodes */
    }
  }

  function translateTree(root) {
    var box = root || document;
    if (!box) return;
    if (box.nodeType === 3) { translateNode(box); return; }
    if (box.querySelectorAll) {
      var withAttr = box.querySelectorAll("[placeholder],[title],[aria-label],[alt]");
      for (var i = 0; i < withAttr.length; i++) translateNode(withAttr[i]);
      var md = box.querySelectorAll ? box.querySelectorAll('meta[name="description"]') : [];
      for (var m = 0; m < md.length; m++) translateNode(md[m]);
    }
    if (!box.createTreeWalker && !document.createTreeWalker) return;
    var walker = document.createTreeWalker(box === document ? document.body || box : box, NodeFilter.SHOW_TEXT, null, false);
    var n;
    while ((n = walker.nextNode())) translateNode(n);
  }

  function wrapDialogs() {
    if (wrapDialogs._done) return;
    wrapDialogs._done = 1;
    ["alert", "confirm", "prompt"].forEach(function (name) {
      var orig = global[name];
      if (typeof orig !== "function") return;
      global[name] = function (msg, def) {
        var m = isEn() ? translate(String(msg == null ? "" : msg)) : msg;
        if (name === "prompt") return orig.call(global, m, def);
        return orig.call(global, m);
      };
    });
  }

  rebuildPhraseIndex();


  var PAGE_TITLE = {
    "index.html": "app.title",
    "": "app.title",
    "cai-dat.html": "install.title",
    "privacy.html": "privacy.title",
    "offline.html": "offline.title",
    "hoi-dap.html": "hdqa.title",
    "AnDanh/index.html": "andanh.title",
    "Tool/AnDanh/index.html": "andanh.title",
    "Tool/FileRenamer/index.html": "renamer.title",
    "Tool/DocxToMd/index.html": "docx.title",
    "Tool/PdfToMd/index.html": "pdf.title",
    "Tool/ScanPdfWord/index.html": "scan.title",
    "Tool/BienBanHop/index.html": "stt.title",
    "Tool/SoSanhVanBan/index.html": "cmp.title",
    "Tool/TraCuuLinhVuc/index.html": "tc.title",
    "Tool/TuDienThuatNgu/index.html": "td.title",
    "Tool/GocCaNhan/index.html": "cn.title",
    "Tool/HuongDanSuDung/index.html": "hdsd.title",
    "Tool/TroLyAoKiemSat/index.html": "troly.title",
    "Tool/SoanQdPhanCong/index.html": "soanqd.title",
    "Data/TinhTuoiThoiHan.html": "tuoi.title",
    "Data/HuongDan.html": "hd.title",
    "Data/TaoSoDo.html": "mm.title",
    "Tool/App_tinh_lai_suat/index.html": "lai.title",
    "Tool/App_DS/index.html": "anphi.title",
    "Tool/KiemSatAnHs/index.html": "ks.anhs.title",
    "Tool/KiemSatAnDs/index.html": "ks.ands.title",
    "Tool/KiemSatThads/index.html": "ks.thads.title",
    "Tool/KiemSatThahs/index.html": "ks.thahs.title",
    "Tool/GiaiQuyetKnTc/index.html": "ks.kntc.title",
    "Tool/CoSoVanBanPhapLuat/index.html": "ks.vbpl.title",
    "Tool/NghiepVuVanPhong/index.html": "ks.vp.title"
  };
  add("ks.anhs.title", "Kỹ năng kiểm sát án hình sự — Kỹ năng Kiểm sát", "Supervision of criminal cases — Prosecutorial Skills");
  add("ks.ands.title", "Kỹ năng kiểm sát án dân sự, án KDTM, Hành chính, Lao động và các việc khác — Kỹ năng Kiểm sát", "Skills for supervising civil, commercial, administrative and labour cases and other matters — Prosecutorial Skills");
  add("ks.thads.title", "Kiểm sát thi hành án dân sự, hành chính — Kỹ năng Kiểm sát", "Supervision of civil and administrative judgment enforcement — Prosecutorial Skills");
  add("ks.thahs.title", "Kỹ năng kiểm sát thi hành án hình sự — Kỹ năng Kiểm sát", "Supervision of criminal judgment execution — Prosecutorial Skills");
  add("ks.kntc.title", "Kỹ năng giải quyết khiếu nại, tố cáo — Kỹ năng Kiểm sát", "Settlement of complaints & denunciations — Prosecutorial Skills");
  add("ks.vbpl.title", "Cơ sở dữ liệu văn bản pháp luật — Kỹ năng Kiểm sát", "Legal Database — procuratorial Skills");
  add("ks.vp.title", "Kỹ năng nghiệp vụ văn phòng — Kỹ năng Kiểm sát", "Office professional skills — Prosecutorial Skills");

  var LAW_NOTE_RE = /(KiemSat|GiaiQuyetKnTc|CoSoVanBanPhapLuat|NghiepVuVanPhong|App_tinh_lai_suat|App_DS|TinhTuoiThoiHan)/i;

  /* Cài ứng dụng */
  add("install.android", "Điện thoại Android", "Android phones");
  add("install.dlBtn", "⬇ Tải ứng dụng Android (APK · 2,5 MB)", "⬇ Download the Android app (APK · 2.5 MB)");
  add("install.ver", "Phiên bản 1.0.0 · Android 7.0 trở lên", "Version 1.0.0 · Android 7.0 or later");
  add("install.a1.html", "Bấm nút <strong>Tải ứng dụng Android</strong> ở trên. Nếu đang mở trong <strong>Zalo</strong>, bấm dấu <strong>⋯</strong> (góc trên) → <strong>Mở bằng trình duyệt</strong> rồi bấm lại nút tải.", "Tap <strong>Download the Android app</strong> above. If you opened this in <strong>Zalo</strong>, tap <strong>⋯</strong> (top corner) → <strong>Open in browser</strong>, then tap the download button again.");
  add("install.a2.html", "Tải xong, bấm vào thông báo <strong>KyNangKiemSat-1.0.0.apk</strong> (hoặc mở ứng dụng <strong>Tệp / Quản lý tệp → Tải xuống</strong>).", "After the download, tap the <strong>KyNangKiemSat-1.0.0.apk</strong> notification (or open <strong>Files / File Manager → Downloads</strong>).");
  add("install.a3.html", "Nếu máy báo <em>«Vì lý do bảo mật, điện thoại không được phép cài ứng dụng không rõ nguồn»</em>: bấm <strong>Cài đặt</strong> → bật <strong>Cho phép từ nguồn này</strong> → quay lại.", "If the phone says <em>“For security reasons, your phone is not allowed to install unknown apps”</em>: tap <strong>Settings</strong> → turn on <strong>Allow from this source</strong> → go back.");
  add("install.a4.html", "Bấm <strong>Cài đặt</strong>. Nếu Google Play Protect cảnh báo «ứng dụng chưa được xác minh / không rõ»: bấm <strong>Thông tin chi tiết</strong> → <strong>Vẫn cài đặt</strong> (ứng dụng chưa phát hành qua cửa hàng nên Google chưa biết).", "Tap <strong>Install</strong>. If Google Play Protect warns that the app is “not verified / unknown”: tap <strong>More details</strong> → <strong>Install anyway</strong> (the app is not yet on the Play Store, so Google does not recognize it).");
  add("install.a5.html", "Bấm <strong>Mở</strong>. Biểu tượng <strong>KN Kiểm sát</strong> xuất hiện trên màn hình chính. Lần đầu mở cần có mạng để tải sẵn công cụ.", "Tap <strong>Open</strong>. The <strong>procuratorial Skills</strong> app icon appears on the Home Screen. The first launch needs a network connection to cache the tools.");
  add("install.unknownSum", "Không thấy mục «Cho phép từ nguồn này»? (theo hãng máy)", "Don’t see “Allow from this source”? (by phone brand)");
  add("install.samsung.html", "<strong>Samsung</strong>: Cài đặt → Ứng dụng → (⋮) Quyền truy cập đặc biệt → Cài đặt ứng dụng không rõ nguồn → chọn Chrome (hoặc Tệp của tôi) → Cho phép.", "<strong>Samsung</strong>: Settings → Apps → (⋮) Special access → Install unknown apps → choose Chrome (or My Files) → Allow.");
  add("install.xiaomi.html", "<strong>Xiaomi / Redmi / POCO</strong>: Cài đặt → Ứng dụng → Quyền đặc biệt (Quyền truy cập ứng dụng đặc biệt) → Cài đặt ứng dụng không rõ nguồn → chọn Chrome → Cho phép. Máy có thể yêu cầu chờ vài giây rồi bấm «Tôi hiểu rủi ro».", "<strong>Xiaomi / Redmi / POCO</strong>: Settings → Apps → Special permissions → Install unknown apps → choose Chrome → Allow. The phone may ask you to wait a few seconds, then tap “I understand the risk”.");
  add("install.oppo.html", "<strong>OPPO / realme</strong>: Cài đặt → Mật khẩu & bảo mật (hoặc Quyền riêng tư) → Quyền hệ thống/Cài đặt ứng dụng không rõ nguồn → chọn Chrome → Cho phép.", "<strong>OPPO / realme</strong>: Settings → Password & security (or Privacy) → Special app access / Install unknown apps → choose Chrome → Allow.");
  add("install.vivo.html", "<strong>vivo</strong>: Cài đặt → Bảo mật (hoặc Ứng dụng) → Cài đặt ứng dụng không rõ nguồn → chọn Chrome → Cho phép.", "<strong>vivo</strong>: Settings → Security (or Apps) → Install unknown apps → choose Chrome → Allow.");
  add("install.other.html", "Máy khác: vào <strong>Cài đặt</strong>, tìm «không rõ nguồn» hoặc «unknown apps», cấp quyền cho trình duyệt bạn dùng để tải.", "Other phones: open <strong>Settings</strong>, search for “unknown apps”, and grant permission to the browser you used to download.");
  add("install.unknownFoot", "Tên mục có thể khác đôi chút theo phiên bản Android. Cài xong có thể tắt lại quyền này.", "Menu names may differ slightly by Android version. You can turn this permission off again after installing.");
  add("install.altSum", "Cách khác không cần tải APK", "Another way, without downloading the APK");
  add("install.alt.html", "Mở <a href=\"./\">trang ứng dụng</a> bằng <strong>Chrome</strong> → menu <strong>⋮</strong> → <strong>Cài đặt ứng dụng</strong> (hoặc «Thêm vào màn hình chính»).", "Open the <a href=\"./\">app page</a> in <strong>Chrome</strong> → <strong>⋮</strong> menu → <strong>Install app</strong> (or “Add to Home Screen”).");
  add("install.itSum", "Kiểm tra tệp (dành cho cán bộ CNTT)", "File check (for IT staff)");
  add("install.ios", "iPhone, iPad", "iPhone, iPad");
  add("install.ios1.html", "Mở trang này bằng <strong>Safari</strong> (nếu đang ở Zalo: bấm <strong>⋯</strong> → <strong>Mở bằng trình duyệt</strong>).", "Open this page in <strong>Safari</strong> (if you are in Zalo: tap <strong>⋯</strong> → <strong>Open in browser</strong>).");
  add("install.ios2.html", "Bấm nút <strong>Chia sẻ</strong> (hình vuông có mũi tên đi lên, ở thanh dưới cùng).", "Tap the <strong>Share</strong> button (square with an up arrow, on the bottom bar).");
  add("install.ios3.html", "Kéo xuống, chọn <strong>Thêm vào MH chính</strong> (Thêm vào Màn hình chính) → <strong>Thêm</strong>.", "Scroll down, choose <strong>Add to Home Screen</strong> → <strong>Add</strong>.");
  add("install.ios4.html", "Mở biểu tượng <strong>KN Kiểm sát</strong> trên màn hình chính.", "Open the <strong>procuratorial Skills</strong> app icon on the Home Screen.");
  add("install.openApp", "Mở trang ứng dụng", "Open the app page");
  add("install.pc", "Máy tính (Windows / Mac)", "Computer (Windows / Mac)");
  add("install.pcIntro", "Ứng dụng chạy trong cửa sổ riêng, có biểu tượng ngoài Desktop / Start Menu / Dock, không có thanh địa chỉ và tự cập nhật theo bản mới nhất.", "The app runs in its own window with an icon on the Desktop / Start Menu / Dock, no address bar, and updates itself to the latest version.");
  add("install.pwaH", "Cách 1: Cài nhanh 1 chạm", "Option 1: One-click install");
  add("install.recommended", "Khuyên dùng", "Recommended");
  add("install.pwaSub", "Dùng cho Windows và Mac, không hiện cảnh báo bảo mật.", "Works on Windows and Mac, with no security warnings.");
  add("install.pwaBtn", "🖥 Cài vào máy tính ngay", "🖥 Install on this computer");
  add("install.pwaDone.html", "✓ Ứng dụng đã được cài trên máy này. Mở biểu tượng <strong>KN Kiểm sát</strong> ngoài màn hình (hoặc Start Menu / Launchpad).", "✓ The app is installed on this computer. Open the <strong>procuratorial Skills</strong> app icon on the desktop (or Start Menu / Launchpad).");
  add("install.pwaHelpH", "Trình duyệt chưa hiện hộp cài tự động, anh/chị làm 2 bước:", "Your browser has not offered automatic install yet. Two quick steps:");
  add("install.pwaChrome.html", "<strong>Chrome / Edge</strong> (Windows, Mac): mở <a href=\"./\">trang ứng dụng</a>, bấm biểu tượng <strong>Cài đặt</strong> (màn hình có mũi tên ⤓) ở cuối thanh địa chỉ → <strong>Cài đặt</strong>. Không thấy biểu tượng thì bấm menu <strong>⋮</strong> / <strong>…</strong> → <strong>Ứng dụng</strong> → <strong>Cài đặt trang web này dưới dạng ứng dụng</strong>.", "<strong>Chrome / Edge</strong> (Windows, Mac): open the <a href=\"./\">app page</a>, click the <strong>Install</strong> icon (a screen with a ⤓ arrow) at the end of the address bar → <strong>Install</strong>. If you don't see it, open the <strong>⋮</strong> / <strong>…</strong> menu → <strong>Apps</strong> → <strong>Install this site as an app</strong>.");
  add("install.pwaSafari.html", "<strong>Safari trên Mac</strong> (macOS Sonoma trở lên): mở <a href=\"./\">trang ứng dụng</a>, bấm <strong>Tệp</strong> (File) → <strong>Thêm vào Dock</strong> (Add to Dock) → <strong>Thêm</strong>.", "<strong>Safari on Mac</strong> (macOS Sonoma or later): open the <a href=\"./\">app page</a>, choose <strong>File</strong> → <strong>Add to Dock</strong> → <strong>Add</strong>.");
  add("install.pwaFirefox", "Firefox chưa hỗ trợ cài ứng dụng web: hãy mở trang bằng Chrome hoặc Edge, hoặc dùng bộ cài Windows ở Cách 2.", "Firefox cannot install web apps yet: open this page in Chrome or Edge, or use the Windows installer in Option 2.");
  add("install.exeH", "Cách 2: Tải bộ cài Windows (.exe)", "Option 2: Download the Windows installer (.exe)");
  add("install.exeSub", "Cài như phần mềm bình thường, dùng cho Windows 10 / 11 (64-bit).", "Installs like regular software, for Windows 10 / 11 (64-bit).");
  add("install.exeBtn", "⬇ Tải bộ cài Windows (.exe)", "⬇ Download the Windows installer (.exe)");
  add("install.exeWait", "Bộ cài Windows đang được chuẩn bị, anh/chị dùng Cách 1 trong lúc chờ.", "The Windows installer is being prepared; please use Option 1 meanwhile.");
  add("install.exe1.html", "Tải xong, bấm đúp tệp <strong>KyNangKiemSat-Windows-Setup-1.0.0.exe</strong> → <strong>Cài đặt</strong> (không cần quyền quản trị).", "When the download finishes, double-click <strong>KyNangKiemSat-Windows-Setup-1.0.0.exe</strong> → <strong>Install</strong> (no administrator rights needed).");
  add("install.exe2.html", "Mở <strong>Kỹ năng Kiểm sát</strong> từ biểu tượng ngoài Desktop hoặc Start Menu.", "Open <strong>Kỹ năng Kiểm sát</strong> from the Desktop or Start Menu icon.");
  add("install.exeNote.html", "Nếu Windows hiện bảng xanh bảo vệ, bấm <strong>Thông tin thêm</strong> (More info) → <strong>Vẫn chạy</strong> (Run anyway). Gỡ cài đặt: <strong>Cài đặt</strong> → <strong>Ứng dụng</strong> → <strong>Kỹ năng Kiểm sát</strong> → <strong>Gỡ cài đặt</strong>.", "If Windows shows a blue protection screen, click <strong>More info</strong> → <strong>Run anyway</strong>. To uninstall: <strong>Settings</strong> → <strong>Apps</strong> → <strong>Kỹ năng Kiểm sát</strong> → <strong>Uninstall</strong>.");
  add("install.exeIt.html", "Bộ cài NSIS, chạy Microsoft Edge WebView2. SHA-256: <a href=\"https://github.com/hethong-quanly/hethong-quanly.github.io/releases/download/app-v1.0.0/SHA256SUMS-windows.txt\">SHA256SUMS-windows.txt</a> · <a href=\"https://github.com/hethong-quanly/hethong-quanly.github.io/releases/tag/app-v1.0.0\">GitHub Release app-v1.0.0</a>", "NSIS installer, running on Microsoft Edge WebView2. SHA-256: <a href=\"https://github.com/hethong-quanly/hethong-quanly.github.io/releases/download/app-v1.0.0/SHA256SUMS-windows.txt\">SHA256SUMS-windows.txt</a> · <a href=\"https://github.com/hethong-quanly/hethong-quanly.github.io/releases/tag/app-v1.0.0\">GitHub Release app-v1.0.0</a>");
  add("install.pcSheet.html", "Máy tính (Windows / Mac): bấm biểu tượng <strong>Cài đặt</strong> ở cuối thanh địa chỉ Chrome / Edge, hoặc <a href=\"cai-dat.html#c-desktop\"><strong>tải bộ cài Windows</strong></a>.", "Computer (Windows / Mac): click the <strong>Install</strong> icon at the end of the Chrome / Edge address bar, or <a href=\"cai-dat.html#c-desktop\"><strong>download the Windows installer</strong></a>.");
  add("install.share", "Gửi cho đồng nghiệp", "Share with colleagues");
  add("install.qrAlt", "Mã QR tới trang cài đặt", "QR code to the install page");
  add("install.shortHint", "Đường link ngắn (gửi qua Zalo):", "Short link (send via Zalo):");
  add("install.copy", "Sao chép link", "Copy the link");
  add("install.copied", "Đã sao chép ✓", "Copied ✓");
  add("install.orQr", "Hoặc quét mã QR bằng camera điện thoại.", "Or scan the QR code with your phone camera.");
  add("install.shareBtn", "Chia sẻ (Zalo, tin nhắn…)", "Share (Zalo, messages…)");
  add("install.shareTitle", "Kỹ năng Kiểm sát", "procuratorial Skills");
  add("install.shareText", "Cài ứng dụng Kỹ năng Kiểm sát:", "Install the procuratorial Skills app:");
  add("install.notes", "Lưu ý", "Notes");
  add("install.n1.html", "Ứng dụng mở bộ công cụ tại <code>hethong-quanly.github.io/kynangkiemsat</code> và <strong>tự cập nhật nội dung</strong>, không cần tải lại APK hay bộ cài khi có công cụ mới.", "The app opens the toolkit at <code>hethong-quanly.github.io/kynangkiemsat</code> and <strong>updates its content automatically</strong>; you do not need to download the APK or installer again when new tools are added.");
  add("install.n2.html", "Lần đầu mở, ứng dụng hỏi <strong>đơn vị công tác</strong> để điền sẵn tên cơ quan trong mẫu văn bản; thông tin chỉ lưu trên máy. Xem <a href=\"privacy.html\">Chính sách dữ liệu</a>.", "On first launch, the app asks for your <strong>work unit</strong> so it can pre-fill the agency name in document templates; the information is stored only on the device. See the <a href=\"privacy.html\">Privacy policy</a>.");
  add("install.n3", "Chỉ tải APK / bộ cài Windows từ nút trên trang này hoặc trang GitHub Release ở trên.", "Only download the APK / Windows installer from the button on this page or from the GitHub Release page above.");

  /* Chính sách dữ liệu */
  add("privacy.ctrl", "Bên kiểm soát dữ liệu", "Data controller");
  add("privacy.ctrl.html", "<strong>Thiên Phúc</strong> © 2026 — bên kiểm soát dữ liệu của ứng dụng. Liên hệ: <a href=\"tel:0939103666\">0939103666</a> · Email: <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a>.", "<strong>Thiên Phúc</strong> © 2026 — data controller of this application. Contact: <a href=\"tel:0939103666\">0939103666</a> · Email: <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a>.");
  add("privacy.s1", "1. Dữ liệu được lưu trên chính máy của bạn", "1. Data stored on your own device");
  add("privacy.s1a.html", "Phần mềm là trang web tĩnh (GitHub Pages), không yêu cầu đăng nhập. <strong>Không có máy chủ riêng thu thập dữ liệu</strong>, trừ nội dung bạn tự đăng ở <a href=\"#hoi-dap\">Phòng hỏi đáp nghiệp vụ</a> (mục 3) và, nếu bạn tự gửi, form <a href=\"#thu-nghiem\">Đăng ký thử nghiệm</a> (mục 4).", "The software is a static website (GitHub Pages) and no sign-in is required. There is <strong>no separate server that collects data</strong>, except content you yourself post in the <a href=\"#hoi-dap\">Professional Q&A room</a> (section 3) and, if you choose to submit it, the <a href=\"#thu-nghiem\">tester registration</a> form (section 4).");
  add("privacy.s1b.html", "Văn bản bạn dán hoặc tải lên để kiểm sát, trích xuất, soạn quyết định được <strong>xử lý ngay trong trình duyệt</strong> và không gửi đi đâu ở chế độ mặc định (dò từ khoá).", "Documents you paste or upload for supervision, extraction or decision drafting are <strong>processed in the browser</strong> and are not sent anywhere in the default mode (keyword checks).");
  add("privacy.s1c.html", "Một số thông tin được lưu trong bộ nhớ trình duyệt (localStorage) để tiện dùng lại: sổ việc, tên Kiểm sát viên/người ký, giao diện sáng/tối, cài đặt AI (nếu bạn tự nhập). Bạn xoá bằng cách xoá dữ liệu trang web trong cài đặt trình duyệt.", "Some information is stored in the browser (localStorage) for convenience: the work register, the procurator/signatory name, light/dark theme, and AI settings (if you enter them). You can delete this by clearing the site’s data in your browser settings.");
  add("privacy.s1d.html", "<strong>Đơn vị công tác</strong> (cấp Viện kiểm sát, tỉnh/thành, Viện khu vực) và họ tên, chức danh nếu bạn tự nhập ở màn hình chào: <strong>chỉ lưu trên máy này</strong> (localStorage <code>knks-don-vi</code>) để điền sẵn tên cơ quan trong mẫu văn bản; không gửi đi đâu, không gửi cho AI trừ khi nằm trong văn bản bạn tự gửi. Sửa hoặc xoá bằng nút «Đơn vị công tác» ở trang chủ. Nếu bạn tự gửi form «Đăng ký thử nghiệm», họ tên và đơn vị trong form đó được gửi như <a href=\"#thu-nghiem\">mục 4</a>.", "Your <strong>work unit</strong> (Procuracy level, province/city, regional Procuracy) and the name and title you optionally enter on the welcome screen are <strong>stored only on this device</strong> (localStorage <code>knks-don-vi</code>) so the agency name can be pre-filled in templates; they are not sent anywhere, and are not sent to AI unless they appear in text you yourself submit. Edit or delete them with the “Work unit” button on the home page. If you submit the “Tester registration” form, the name and unit in that form are sent as described in <a href=\"#thu-nghiem\">section 4</a>.");
  add("privacy.s1e", "Khi cài thành ứng dụng (PWA), các trang được lưu tạm (cache) trên máy để mở nhanh hơn.", "When installed as an app (PWA), pages are cached on the device so they open faster.");
  add("privacy.s1f.html", "Ứng dụng Android (tải APK tại trang <a href=\"cai-dat.html\">Cài ứng dụng</a>, hoặc bản thử nghiệm trên Google Play) chỉ mở trang web này toàn màn hình; không xin quyền danh bạ, vị trí, máy ảnh hay bộ nhớ, không có quảng cáo. Gói ứng dụng không tự thu thập dữ liệu. Form đăng ký thử nghiệm trên trang web là tuỳ chọn, xem <a href=\"#thu-nghiem\">mục 4</a>.", "The Android app (APK from the <a href=\"cai-dat.html\">Install</a> page, or the Google Play test build) only opens this website full screen; it does not request contacts, location, camera or storage permissions and has no ads. The app package does not collect data by itself. Tester registration on the website is optional; see <a href=\"#thu-nghiem\">section 4</a>.");
  add("privacy.s1g", "Các công cụ ẩn danh văn bản, đổi tên file, chuyển Word/PDF/ảnh sang Markdown (kể cả nhận dạng chữ OCR) chạy hoàn toàn trên máy của bạn; tệp không được gửi lên mạng.", "The anonymizer, file renamer and Word/PDF/image-to-Markdown tools (including OCR) run entirely on your device; files are not uploaded.");
  add("privacy.s1h.html", "<strong>Biên bản cuộc họp</strong>: nhận dạng giọng nói mặc định chạy trên máy. Bản ghi không được tải lên. Lần đầu trình duyệt tải mô hình nhận dạng từ Hugging Face (chỉ tệp mô hình; bản ghi ở lại máy) và giữ lại cho lần sau.", "<strong>Meeting minutes</strong>: speech recognition runs on your device by default. The recording is not uploaded. The first run downloads the speech model from Hugging Face (the model file only; the recording stays on the device) and the browser keeps it for next time.");
  add("privacy.s2", "2. AI là tuỳ chọn — dữ liệu sẽ được gửi ra nước ngoài", "2. AI is optional — data will be sent abroad");
  add("privacy.s2a.html", "Mục «Trợ lý ảo kiểm sát văn bản» có thể dùng thêm AI <strong>chỉ khi bạn tự bật</strong>, tự nhập API key của mình và tích ô xác nhận đã ẩn danh.", "The “Document Supervision Virtual Assistant” can use AI <strong>only when you turn it on yourself</strong>, enter your own API key and tick the box confirming that the text has been anonymized.");
  add("privacy.s2b.html", "Khi bật AI, nội dung văn bản và câu hỏi được gửi tới máy chủ của nhà cung cấp AI đặt <strong>ở nước ngoài</strong> (Groq — Hoa Kỳ; Google Gemini). Tác giả ứng dụng không kiểm soát việc lưu trữ của các nhà cung cấp này.", "When AI is on, the document text and your questions are sent to the AI provider’s servers <strong>abroad</strong> (Groq — United States; Google Gemini). The app author does not control how those providers store data.");
  add("privacy.s2c.html", "<strong>Lượt AI miễn phí dùng chung</strong> (không cần key): yêu cầu đi qua máy chủ trung gian <strong>Cloudflare Worker</strong> do tác giả ứng dụng quản lý, rồi được chuyển tới <strong>Groq (Hoa Kỳ)</strong>. Máy chủ trung gian <strong>không lưu và không ghi log nội dung</strong> văn bản, câu hỏi, câu trả lời; chỉ đếm số lượt theo địa chỉ IP (8 lượt/phút, 40 lượt/ngày) để chống lạm dụng.", "<strong>Shared free AI turns</strong> (no key needed): requests go through a <strong>Cloudflare Worker</strong> intermediary managed by the app author, then on to <strong>Groq (United States)</strong>. The intermediary <strong>does not store or log the content</strong> of documents, questions or answers; it only counts requests by IP address (8 per minute, 40 per day) to prevent abuse.");
  add("privacy.s2d", "Nếu bạn nhập key riêng, trình duyệt gọi thẳng nhà cung cấp bằng key của bạn (khi không gọi được thì mới chuyển qua máy chủ trung gian, kèm key, không lưu key).", "If you enter your own key, the browser calls the provider directly with your key (only if that fails does it go through the intermediary, with the key, which is not stored).");
  add("privacy.s2e.html", "<strong>Google Gemini bản miễn phí</strong>: Google dùng dữ liệu gửi lên (văn bản, câu hỏi, câu trả lời) để huấn luyện và cải thiện sản phẩm; nhân viên Google có thể đọc. Groq công bố không dùng dữ liệu để huấn luyện.", "<strong>Google Gemini’s free tier</strong>: Google uses submitted data (documents, questions, answers) to train and improve its products; Google staff may read it. Groq states that it does not use data for training.");
  add("privacy.s2f", "API key của bạn chỉ lưu trong trình duyệt của bạn, không được đưa lên GitHub. Không dùng chung máy khi đã lưu key.", "Your API key is stored only in your browser and is not uploaded to GitHub. Do not share a device after a key has been saved.");
  add("privacy.s2g.html", "<strong>Báo cáo câu trả lời AI</strong>: dưới mỗi câu trả lời AI có nút «Báo cáo câu trả lời». Bạn chọn lý do, ghi chú rồi tự gửi qua Zalo, SMS hoặc gọi tới số 0939103666 hoặc gửi thư mrphuc2009@gmail.com. Ứng dụng không tự gửi gì và không có máy chủ thu báo cáo; nội dung báo cáo chỉ gồm lý do, ghi chú, lĩnh vực, thời điểm và đoạn trích (tối đa 600 ký tự) câu trả lời AI — không kèm văn bản bạn đã dán. Khi gửi qua Zalo/SMS, nội dung chịu chính sách của Zalo/nhà mạng.", "<strong>Reporting an AI answer</strong>: under each AI answer there is a “Report this answer” button. You choose a reason, add a note, then send it yourself via Zalo, SMS or a call to 0939103666 or email mrphuc2009@gmail.com. The app does not send anything automatically and has no server that collects reports; a report contains only the reason, note, field, time and an excerpt (up to 600 characters) of the AI answer — not the document you pasted. Messages sent via Zalo/SMS are subject to Zalo’s or the carrier’s policies.");
  add("privacy.s2h.html", "Các mục «Kiểm sát Bản án hình sự, dân sự» (chatbot udify.app) và «Hình sự & Tố tụng hình sự» (Google NotebookLM) là <strong>dịch vụ bên ngoài</strong>: mọi nội dung bạn nhập ở đó được gửi lên máy chủ của bên thứ ba.", "The “Supervision of criminal and civil judgments” item (udify.app chatbot) and “Criminal law & criminal procedure” (Google NotebookLM) are <strong>external services</strong>: anything you enter there is sent to a third-party server.");
  add("privacy.s3", "5. Khuyến nghị bắt buộc trước khi gửi văn bản cho AI hoặc dịch vụ ngoài", "5. Mandatory recommendations before sending a document to AI or an external service");
  add("privacy.s3a.html", "<strong>Ẩn danh</strong> văn bản: che họ tên, ngày sinh, số CCCD/hộ chiếu, địa chỉ, số điện thoại, số tài khoản… (dùng công cụ «Tự động che thông tin», chạy trên máy).", "<strong>Anonymize</strong> the document: mask full names, dates of birth, ID/passport numbers, addresses, phone numbers, account numbers, and so on (use the “Anonymizer” tool, which runs on the device).");
  add("privacy.s3b.html", "<strong>Không</strong> gửi tài liệu thuộc bí mật nhà nước, tài liệu mật, hồ sơ vụ án chưa công khai.", "<strong>Do not</strong> send state-secret documents, classified documents, or case files that have not been made public.");
  add("privacy.s3c", "Kết quả AI chỉ để tham khảo, có thể sai hoặc bịa điều luật. Kiểm sát viên phải đối chiếu văn bản gốc và chịu trách nhiệm về ý kiến, kiến nghị, kháng nghị.", "AI results are for reference only and may be wrong or may invent legal provisions. The procurator must check the original instruments and remains responsible for opinions, recommendations and protests.");
  add("privacy.s4", "6. Liên hệ", "6. Contact");
  add("privacy.s4p.html", "Thiên Phúc © 2026 · Liên hệ: <a href=\"tel:0939103666\">0939103666</a> · Email: <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a>.", "Thiên Phúc © 2026 · Contact: <a href=\"tel:0939103666\">0939103666</a> · Email: <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a>.");
  add("privacy.s2i.html", "<strong>Biên bản cuộc họp — chế độ nhanh và gợi ý kết luận</strong> chỉ chạy khi bạn tự bật. Chế độ nhanh gửi cả bản ghi qua máy chủ trung gian Cloudflare tới Groq (Hoa Kỳ). Gợi ý kết luận chỉ gửi chữ lời thoại, không gửi âm thanh, theo cùng đường đó. Máy chủ trung gian không lưu bản ghi và không lưu chữ. Để tắt, đừng bật hai ô này.", "<strong>Meeting minutes — fast mode and a draft conclusion</strong> run only if you turn them on. Fast mode sends the recording through the Cloudflare relay to Groq (United States). A draft conclusion sends the transcript text only, not the audio, along the same path. The relay does not store the recording or the text. Leave both options off to keep the audio on your device.");
  add("privacy.foot", "Cập nhật ngày 08/12/2026 (bổ sung đăng ký thử nghiệm Google Play).", "Updated 08/12/2026 (Google Play tester registration added).");
  add("privacy.tn", "4. Đăng ký thử nghiệm trên Google Play", "4. Google Play tester registration");
  add("privacy.tn.a.html", "Nếu bạn tự gửi form «Đăng ký thử nghiệm» (ở màn hình Đơn vị công tác, nút cùng tên trên trang chủ, hoặc trang Cài ứng dụng), ứng dụng lưu <strong>họ tên, đơn vị và Gmail</strong> trên <strong>Firebase</strong> (Cloud Firestore, dự án kynangkiemsat), kèm thời điểm gửi và ngôn ngữ đang chọn. Dữ liệu <strong>chỉ dùng để thêm bạn vào danh sách thử nghiệm</strong> Kỹ năng Kiểm sát trên Google Play. Form là tuỳ chọn: không gửi thì không có dữ liệu này, và ứng dụng vẫn dùng được.", "If you submit the “Tester registration” form (on the Work unit screen, from the button of the same name on the home page, or from the Install page), the app stores your <strong>full name, unit and Gmail</strong> on <strong>Firebase</strong> (Cloud Firestore, project kynangkiemsat), together with the time of submission and the language you were using. The data is <strong>used only to add you to the test list</strong> for procuratorial Skills on Google Play. The form is optional: if you do not send it, this data is not collected, and you can still use the app.");
  add("privacy.tn.b.html", "Để yêu cầu xoá bản đăng ký, gọi hoặc nhắn <a href=\"tel:0939103666\">0939103666</a> hoặc gửi thư <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a> và ghi Gmail đã đăng ký.", "To ask for deletion, call or message <a href=\"tel:0939103666\">0939103666</a> or email <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a> and include the Gmail you registered.");
  add("privacy.tn.c.html", "Người khác không đọc được danh sách này trên ứng dụng (không cho phép đọc công khai). Gmail phải là tài khoản Google bạn sẽ đăng nhập trên điện thoại khi tham gia thử nghiệm tại trang play.google.com.", "Other people cannot read this list in the app (public reads are not allowed). The Gmail must be the Google account you will use on the phone when you join the test on the play.google.com page.");


  add("privacy.hd.title", "3. Phòng hỏi đáp nghiệp vụ (nội dung công khai)", "3. Professional Q&A room (public content)");
  add("privacy.hd.a.html", "Khi bạn đăng ở mục «Hỏi đáp nghiệp vụ», các dữ liệu sau được <strong>lưu trên máy chủ</strong> (cơ sở dữ liệu Supabase, đặt tại Singapore) để <strong>hiển thị công khai cho cộng đồng người dùng ứng dụng</strong>: lĩnh vực, tiêu đề và nội dung câu hỏi; nội dung câu trả lời; <strong>tên hiển thị và đơn vị do bạn tự nguyện nhập</strong> (có thể chọn «Gửi ẩn danh»); thời điểm đăng; số lượt «Hữu ích».", "When you post in “Professional Q&A”, the following data is <strong>stored on a server</strong> (a Supabase database in Singapore) and <strong>shown publicly to the app’s user community</strong>: the field, question title and body; answer text; the <strong>display name and unit you optionally enter</strong> (you may choose “Post anonymously”); the time of posting; and the number of “Helpful” votes.");
  add("privacy.hd.b.html", "<strong>Báo cáo vi phạm</strong>: lý do bạn chọn, ghi chú (nếu có), bài bị báo cáo và thời điểm được lưu trên máy chủ để kiểm duyệt; báo cáo không hiển thị công khai. Bài có từ 3 báo cáo từ các máy khác nhau sẽ tự động ẩn.", "<strong>Reporting a violation</strong>: the reason you choose, any note, the reported post and the time are stored on the server for moderation; reports are not shown publicly. A post with reports from 3 different devices is hidden automatically.");
  add("privacy.hd.c.html", "Để chống gửi trùng (một máy chỉ báo cáo và bấm «Hữu ích» một lần cho mỗi bài), máy chủ lưu <strong>mã băm một chiều</strong> của địa chỉ IP kèm lượt báo cáo/bình chọn; không lưu IP gốc, không gắn với tên hay thiết bị của bạn.", "To prevent duplicate submissions (one device may report or mark “Helpful” only once per post), the server stores a <strong>one-way hash</strong> of the IP address with the report/vote; the raw IP is not stored and is not linked to your name or device.");
  add("privacy.hd.d.html", "Không cần tài khoản, không thu thập email, số điện thoại hay danh bạ. Danh sách bài bạn đã ẩn, đã bấm hữu ích và tên hiển thị gần nhất chỉ lưu trên máy bạn (localStorage).", "No account is required, and no email, phone number or contacts are collected. The list of posts you have hidden or marked helpful, and your last display name, are stored only on your device (localStorage).");
  add("privacy.hd.e.html", "<strong>Không đăng</strong> họ tên thật đương sự, số hồ sơ/bản án mật, tài liệu mật hoặc thông tin cá nhân chưa ẩn danh. Nội dung trao đổi chỉ mang tính tham khảo.", "<strong>Do not post</strong> real names of parties, classified case/judgment numbers, classified documents or personal data that has not been anonymized. Discussion is for reference only.");
  add("privacy.hd.f.html", "<strong>Gỡ bài</strong>: bấm «Báo cáo vi phạm» trên bài, hoặc gọi/nhắn <a href=\"tel:0939103666\">0939103666</a> hoặc gửi thư <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a> kèm tiêu đề bài để được gỡ (kể cả bài do chính bạn đăng). Bạn cũng có thể bấm «Ẩn bài này» để không thấy bài trên máy mình.", "<strong>Removing a post</strong>: tap “Report a violation” on the post, or call/message <a href=\"tel:0939103666\">0939103666</a> or email <a href=\"mailto:mrphuc2009@gmail.com\">mrphuc2009@gmail.com</a> with the post title to have it taken down (including a post you wrote yourself). You can also tap “Hide this post” so you no longer see it on your device.");
  add("badge.community", "CỘNG ĐỒNG", "COMMUNITY");
  add("tool.hoi-dap-nghiep-vu.title", "Hỏi đáp nghiệp vụ", "Professional Q&A");
  add("tool.hoi-dap-nghiep-vu.desc", "Diễn đàn trao đổi nghiệp vụ: trao đổi, chia sẻ kinh nghiệm theo từng lĩnh vực trong ngành.", "A professional forum: exchange and share experience by field within the sector.");
  add("hdqa.title", "Hỏi đáp nghiệp vụ — Kỹ năng Kiểm sát", "Professional Q&A — procuratorial Skills");

  add("ai.langRule", "LANGUAGE: Answer in clear, professional English. Keep the original Vietnamese titles of legal instruments (Luật, Bộ luật, Nghị định, Thông tư, Nghị quyết, Quyết định, Điều, khoản) and cite article and clause numbers accurately. Do not invent citations. Address the user as “you”. Be concise.", "LANGUAGE: Answer in clear, professional English. Keep the original Vietnamese titles of legal instruments (Luật, Bộ luật, Nghị định, Thông tư, Nghị quyết, Quyết định, Điều, khoản) and cite article and clause numbers accurately. Do not invent citations. Address the user as “you”. Be concise.");

  add("stt.title", "Chuyển giọng nói thành văn bản — Kỹ năng Kiểm sát", "Speech to text — procuratorial Skills");
  add("stt.h1.html", "Giọng nói <span>thành biên bản</span>", "Speech <span>to minutes</span>");
  add("stt.sub", "Mặc định trên máy — âm thanh không gửi đi", "On-device by default — audio is not uploaded");
  add("stt.lead.html", "Ghi từ micro hoặc đưa tệp âm thanh, video vào. Nhận dạng chạy <strong>trên máy</strong> (Whisper đa ngôn ngữ). Lần đầu cần mạng để tải mô hình; bản ghi không được gửi kèm. Bạn tự gán người nói — ứng dụng không tự tách giọng.", "Record from the microphone or bring in an audio or video file. Recognition runs <strong>on this device</strong> (multilingual Whisper). The first run needs a network to download the model; the recording is not part of that download. You assign speakers yourself — the app does not separate voices.");
  add("stt.stepIn", "1. Nguồn âm thanh", "1. Audio source");
  add("stt.drop", "Kéo thả mp3, m4a, wav, ogg, webm hoặc mp4 vào đây", "Drop an mp3, m4a, wav, ogg, webm or mp4 file here");
  add("stt.rec", "Ghi âm", "Record");
  add("stt.pause", "Tạm dừng", "Pause");
  add("stt.resume", "Ghi tiếp", "Resume");
  add("stt.stopRec", "Dừng ghi", "Stop");
  add("stt.pick", "Chọn tệp", "Choose a file");
  add("stt.raw", "Tải bản ghi gốc", "Download the original recording");
  add("stt.leave", "Nếu đang ghi mà rời trang, bản ghi đang dở có thể mất. Hãy bấm Dừng ghi trước.", "If you leave this page while recording, the take in progress can be lost. Stop the recording first.");
  add("stt.stepEngine", "2. Cách nhận dạng", "2. Recognition");
  add("stt.modelLabel", "Cỡ mô hình trên máy", "On-device model size");
  add("stt.model.tiny", "Nhỏ — whisper-tiny, khoảng 44 MB, nhanh, kém hơn với tiếng Việt", "Tiny — whisper-tiny, about 44 MB, faster, weaker on Vietnamese");
  add("stt.model.base", "Vừa — whisper-base, khoảng 80 MB, nên dùng", "Base — whisper-base, about 80 MB, recommended");
  add("stt.model.small", "Lớn hơn — whisper-small, khoảng 252 MB, nặng với điện thoại", "Small — whisper-small, about 252 MB, heavy on a phone");
  add("stt.modelHint", "Lần đầu sẽ tải khoảng {mb} MB từ Hugging Face ({id}, bản nén). Bản ghi không nằm trong lần tải đó.", "The first run downloads about {mb} MB from Hugging Face ({id}, quantized). The recording is not part of that download.");
  add("stt.langLabel", "Ngôn ngữ", "Language");
  add("stt.lang.auto", "Tự nhận từng đoạn", "Detect each segment");
  add("stt.lang.vi", "Tiếng Việt", "Vietnamese");
  add("stt.lang.en", "Tiếng Anh", "English");
  add("stt.lang.zh", "Tiếng Trung", "Chinese");
  add("stt.lang.fr", "Tiếng Pháp", "French");
  add("stt.lang.de", "Tiếng Đức", "German");
  add("stt.lang.es", "Tiếng Tây Ban Nha", "Spanish");
  add("stt.lang.ru", "Tiếng Nga", "Russian");
  add("stt.lang.ja", "Tiếng Nhật", "Japanese");
  add("stt.lang.ko", "Tiếng Hàn", "Korean");
  add("stt.lang.th", "Tiếng Thái", "Thai");
  add("stt.lang.km", "Tiếng Khmer", "Khmer");
  add("stt.lang.lo", "Tiếng Lào", "Lao");
  add("stt.lang.id", "Tiếng Indonesia", "Indonesian");
  add("stt.lang.pt", "Tiếng Bồ Đào Nha", "Portuguese");
  add("stt.lang.ar", "Tiếng Ả Rập", "Arabic");
  add("stt.lang.hi", "Tiếng Hindi", "Hindi");
  add("stt.lang.it", "Tiếng Ý", "Italian");
  add("stt.lang.nl", "Tiếng Hà Lan", "Dutch");
  add("stt.lang.pl", "Tiếng Ba Lan", "Polish");
  add("stt.lang.tr", "Tiếng Thổ Nhĩ Kỳ", "Turkish");
  add("stt.lang.uk", "Tiếng Ukraina", "Ukrainian");
  add("stt.lang.ms", "Tiếng Mã Lai", "Malay");
  add("stt.lang.my", "Tiếng Myanmar", "Myanmar");
  add("stt.langCode", "Ngôn ngữ {code}", "Language {code}");
  add("stt.langNote", "Whisper nhận khoảng 99 ngôn ngữ. Danh sách là các ngôn ngữ hay gặp; chọn Tự nhận để gán nhãn từng đoạn, kể cả ngôn ngữ không có trong danh sách.", "Whisper covers about 99 languages. The list shows common ones; choose Detect each segment to label every part, including languages that are not listed.");
  add("stt.translate", "Dịch sang tiếng Anh trên máy", "Translate to English on this device");
  add("stt.translateNote", "Whisper chỉ dịch sang tiếng Anh. Ứng dụng không dịch sang tiếng Việt trên máy và không bịa bản dịch.", "Whisper translates into English only. This app does not translate into Vietnamese on the device, and it does not invent a translation.");
  add("stt.online", "Chế độ nhanh — gửi bản ghi ra dịch vụ bên ngoài", "Fast mode — send the recording to an external service");
  add("stt.onlineNote.html", "Tắt theo mặc định. Khi bật, cả tệp âm thanh đi qua máy chủ trung gian Cloudflare tới <strong>Groq (Hoa Kỳ)</strong> để nhận dạng. Máy chủ trung gian không lưu bản ghi. Công cụ vẫn chạy đủ nếu máy chủ này chưa được cập nhật: hãy để ô này tắt.", "Off by default. When on, the whole audio file goes through the Cloudflare relay to <strong>Groq (United States)</strong> for recognition. The relay does not store the recording. The tool still works if that server has not been updated: leave this box off.");
  add("stt.onlineConfirm", "Chế độ nhanh gửi cả bản ghi tới dịch vụ bên ngoài (Groq, Hoa Kỳ) qua máy chủ trung gian của ứng dụng. Không dùng cho cuộc họp nhạy. Tiếp tục?", "Fast mode sends the whole recording to an external service (Groq, United States) through the app relay. Do not use it for a sensitive meeting. Continue?");
  add("stt.onlineModelLabel", "Mô hình bên ngoài", "External model");
  add("stt.onlineTurbo", "whisper-large-v3-turbo (nhanh hơn)", "whisper-large-v3-turbo (faster)");
  add("stt.onlineLarge", "whisper-large-v3", "whisper-large-v3");
  add("stt.onlineLimit", "Một tệp tối đa khoảng 25 MB. Chế độ nhanh gán một ngôn ngữ cho cả tệp, không gán từng đoạn. Tệp dài hơn hãy dùng chế độ trên máy hoặc cắt nhỏ.", "One file, about 25 MB at most. Fast mode assigns one language to the whole file, not to each segment. For a longer file, use on-device mode or split the file.");
  add("stt.limitNote", "Điện thoại xử lý chậm hơn thời gian bản ghi, và bản dài có thể làm trình duyệt hết bộ nhớ. Bản ghi dài hơn 20 phút sẽ hỏi xác nhận trước khi nhận dạng; bản dài hơn 3 giờ không được nhận. Safari trên iPhone không có WebGPU ổn định; bản ghi micro có tạm dừng tùy đời máy. Nên dùng mô hình Vừa, và chia cuộc họp rất dài thành vài tệp.", "A phone is slower than the length of the recording, and a long take can run the browser out of memory. A recording longer than 20 minutes asks for confirmation before transcription, and a recording longer than 3 hours is not accepted. Safari on iPhone does not have a reliable WebGPU path, and pause during a microphone take depends on the iOS version. Prefer the Base model, and split a very long meeting into several files.");
  add("stt.androidNote", "Ứng dụng Android đã cài có thể chưa được cấp quyền micro. Nếu bạn dùng bản APK, hãy chọn tệp âm thanh hoặc mở công cụ bằng trình duyệt.", "The installed Android app may not have microphone permission yet. If you use the APK, choose an audio file or open this tool in the browser.");
  add("stt.go", "Nhận dạng", "Transcribe");
  add("stt.stepHead", "3. Phần đầu biên bản", "3. Minutes header");
  add("stt.headNote", "Điền những gì bạn biết. Ô để trống sẽ thành chỗ trống trong tệp Word. Ứng dụng không tự điền số hiệu, căn cứ, người ký hay ngày ký.", "Fill in what you know. An empty box stays blank in the Word file. The app does not invent a form number, a legal basis, a signer or a signing date.");
  add("stt.f.org", "Cơ quan, đơn vị", "Agency or unit");
  add("stt.f.meet", "Tên cuộc họp", "Meeting name");
  add("stt.f.start", "Thời gian bắt đầu", "Start time");
  add("stt.f.end", "Thời gian kết thúc", "End time");
  add("stt.f.place", "Địa điểm", "Place");
  add("stt.f.chair", "Chủ trì", "Chair");
  add("stt.f.clerk", "Thư ký", "Secretary");
  add("stt.f.attend", "Thành phần tham dự", "People present");
  add("stt.f.sum", "Kết luận", "Conclusions");
  add("stt.ph.org", "Tên cơ quan do bạn nhập", "Agency name you type");
  add("stt.ph.meet", "Tên cuộc họp", "Meeting name");
  add("stt.ph.place", "Địa điểm", "Place");
  add("stt.ph.person", "Họ và tên", "Full name");
  add("stt.ph.attend", "Mỗi người một dòng, nếu bạn muốn ghi", "One person per line, if you want them listed");
  add("stt.ph.sum", "Bạn viết kết luận. Có thể nhờ gợi ý, rồi sửa lại.", "Write the conclusions yourself. You can ask for a draft, then edit it.");
  add("stt.stepEdit", "4. Lời thoại và kết luận", "4. Transcript and conclusions");
  add("stt.editNote", "Sửa chữ, gán hoặc đổi tên người nói. Nhãn ngôn ngữ là ngôn ngữ Whisper nhận được trên đoạn đó.", "Edit the words, and assign or rename speakers. The language label is the language Whisper detected for that segment.");
  add("stt.addSpk", "Thêm người nói", "Add a speaker");
  add("stt.delSpk", "Xóa", "Remove");
  add("stt.speaker", "Người nói {n}", "Speaker {n}");
  add("stt.spkAria", "Người nói của đoạn này", "Speaker for this segment");
  add("stt.empty", "Chưa có lời thoại.", "No transcript yet.");
  add("stt.sumOpt", "Gửi chữ lời thoại (không gửi âm thanh) để gợi ý kết luận", "Send the transcript text (not the audio) to draft conclusions");
  add("stt.sumNote", "Chỉ chạy khi bạn bấm nút bên dưới. Văn bản đi qua cùng máy chủ trung gian tới dịch vụ AI ở nước ngoài. Gợi ý luôn sửa được và có thể sai.", "This runs only when you press the button below. The text goes through the same relay to an AI service abroad. The draft stays editable and can be wrong.");
  add("stt.sumBtn", "Gợi ý kết luận", "Draft conclusions");
  add("stt.sumNeed", "Hãy tích ô gửi chữ lời thoại trước.", "Tick the box to send the transcript text first.");
  add("stt.needText", "Chưa có lời thoại để gợi ý.", "There is no transcript to draft from.");
  add("stt.sumConfirm", "Gửi chữ lời thoại (không gửi âm thanh) ra dịch vụ AI ở nước ngoài để gợi ý kết luận? Bạn sẽ sửa được kết quả.", "Send the transcript text (not the audio) to an AI service abroad to draft conclusions? You can edit the result.");
  add("stt.sumWait", "Đang xin gợi ý…", "Asking for a draft…");
  add("stt.sumSystem", "Bạn chỉ được viết phần kết luận cuộc họp từ đúng lời thoại người dùng đưa. Không thêm sự kiện, tên người, ngày, số hiệu, căn cứ pháp lý hay quyết định nào không có trong lời thoại. Nếu lời thoại không đủ, hãy nói là chưa đủ căn cứ. Viết ngắn, bằng ngôn ngữ của lời thoại.", "Write only meeting conclusions that follow the transcript the user provides. Do not add events, names, dates, document numbers, legal bases or decisions that are not in the transcript. If the transcript is not enough, say so. Keep it short, in the language of the transcript.");
  add("stt.sumDone", "Đã điền gợi ý vào ô Kết luận. Hãy đọc và sửa.", "A draft is in the Conclusions box. Read it and edit it.");
  add("stt.sumFail", "Không nhận được gợi ý. Bạn vẫn viết kết luận bằng tay.", "No draft came back. You can still write the conclusions yourself.");
  add("stt.group", "Trong biên bản, gộp các đoạn liền nhau của cùng một người", "In the minutes, join consecutive segments from the same speaker");
  add("stt.dlMinutes", "Tải biên bản", "Download minutes");
  add("stt.dlPlain", "Tải lời thoại", "Download transcript");
  add("stt.dlTxt", "Tải .txt", "Download .txt");
  add("stt.fmtLabel", "Định dạng tệp", "File format");
  add("stt.fmtWord", "Word (.docx)", "Word (.docx)");
  add("stt.fmtPdf", "PDF", "PDF");
  add("stt.share", "Chia sẻ tệp", "Share file");
  add("stt.shareSave", "Chia sẻ / Lưu", "Share / Save");
  add("stt.savedList", "Bản ghi đã lưu", "Saved recordings");
  add("stt.redown", "Tải lại", "Download again");
  add("stt.delRec", "Xóa", "Delete");
  add("stt.recSaved", "Đã lưu bản ghi.", "The recording was saved.");
  add("stt.recSaveFail", "Chưa lưu được bản ghi vào máy.", "The recording could not be stored on this device.");
  add("stt.recFileOnly", "Đã tải tệp xuống, nhưng chưa giữ được bản sao trong ứng dụng.", "The file was downloaded, but a copy could not be kept in the app.");
  add("stt.downloaded", "Đã tải xuống.", "Downloaded.");
  add("stt.whereAndroid", "Tệp nằm trong ứng dụng Files hoặc thư mục Tải xuống (Download).", "The file is in the Files app or the Download folder.");
  add("stt.whereIos", "Tệp nằm trong ứng dụng Tệp (Files) › Tải về.", "The file is in the Files app › Downloads.");
  add("stt.whereDesk", "Tệp nằm trong thư mục Downloads. Trên máy tính bấm Ctrl+J để xem các tệp vừa tải.", "The file is in the Downloads folder. On a computer press Ctrl+J to see recent downloads.");
  add("stt.saved", "Đã tạo {name}", "Saved {name}");
  add("stt.exportFail", "Không tạo được tệp.", "Could not build the file.");
  add("stt.shared", "Đã mở bảng chia sẻ.", "The share sheet is open.");
  add("stt.shareFail", "Máy này không chia sẻ được tệp. Hãy dùng nút tải xuống.", "This device cannot share a file. Use a download button.");
  add("stt.fileReady", "{name} · {size} · {dur}", "{name} · {size} · {dur}");
  add("stt.badType", "Chỉ nhận mp3, m4a, wav, ogg, webm, mp4.", "Only mp3, m4a, wav, ogg, webm and mp4 are accepted.");
  add("stt.reading", "Đang đọc tệp…", "Reading the file…");
  add("stt.decodeFail", "Trình duyệt không đọc được âm thanh trong tệp này.", "This browser could not read the audio in this file.");
  add("stt.noRec", "Trình duyệt này không ghi được từ micro. Hãy chọn một tệp.", "This browser cannot record from the microphone. Choose a file instead.");
  add("stt.micDeny", "Chưa được dùng micro. Hãy cho phép trong trình duyệt, hoặc chọn một tệp.", "Microphone access was not granted. Allow it in the browser, or choose a file.");
  add("stt.recording", "Đang ghi. Màn hình sẽ cố giữ sáng.", "Recording. The screen will try to stay awake.");
  add("stt.paused", "Đang tạm dừng.", "Paused.");
  add("stt.wakeOn", "Đang giữ màn hình sáng trong lúc ghi.", "The screen stays awake while you record.");
  add("stt.wakeNo", "Trình duyệt không giữ được màn hình sáng. Đừng để máy tự khóa giữa chừng.", "This browser cannot keep the screen awake. Do not let the device lock midway.");
  add("stt.needAudio", "Hãy ghi âm hoặc chọn một tệp trước.", "Record or choose a file first.");
  add("stt.decoding", "Đang chuyển âm thanh về dạng mô hình đọc được…", "Converting the audio for the model…");
  add("stt.downloading", "Đang tải mô hình {name}: {mb} / {total} MB", "Downloading the {name} model: {mb} / {total} MB");
  add("stt.device", "Máy đang chạy bằng {device}.", "Running on {device}.");
  add("stt.webgpu", "WebGPU", "WebGPU");
  add("stt.wasm", "WASM", "WASM");
  add("stt.chunk", "Đoạn {n} / {total}", "Segment {n} / {total}");
  add("stt.sending", "Đang gửi bản ghi ra dịch vụ bên ngoài…", "Sending the recording to the external service…");
  add("stt.longConfirm", "Bản ghi khoảng {n} phút. Điện thoại có thể hết bộ nhớ hoặc chạy lâu hơn thời lượng bản ghi. Tiếp tục?", "This recording is about {n} minutes. A phone may run out of memory or take longer than the recording. Continue?");
  add("stt.tooLong", "Bản ghi dài hơn 3 giờ. Hãy chia thành vài tệp ngắn hơn.", "This recording is longer than 3 hours. Split it into shorter files.");
  add("stt.tooBig", "Tệp lớn hơn khoảng 25 MB nên chế độ nhanh không nhận. Hãy tắt chế độ nhanh để chạy trên máy, hoặc cắt tệp.", "The file is over about 25 MB, so fast mode will not take it. Turn fast mode off to run on this device, or split the file.");
  add("stt.done", "Xong {n} đoạn. Hãy sửa chữ và gán người nói.", "Done, {n} segments. Edit the words and assign speakers.");
  add("stt.emptyOut", "Không nhận được chữ. Thử bản ghi rõ hơn hoặc mô hình lớn hơn.", "No words came back. Try a clearer recording or a larger model.");
  add("stt.stopped", "Đã dừng.", "Stopped.");
  add("stt.stopping", "Sẽ dừng sau đoạn đang chạy…", "Stopping after the current segment…");
  add("stt.onlineFail", "Chế độ nhanh không chạy (máy chủ chưa cập nhật, hết lượt, hoặc lỗi mạng). Tắt ô chế độ nhanh để nhận dạng trên máy.", "Fast mode did not run (the server is not updated, the quota is used up, or the network failed). Turn fast mode off to recognize on this device.");
  add("stt.fail", "Nhận dạng trên máy không xong. Kiểm tra mạng cho lần tải mô hình đầu, rồi thử lại.", "On-device recognition did not finish. Check the network for the first model download, then try again.");
  add("stt.doc.nation", "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", "SOCIALIST REPUBLIC OF VIET NAM");
  add("stt.doc.motto", "Độc lập - Tự do - Hạnh phúc", "Independence - Freedom - Happiness");
  add("stt.doc.title", "BIÊN BẢN CUỘC HỌP", "MEETING MINUTES");
  add("stt.doc.plainTitle", "LỜI THOẠI", "TRANSCRIPT");
  add("stt.doc.content", "I. NỘI DUNG", "I. CONTENT");
  add("stt.doc.noDiar", "Nhãn người nói do người lập biên bản ghi, không phải kết quả tự tách giọng.", "Speaker labels were typed by the person who prepared these minutes. Voices were not separated automatically.");
  add("stt.doc.conclusion", "II. KẾT LUẬN", "II. CONCLUSIONS");
  add("stt.doc.clerk", "THƯ KÝ", "SECRETARY");
  add("stt.doc.chair", "CHỦ TRÌ", "CHAIR");
  add("stt.doc.sign", "(Ký, ghi rõ họ và tên)", "(Sign and write your full name)");

  add("cn.title", "Góc cá nhân — Kỹ năng Kiểm sát", "Personal workspace — Procuratorial Skills");
  add("cn.h1.html", "Góc <span>cá nhân</span>", "Personal <span>workspace</span>");
  add("cn.sub", "Ghim công cụ, ghi chú và sao lưu trên máy này", "Pin tools, keep notes and back up on this device");
  add("cn.local", "Dữ liệu lưu trên trình duyệt máy này, không gửi lên mạng.", "Data stays in this browser on this device and is not sent over the network.");
  add("cn.tabPins", "Mục đã ghim", "Pinned items");
  add("cn.tabRecent", "Mở gần đây", "Recently opened");
  add("cn.tabNotes", "Ghi chú nhanh", "Quick notes");
  add("cn.tabBackup", "Sao lưu", "Backup");
  add("cn.pinsLead", "Chọn công cụ để ghim lên trang chủ. Mục đang ẩn không hiện trong danh sách.", "Choose tools to pin on the home page. Hidden items are not listed.");
  add("cn.clearRecent", "Xóa lịch sử", "Clear history");
  add("cn.recentEmpty", "Chưa có công cụ mở gần đây.", "No recently opened tools.");
  add("cn.noteSearch", "Tìm ghi chú", "Search notes");
  add("cn.noteSearchPh", "Tìm không dấu theo tiêu đề, nhóm hoặc nội dung", "Search titles, groups or content, with or without diacritics");
  add("cn.noteTitle", "Tiêu đề", "Title");
  add("cn.noteTitlePh", "Tiêu đề ghi chú", "Note title");
  add("cn.noteGroup", "Nhóm lĩnh vực", "Field group");
  add("cn.gHs", "Hình sự", "Criminal");
  add("cn.gDs", "Dân sự", "Civil");
  add("cn.gTha", "Thi hành án", "Judgment enforcement");
  add("cn.gVp", "Văn phòng", "Office");
  add("cn.gOther", "Khác", "Other");
  add("cn.noteBody", "Nội dung", "Content");
  add("cn.noteBodyPh", "Nội dung ghi chú", "Note content");
  add("cn.saveNote", "Lưu ghi chú", "Save note");
  add("cn.newNote", "Ghi chú mới", "New note");
  add("cn.noteEmpty", "Chưa có ghi chú.", "No notes yet.");
  add("cn.backupLead", "Xuất hoặc nhập tệp JSON của Góc cá nhân. Tệp không hợp lệ sẽ bị từ chối, dữ liệu hiện tại được giữ nguyên.", "Export or import the Personal workspace JSON file. An invalid file is rejected and current data is kept.");
  add("cn.export", "Xuất tệp JSON", "Export JSON file");
  add("cn.import", "Nhập tệp JSON", "Import JSON file");
  add("td.title", "Từ điển thuật ngữ và viết tắt — Kỹ năng Kiểm sát", "Glossary and abbreviations — Procuratorial Skills");
  add("td.h1.html", "Từ điển <span>thuật ngữ và viết tắt</span>", "Glossary of <span>terms and abbreviations</span>");
  add("td.sub", "Tra cứu nhanh thuật ngữ nghiệp vụ kiểm sát và tố tụng", "Quick lookup of procuracy and procedure terms");
  add("td.lead", "Gõ viết tắt hoặc từ khóa, kể cả khi không dấu. Lọc theo chữ cái và nhóm lĩnh vực. Mỗi thẻ có giải thích ngắn, nút sao chép và lối tắt sang trang kỹ năng khi có.", "Type an abbreviation or keyword, with or without diacritics. Filter by letter and field. Each card has a short explanation, a copy button, and a shortcut to a skills page when one exists.");
  add("td.searchLbl", "Tìm viết tắt hoặc thuật ngữ", "Search an abbreviation or term");
  add("td.searchPh", "Ví dụ: ksv, thqct, kldt, khang nghi, tam giam", "Example: procurator, protest, custody, complaint");
  add("td.az", "Chỉ mục chữ cái", "Letter index");
  add("td.groups", "Nhóm lĩnh vực", "Field groups");
  add("td.empty", "Không có mục khớp.", "No matching entry.");
  add("tc.title", "Tra cứu tội danh và tranh chấp — Kỹ năng Kiểm sát", "Offenses and disputes index — Procuratorial Skills");
  add("tc.h1.html", "Tra cứu <span>tội danh và tranh chấp</span>", "Index of <span>offences and disputes</span>");
  add("tc.sub", "Mục lục nghiệp vụ gắn với thư viện văn bản của ứng dụng", "Working index linked to the app document library");
  add("tc.lead", "Gõ không dấu hoặc số Điều. Chọn một tội danh hoặc nhóm tranh chấp để xem căn cứ đã đối chiếu, văn bản lọc từ kho của ứng dụng và lối tắt sang trang kỹ năng.", "Type without diacritics or an article number. Choose an offence or a dispute group to see the checked legal basis, instruments filtered from the app library, and shortcuts to skills pages.");
  add("tc.searchLbl", "Tìm tội danh, số Điều, nhóm tranh chấp", "Search offences, article numbers or dispute groups");
  add("tc.searchPh", "Ví dụ: trom cap, 173, thua ke, dat dai, ma tuy", "Example: trom cap, 173, thua ke, dat dai, ma tuy");
  add("tc.tabHs", "Hình sự — tội danh", "Criminal — offences");
  add("tc.tabLv", "Lĩnh vực khác — tranh chấp", "Other fields — disputes");
  add("tc.list", "Danh mục", "Catalogue");
  add("tc.pick", "Chọn một mục bên danh sách để xem căn cứ, văn bản liên quan và lối tắt.", "Choose an item in the list to see the legal basis, related instruments and shortcuts.");
  add("tc.guide", "Văn bản hướng dẫn chuyên sâu", "Specialized guidance");
  add("tc.core", "Văn bản nền cốt lõi", "Core instruments");
  add("tc.sparse", "Chưa có văn bản hướng dẫn riêng trong kho; xem thêm ở CSDL.", "No dedicated guidance instrument is in the library yet; see also the legal database.");

  add("cmp.title", "So sánh văn bản — Kỹ năng Kiểm sát", "Compare documents — Procuratorial Skills");
  add("cmp.h1.html", "So sánh <span>văn bản</span>", "Compare <span>documents</span>");
  add("cmp.lead", "Dán văn bản hoặc mở tệp Word (.docx), PDF có lớp chữ, TXT hoặc Markdown. Đối chiếu hai bản ngay trên máy, đánh dấu phần thêm, xóa và sửa.", "Paste text or open a Word (.docx) file, a PDF with a text layer, TXT or Markdown. Compare the two versions on this device and mark additions, deletions and edits.");
  add("cmp.limit", "Mỗi tệp tối đa 20 MB. Tệp hỏng hoặc quá lớn sẽ báo lỗi rõ ràng.", "Each file may be up to 20 MB. A damaged or oversized file shows a clear error.");
  add("cmp.docA", "Văn bản gốc A", "Source document A");
  add("cmp.docB", "Văn bản đối chiếu B", "Comparison document B");
  add("cmp.drop", "Kéo thả tệp vào đây, hoặc chọn tệp", "Drop a file here, or choose a file");
  add("cmp.pick", "Chọn tệp", "Choose file");
  add("cmp.pasteA", "Nội dung văn bản A", "Document A text");
  add("cmp.pasteB", "Nội dung văn bản B", "Document B text");
  add("cmp.phA", "Dán văn bản gốc vào đây", "Paste the source document here");
  add("cmp.phB", "Dán văn bản đối chiếu vào đây", "Paste the comparison document here");
  add("cmp.clearA", "Xóa A", "Clear A");
  add("cmp.clearB", "Xóa B", "Clear B");
  add("cmp.run", "So sánh", "Compare");
  add("cmp.swap", "Đổi chỗ A ↔ B", "Swap A ↔ B");
  add("cmp.sample", "Nạp văn bản mẫu", "Load sample text");
  add("cmp.clearAll", "Xóa nhanh", "Clear all");
  add("cmp.sampleHint", "Văn bản mẫu là dữ liệu giả định để thử công cụ, không phải văn bản thật.", "Sample text is hypothetical data for trying the tool, not a real document.");
  add("cmp.opts", "Tùy chọn so sánh", "Comparison options");
  add("cmp.granLine", "So theo dòng", "Compare by line");
  add("cmp.granWord", "So chi tiết theo từ trong dòng thay đổi", "Compare words inside changed lines");
  add("cmp.optWs", "Bỏ qua khoảng trắng thừa", "Ignore extra whitespace");
  add("cmp.optCase", "Bỏ qua chữ hoa / chữ thường", "Ignore letter case");
  add("cmp.filterAll", "Hiện toàn bộ văn bản", "Show the full documents");
  add("cmp.filterDiff", "Chỉ hiện đoạn khác biệt (kèm ngữ cảnh)", "Show only differences (with context)");
  add("cmp.viewSplit", "Xem song song", "Side-by-side view");
  add("cmp.viewUni", "Xem gộp một cột", "Unified one-column view");
  add("cmp.lgEq", "Giống", "Unchanged");
  add("cmp.lgAdd", "Thêm mới", "Added");
  add("cmp.lgDel", "Bị xóa", "Deleted");
  add("cmp.lgChg", "Sửa đổi", "Changed");
  add("cmp.prev", "Khác biệt trước", "Previous difference");
  add("cmp.next", "Khác biệt sau", "Next difference");
  add("cmp.copySum", "Sao chép tóm tắt", "Copy summary");
  add("cmp.exportHtml", "Xuất tệp HTML", "Export HTML file");
  add("cmp.print", "In / lưu PDF", "Print / save PDF");
  add("cmp.stSame", "Dòng giống", "Unchanged lines");
  add("cmp.stAdd", "Dòng thêm", "Added lines");
  add("cmp.stDel", "Dòng xóa", "Deleted lines");
  add("cmp.stChg", "Dòng sửa", "Changed lines");
  add("cmp.stSim", "Tỷ lệ tương đồng", "Similarity");
  add("cmp.colA", "Văn bản A", "Document A");
  add("cmp.colB", "Văn bản B", "Document B");
  add("cmp.colUni", "Nội dung gộp", "Unified text");
  add("cmp.gap", "… đoạn giống nhau đã ẩn …", "… matching passage hidden …");
  add("cmp.navPos", "Khác biệt {i}/{n}", "Difference {i}/{n}");
  add("cmp.navNone", "Không có khác biệt", "No differences");
  add("cmp.sumTitle", "Tóm tắt khác biệt", "Difference summary");
  add("cmp.pasted", "Văn bản dán", "Pasted text");
  add("cmp.reportTitle", "Báo cáo so sánh văn bản", "Document comparison report");
  add("cmp.sampleName", "Dữ liệu mẫu", "Sample data");
  add("cmp.reading", "Đang đọc tệp…", "Reading file…");
  add("cmp.copied", "Đã sao chép tóm tắt.", "Summary copied.");
  add("cmp.errEmpty", "Hãy dán văn bản hoặc mở tệp cho ít nhất một bên trước khi so sánh.", "Paste text or open a file on at least one side before comparing.");
  add("cmp.errSize", "Tệp vượt quá giới hạn 20 MB.", "The file is larger than the 20 MB limit.");
  add("cmp.errType", "Chỉ nhận tệp .docx, .pdf, .txt hoặc .md.", "Only .docx, .pdf, .txt or .md files are accepted.");
  add("cmp.errDoc", "Tệp .doc cũ: hãy lưu lại thành .docx rồi chọn lại.", "Old .doc files: save as .docx, then choose the file again.");
  add("cmp.errDocx", "Không đọc được tệp .docx. Tệp có thể bị hỏng hoặc không đúng định dạng.", "Could not read the .docx file. It may be damaged or not a valid Word file.");
  add("cmp.errPdf", "Không đọc được tệp PDF. Tệp có thể bị hỏng hoặc không đúng định dạng.", "Could not read the PDF file. It may be damaged or not a valid PDF.");
  add("cmp.errPdfEmpty", "Tệp PDF không có lớp chữ để trích. Hãy dùng công cụ chuyển scan nếu đây là bản scan.", "This PDF has no text layer to extract. Use the scan conversion tool if it is a scanned file.");
  add("cmp.errRead", "Không đọc được tệp.", "Could not read the file.");
  add("cmp.errCopy", "Không sao chép được tóm tắt.", "Could not copy the summary.");
  add("cmp.errLines", "Văn bản quá dài để so sánh (tối đa {n} dòng mỗi bên).", "The text is too long to compare (at most {n} lines on each side).");

  function dict() { return isEn() ? EN : VI; }

  function t(key, vars) {
    var d = dict();
    var s = d[key];
    if (s == null) s = (isEn() ? VI[key] : EN[key]);
    if (s == null) s = key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.split("{" + k + "}").join(vars[k] == null ? "" : String(vars[k]));
      });
    }
    return s;
  }

  function applyAttr(el, attr, key) {
    if (!key) return;
    var flag = "data-i18n-orig-" + attr;
    if (!el.hasAttribute(flag)) el.setAttribute(flag, el.getAttribute(attr) || "");
    var val = isEn() ? (EN[key] != null ? EN[key] : el.getAttribute(flag)) : el.getAttribute(flag);
    if (val != null) el.setAttribute(attr, val);
  }

  function applyEl(el) {
    var key = el.getAttribute("data-i18n");
    var htmlKey = el.getAttribute("data-i18n-html");
    if (htmlKey) {
      if (!el.hasAttribute("data-i18n-orig-html")) el.setAttribute("data-i18n-orig-html", el.innerHTML);
      el.innerHTML = isEn() ? (EN[htmlKey] != null ? EN[htmlKey] : el.getAttribute("data-i18n-orig-html")) : el.getAttribute("data-i18n-orig-html");
    } else if (key) {
      if (!el.hasAttribute("data-i18n-orig")) el.setAttribute("data-i18n-orig", el.textContent);
      var val = isEn() ? (EN[key] != null ? EN[key] : el.getAttribute("data-i18n-orig")) : el.getAttribute("data-i18n-orig");
      if (val != null) {
        /* Giữ icon <i>/<svg> đầu phần tử */
        var keep = [];
        while (el.firstChild && el.firstChild.nodeType === 1 && /^(I|SVG|IMG|BR)$/i.test(el.firstChild.tagName)) {
          keep.push(el.removeChild(el.firstChild));
        }
        el.textContent = val;
        for (var i = keep.length - 1; i >= 0; i--) {
          if (keep[i].tagName !== "BR" && el.firstChild && el.firstChild.nodeType === 3) {
            el.insertBefore(document.createTextNode(" "), el.firstChild);
          }
          el.insertBefore(keep[i], el.firstChild);
        }
      }
    }
    var ph = el.getAttribute("data-i18n-placeholder");
    if (ph) applyAttr(el, "placeholder", ph);
    var ti = el.getAttribute("data-i18n-title");
    if (ti) applyAttr(el, "title", ti);
    var ar = el.getAttribute("data-i18n-aria");
    if (ar) applyAttr(el, "aria-label", ar);
    var al = el.getAttribute("data-i18n-alt");
    if (al) applyAttr(el, "alt", al);
  }

  function decorativeChild(el) {
    return /^(I|SVG|IMG|BR|PATH|USE)$/i.test(el.tagName);
  }

  function isSimpleChrome(el) {
    if (!el || el.nodeType !== 1) return false;
    if (el.hasAttribute("data-i18n") || el.hasAttribute("data-i18n-html") || el.hasAttribute("data-no-i18n") || el.hasAttribute("data-i") || el.closest("[data-i]")) return false;
    if (el.closest("script,style,pre,code,textarea,option,[data-no-i18n],[translate='no'],.preview,.law,.dieu,table")) return false;
    /* Bảng án phí / điều luật giữ nguyên tiếng Việt */
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      if (!decorativeChild(kids[i])) return false;
    }
    return true;
  }

  function setChromeText(el, text) {
    var keep = [];
    while (el.firstChild && el.firstChild.nodeType === 1 && decorativeChild(el.firstChild)) {
      keep.push(el.removeChild(el.firstChild));
    }
    while (el.firstChild) el.removeChild(el.firstChild);
    for (var i = 0; i < keep.length; i++) el.appendChild(keep[i]);
    if (keep.length) el.appendChild(document.createTextNode(" "));
    el.appendChild(document.createTextNode(text));
  }

  function applyPhrases(root) {
    var box = root || document;
    if (!box.querySelectorAll) return;
    var list = box.querySelectorAll("h1,h2,h3,h4,legend,label,button,th,summary,a,.tab,.tab-btn,.kicker,.card-title,.header-title,.header-sub,.hdr p,header p,.muted,.btn,.chip,.kind-chip,p.kicker");
    var cur = stored();
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!isSimpleChrome(el)) continue;
      if (!el.hasAttribute("data-i18n-phrase-orig")) el.setAttribute("data-i18n-phrase-orig", norm(el.textContent));
      var orig = el.getAttribute("data-i18n-phrase-orig");
      var en = ABBR_PHRASE[orig] != null ? ABBR_PHRASE[orig] : PHRASE[orig];
      if (!en) continue;
      if (el.getAttribute("data-i18n-phrase-lang") === cur) continue;
      setChromeText(el, cur === "en" ? abbrEn(en) : orig);
      el.setAttribute("data-i18n-phrase-lang", cur);
    }
    /* placeholder / title thuần Việt đã biết */
    var inputs = box.querySelectorAll("input[placeholder], textarea[placeholder]");
    for (var j = 0; j < inputs.length; j++) {
      var inp = inputs[j];
      if (inp.hasAttribute("data-i18n-placeholder")) continue;
      if (!inp.hasAttribute("data-ph-orig")) inp.setAttribute("data-ph-orig", inp.getAttribute("placeholder") || "");
      var po = inp.getAttribute("data-ph-orig");
      inp.setAttribute("placeholder", cur === "en" && PHRASE[norm(po)] ? abbrEn(PHRASE[norm(po)]) : po);
    }
  }

  function titleKey() {
    var path = (location.pathname || "").replace(/\/+$/, "");
    var keys = Object.keys(PAGE_TITLE).filter(function (k) { return k && k !== "index.html"; })
      .sort(function (a, b) { return b.length - a.length; });
    for (var i = 0; i < keys.length; i++) {
      if (path.endsWith("/" + keys[i]) || path === keys[i] || path.endsWith(keys[i])) return PAGE_TITLE[keys[i]];
    }
    /* Chỉ trang chủ mới dùng khóa index.html (không áp cho AnDanh hay Tool). */
    if (/\/(index\.html)?$/.test(path) && !/\/(AnDanh|Tool|Data)\//.test(path)) return PAGE_TITLE["index.html"] || PAGE_TITLE[""];
    return null;
  }
  function applyTitle() {
    var key = titleKey();
    if (key) document.title = t(key);
    var md = document.querySelector('meta[name="description"]');
    var pathNow = (location.pathname || "").replace(/\/+$/, "");
    var isHome = !/\/(AnDanh|Tool|Data)\//.test(pathNow) && /\/(index\.html)?$/.test(pathNow);
    if (md && isHome) {
      if (!md.hasAttribute("data-i18n-orig-content")) md.setAttribute("data-i18n-orig-content", md.getAttribute("content") || "");
      md.setAttribute("content", isEn()
        ? "Procuracy professional toolkit: time-limit calculators, legal database, document templates, anonymizer, OCR."
        : md.getAttribute("data-i18n-orig-content"));
    }
  }

  function lawNote() {
    var old = document.getElementById("knks-law-note");
    if (old) old.remove();
  }

  function apply(root) {
    if (applying) return;
    applying = true;
    try {
      var box = root || document;
      if (!box.querySelectorAll) return;
      var nodes = box.querySelectorAll("[data-i18n], [data-i18n-html], [data-i18n-placeholder], [data-i18n-title], [data-i18n-aria], [data-i18n-alt]");
      for (var i = 0; i < nodes.length; i++) applyEl(nodes[i]);
      if (box.hasAttribute && (box.hasAttribute("data-i18n") || box.hasAttribute("data-i18n-html"))) applyEl(box);
      applyPhrases(box);
      translateTree(box === document ? (document.body || box) : box);
      if (!root || root === document || root === document.body) {
        applyTitle();
        lawNote();
        if (isEn() && document.title && (VN_RE.test(document.title) || hasAbbr(document.title) || document._knksTitleOrig)) {
          if (!document._knksTitleOrig) document._knksTitleOrig = document.title;
          document.title = translate(document._knksTitleOrig);
        } else if (!isEn() && document._knksTitleOrig) {
          var key = titleKey();
          document.title = key ? t(key) : document._knksTitleOrig;
        }
        syncSwitcher();
      }
    } finally {
      applying = false;
    }
  }

  function css() {
    if (document.getElementById("knks-i18n-css")) return;
    var s = document.createElement("style");
    s.id = "knks-i18n-css";
    s.textContent =
      ".lang-switch{display:inline-flex;align-items:center;height:44px;padding:3px;gap:0;border:1px solid var(--slate-200,#e2e8f0);border-radius:12px;background:#fff;font:inherit;font-weight:800;font-size:12px;letter-spacing:.04em;line-height:1}" +
      ".lang-switch button{border:0;background:transparent;min-width:34px;height:36px;border-radius:9px;font:inherit;font-weight:800;cursor:pointer;color:var(--slate-700,#334155);padding:0 8px}" +
      ".lang-switch button[aria-pressed=true]{background:var(--sky-dark,#1e5a8a);color:#fff}" +
      ".lang-switch .lang-sep{opacity:.35;padding:0 1px;user-select:none}" +
      ".lang-switch.compact{height:28px;border-radius:6px;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.12);padding:2px}" +
      ".lang-switch.compact button{min-width:26px;height:24px;border-radius:5px;padding:0 6px;font-size:11px;color:rgba(255,255,255,.8)}" +
      ".lang-switch.compact button[aria-pressed=true]{background:rgba(255,255,255,.2);color:#fff}" +
      ".theme-fab{display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
      "#landing-page .lang-switch:not(.compact){background:rgba(6,21,48,.72);border-color:rgba(232,198,117,.38)}" +
      "#landing-page .lang-switch:not(.compact) button{color:#e8c675}" +
      "#landing-page .lang-switch:not(.compact) button[aria-pressed=true]{background:#1e5a8a;color:#fff}" +
      "html[data-theme=dark] .lang-switch:not(.compact){background:#15202b;border-color:#2c3d4e}" +
      "html[data-theme=dark] .lang-switch:not(.compact) button{color:#94a3b8}" +
      "html[data-theme=dark] .lang-switch:not(.compact) button[aria-pressed=true]{background:#1e5a8a;color:#fff}" +
      ".lang-switch.floating{position:fixed;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:9990;box-shadow:0 4px 16px rgba(0,0,0,.12)}" +
      ".hdr .lang-switch,.header .lang-switch,header.header .lang-switch{margin-left:auto;background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.28)}" +
      ".hdr .lang-switch button,header.header .lang-switch button,.header .lang-switch button{color:#fff}" +
      ".hdr .lang-switch button[aria-pressed=true],header.header .lang-switch button[aria-pressed=true]{background:rgba(255,255,255,.22)}" +
      ".hdr,.header.header{position:relative}" +
      ".knks-law-note{margin:10px 16px 0;padding:8px 12px;border-radius:10px;background:#fff8e1;border:1px solid #ffe082;color:#6d4c00;font:12px/1.5 'Be Vietnam Pro',Arial,sans-serif}" +
      "html[data-theme=dark] .knks-law-note{background:#2a2410;border-color:#5c4b14;color:#fde68a}" +
      "#dv-modal .dv-lang{display:flex;gap:8px;margin:0 0 14px}" +
      "#dv-modal .dv-lang button{flex:1;min-height:44px;border-radius:12px;border:1px solid #cbd5e1;background:transparent;font:inherit;font-weight:800;cursor:pointer;color:inherit}" +
      "#dv-modal .dv-lang button[aria-pressed=true]{background:#1e5a8a;border-color:#1e5a8a;color:#fff}";
    document.head.appendChild(s);
  }

  function switcherHtml(compact) {
    var cur = stored();
    return '<div class="lang-switch' + (compact ? " compact" : "") + '" role="group" aria-label="' + t("lang.group") + '">' +
      '<button type="button" data-knks-lang="vi" aria-pressed="' + (cur === "vi" ? "true" : "false") + '" title="Tiếng Việt">VI</button>' +
      '<span class="lang-sep" aria-hidden="true">|</span>' +
      '<button type="button" data-knks-lang="en" aria-pressed="' + (cur === "en" ? "true" : "false") + '" title="English">EN</button>' +
      "</div>";
  }

  function syncSwitcher() {
    var cur = stored(), all = document.querySelectorAll(".lang-switch, .dv-lang");
    for (var i = 0; i < all.length; i++) {
      all[i].setAttribute("aria-label", t("lang.group"));
      var btns = all[i].querySelectorAll("[data-knks-lang]");
      for (var j = 0; j < btns.length; j++) {
        btns[j].setAttribute("aria-pressed", btns[j].getAttribute("data-knks-lang") === cur ? "true" : "false");
      }
    }
  }

  function placeSwitcher(el, compact) {
    var wrap = document.createElement("div");
    wrap.innerHTML = switcherHtml(compact);
    var node = wrap.firstElementChild;
    el.parentNode.insertBefore(node, el.nextSibling);
    return node;
  }

  function mountSwitcher() {
    css();
    if (!document.body) return;
    var existing = document.querySelectorAll(".lang-switch");
    if (existing.length) { syncSwitcher(); return; }
    var themes = document.querySelectorAll(".theme-switch");
    if (themes.length) {
      for (var i = 0; i < themes.length; i++) {
        placeSwitcher(themes[i], themes[i].classList.contains("compact"));
      }
      syncSwitcher();
      return;
    }
    var hdr = document.querySelector("header.hdr, .hdr, header.header, .header");
    if (hdr) {
      var wrap = document.createElement("div");
      wrap.innerHTML = switcherHtml(false);
      var node = wrap.firstElementChild;
      /* Đưa vào hàng tiêu đề nếu header là flex */
      hdr.appendChild(node);
      var cs = global.getComputedStyle ? getComputedStyle(hdr) : null;
      if (cs && cs.display.indexOf("flex") === -1) {
        node.classList.add("floating");
      }
      syncSwitcher();
      return;
    }
    var wrap2 = document.createElement("div");
    wrap2.innerHTML = switcherHtml(false);
    var node2 = wrap2.firstElementChild;
    node2.classList.add("floating");
    document.body.appendChild(node2);
    syncSwitcher();
  }

  function set(next, opts) {
    if (next !== "en" && next !== "vi") return;
    var cur = stored();
    try { localStorage.setItem(KEY, next); } catch (e) {}
    document.documentElement.lang = next;
    document.documentElement.setAttribute("data-lang", next);
    apply(document);
    syncSwitcher();
    try {
      global.dispatchEvent(new CustomEvent("knks-lang", { detail: next }));
      global.dispatchEvent(new CustomEvent("knks-i18n", { detail: next }));
      if (global.parent && global.parent !== global) global.parent.postMessage({ knksLang: next }, "*");
      var frames = document.querySelectorAll("iframe");
      for (var i = 0; i < frames.length; i++) {
        try { frames[i].contentWindow.postMessage({ knksLang: next }, "*"); } catch (e2) {}
      }
    } catch (e3) {}
    if (cur !== next) {
      for (var j = 0; j < listeners.length; j++) {
        try { listeners[j](next); } catch (e4) {}
      }
    }
  }

  function onChange(fn) { if (typeof fn === "function") listeners.push(fn); }

  /* Áp lang sớm để tránh nháy sai ngôn ngữ */
  try {
    document.documentElement.lang = stored();
    document.documentElement.setAttribute("data-lang", stored());
  } catch (e) {}

  function watchMutations() {
    if (!document.body || document.documentElement.hasAttribute("data-i18n-watch")) return;
    document.documentElement.setAttribute("data-i18n-watch", "1");
    var tmr = null;
    try {
      new MutationObserver(function (ms) {
        if (applying) return;
        var need = false;
        for (var i = 0; i < ms.length; i++) {
          var rec = ms[i];
          if (rec.addedNodes && rec.addedNodes.length) { need = true; break; }
          if (rec.type === "characterData" && rec.target && rec.target.nodeType === 3) {
            var val = rec.target.nodeValue || "";
            if (VN_RE.test(val) && val !== rec.target._knksTranslated) {
              rec.target._knksOrig = val;
              need = true;
              break;
            }
          }
        }
        if (!need) return;
        clearTimeout(tmr);
        tmr = setTimeout(function () { apply(document.body); }, 40);
      }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  }
  function boot() {
    css();
    wrapDialogs();
  addPhrases({
    "Tài liệu tham khảo": "Reference materials",
    "Hành chính — Khiếu kiện, quyết định hành chính": "Administrative cases — lawsuits and administrative decisions",
    "DÂN SỰ • Đất đai, GCN, chuyển nhượng": "Civil — land, certificates, transfers",
    "DÂN SỰ • Hôn nhân, ly hôn, cấp dưỡng": "Civil — marriage, divorce, support",
    "DÂN SỰ • Thừa kế, di chúc, di sản": "Civil — inheritance, wills, estates",
    "DÂN SỰ • Tranh chấp, hợp đồng, tài sản": "Civil — disputes, contracts, property",
    "DÂN SỰ • Bồi thường, hợp đồng, tài sản": "Civil — compensation, contracts, property",
    "DÂN SỰ • Lao động, BHXH": "Civil — labour and social insurance",
    "Câu hỏi trong Cẩm nang tra cứu nghiệp vụ kiểm sát, bản 01/11/2026, thuộc mục này.": "Questions in the Procuracy practice lookup handbook, edition 01/11/2026, filed under this section.",
    "Câu hỏi – đáp về khiếu kiện, quyết định hành chính và thi hành án hành chính trong Cẩm nang tra cứu, bản 01/11/2026.": "Questions and answers on administrative lawsuits, administrative decisions and enforcement of administrative judgments in the lookup handbook, edition 01/11/2026.",
    "Câu hỏi – đáp về đất đai, giấy chứng nhận và chuyển nhượng trong Cẩm nang tra cứu, bản 01/11/2026.": "Questions and answers on land, land-use certificates and transfers in the lookup handbook, edition 01/11/2026.",
    "Câu hỏi – đáp về hôn nhân, ly hôn và cấp dưỡng trong Cẩm nang tra cứu, bản 01/11/2026.": "Questions and answers on marriage, divorce and support in the lookup handbook, edition 01/11/2026.",
    "Câu hỏi – đáp về thừa kế, di chúc và di sản trong Cẩm nang tra cứu, bản 01/11/2026.": "Questions and answers on inheritance, wills and estates in the lookup handbook, edition 01/11/2026.",
    "Câu hỏi – đáp về tranh chấp, hợp đồng và tài sản trong Cẩm nang tra cứu, bản 01/11/2026.": "Questions and answers on disputes, contracts and property in the lookup handbook, edition 01/11/2026.",
    "Câu hỏi – đáp về bồi thường thiệt hại và hợp đồng trong Cẩm nang tra cứu, bản 01/11/2026.": "Questions and answers on compensation for damage and contracts in the lookup handbook, edition 01/11/2026.",
    "Câu hỏi – đáp về lao động và bảo hiểm xã hội trong Cẩm nang tra cứu, bản 01/11/2026.": "Questions and answers on labour and social insurance in the lookup handbook, edition 01/11/2026.",
    "Cẩm nang tra cứu nghiệp vụ kiểm sát": "Procuracy practice lookup handbook",
    "Bản 01/11/2026": "Edition 01/11/2026",
    "BẢN THỬ NGHIỆM NỘI BỘ. Chưa phê duyệt phát hành; phải đối chiếu pháp luật hiện hành và kiểm soát bí mật nhà nước.": "INTERNAL TRIAL COMPILATION. Not approved for release; it must be checked against current law and state-secret controls.",
    "Mục này chưa có nội dung nào trong Cẩm nang tra cứu nghiệp vụ kiểm sát, bản 01/11/2026, khớp đúng nội dung của mục.": "This section has no matching entry in the Procuracy practice lookup handbook, edition 01/11/2026.",
    "Đang tải tài liệu tham khảo.": "Loading reference materials.",
    "Không tải được tài liệu tham khảo.": "Could not load the reference materials.",
    "Tìm trong danh sách": "Find in this list",
    "Không có nội dung khớp từ khóa.": "No entry matches the keyword.",
    "Xem thêm": "Show more",
    "Mở liên kết": "Open link",
    "Nguồn": "Source",
    "Thử lại": "Try again",
    "Quyết định phân công Kiểm sát viên": "Decision on assignment of the Prosecutor",
    "Quyết định phân công KSV": "Decision on assignment of the Prosecutor",
    "Quyết định phân công": "Assignment decision",
    "Viện kiểm sát nhân dân thành phố Cần Thơ": "People's Procuracy of Can Tho City",
    "Viện kiểm sát nhân dân thành phố": "Municipal People's Procuracy",
    "Soạn Quyết định phân công KSV": "Draft a prosecutor assignment decision",
    "Thời hạn tạm giam": "Temporary detention time limit",
    "Thời hạn tạm giữ": "Custody time limit",
    "Kỹ năng ứng dụng trong nghiệp vụ Kiểm sát": "Applied skills in procuratorial work"
  });

    if (global.__KNKS_PHRASE_QUEUE) {
      var q0 = global.__KNKS_PHRASE_QUEUE;
      global.__KNKS_PHRASE_QUEUE = [];
      for (var qi = 0; qi < q0.length; qi++) {
        if (q0[qi].phrases) addPhrases(q0[qi].phrases);
        else if (q0[qi].words) addWords(q0[qi].words);
        else if (q0[qi].abbrPhrases) addAbbrPhrases(q0[qi].abbrPhrases);
        else addPhrases(q0[qi]);
      }
    }
    rebuildPhraseIndex();
    apply(document);
    mountSwitcher();
    watchMutations();
    loadPacks().then(function () {
      apply(document);
      mountSwitcher();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var b = t.closest("[data-knks-lang]");
    if (!b) return;
    e.preventDefault();
    set(b.getAttribute("data-knks-lang"));
  });

  global.addEventListener("storage", function (e) {
    if (e.key === KEY) set(stored());
  });
  global.addEventListener("message", function (e) {
    var d = e && e.data;
    if (d && (d.knksLang === "vi" || d.knksLang === "en")) {
      if (d.knksLang !== stored()) set(d.knksLang);
    }
  });

  global.KNKS_I18N = {
    KEY: KEY, t: t, lang: lang, isEn: isEn, set: set, apply: apply,
    onChange: onChange, PHRASE: PHRASE, VI: VI, EN: EN,
    addPhrases: addPhrases, addWords: addWords, translate: translate,
    loadPacks: loadPacks, placeName: function (n) { return PLACE_EN[n] || n; },
    WORDS: WORDS, abbrEn: abbrEn, ABBR_EN: ABBR_EN, ABBR_KEYS: ABBR_KEYS, addAbbrPhrases: addAbbrPhrases,
    /* kiểm tra bản dịch (scripts): chuỗi có dịch được theo cụm không, hay rơi xuống dịch từng từ */
    isPhraseCovered: function (s) { var n = norm(s); return exactPhrase(n) != null || smartTranslate(n, 0) != null; }
  };
})(window);
