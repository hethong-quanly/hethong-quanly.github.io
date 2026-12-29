/* Nội dung hướng dẫn song ngữ. Không liệt kê mục đang ẩn trên trang chủ. */
(function (g) {
  "use strict";
  g.KNKS_HDSD = {
    tools: [
      { id: "hoi-dap-nghiep-vu", href: "../../hoi-dap.html", vi: "Hỏi đáp nghiệp vụ", en: "Professional Q&A" },
      { id: "giai-quyet-kn-tc", href: "../../Tool/GiaiQuyetKnTc/index.html", vi: "Giải quyết khiếu nại, tố cáo", en: "Complaints and denunciations" },
      { id: "kiem-sat-thads", href: "../../Tool/KiemSatThads/index.html", vi: "Kiểm sát thi hành án dân sự, hành chính", en: "Civil and administrative judgment enforcement" },
      { id: "kiem-sat-thahs", href: "../../Tool/KiemSatThahs/index.html", vi: "Kiểm sát thi hành án hình sự", en: "Criminal judgment execution" },
      { id: "kiem-sat-an-hs", href: "../../Tool/KiemSatAnHs/index.html", vi: "Kiểm sát án hình sự", en: "Criminal case supervision" },
      { id: "kiem-sat-an-ds", href: "../../Tool/KiemSatAnDs/index.html", vi: "Kỹ năng kiểm sát án dân sự, KDTM, hành chính, lao động", en: "Civil, commercial, administrative and labour cases" },
      { id: "nghiep-vu-van-phong", href: "../../Tool/NghiepVuVanPhong/index.html", vi: "Nghiệp vụ văn phòng", en: "Office professional skills" },
      { id: "co-so-van-ban-pl", href: "../../Tool/CoSoVanBanPhapLuat/index.html", vi: "Thư viện Pháp luật", en: "Legal Library" },
      { id: "tra-cuu-linh-vuc", href: "../../Tool/TraCuuLinhVuc/index.html", vi: "Tra cứu tội danh và tranh chấp", en: "Offences and disputes index" },
      { id: "tu-dien-thuat-ngu", href: "../../Tool/TuDienThuatNgu/index.html", vi: "Từ điển thuật ngữ và viết tắt", en: "Glossary and abbreviations" },
      { id: "goc-ca-nhan", href: "../../Tool/GocCaNhan/index.html", vi: "Góc cá nhân", en: "Personal workspace" },
      { id: "huong-dan-su-dung", href: "../../Tool/HuongDanSuDung/index.html", vi: "Hướng dẫn sử dụng", en: "User guide" },
      { id: "khoi-kien-cong-ich", href: "../../Tool/KhoiKienCongIch/index.html", vi: "Khởi kiện công ích", en: "Public-interest lawsuits" },
      { id: "tinh-lai-suat", href: "../../Tool/App_tinh_lai_suat/index.html", vi: "Tính lãi suất", en: "Interest calculator" },
      { id: "tinh-an-phi", href: "../../Tool/App_DS/index.html", vi: "Án phí, lệ phí và phí thi hành án dân sự", en: "Court fees and enforcement fees" },
      { id: "tinh-tuoi-thoi-han", href: "../../Data/TinhTuoiThoiHan.html", vi: "Tính tuổi — Tính thời hạn", en: "Age and time-limit calculator" },
      { id: "huong-dan-so-do-tu-duy", href: "../../Data/HuongDan.html", vi: "Tạo sơ đồ tư duy", en: "Mind-map guide" },
      { id: "an-danh-tool", href: "../../AnDanh/index.html", vi: "Ẩn danh văn bản", en: "Anonymize documents" },
      { id: "file-renamer-tool", href: "../../Tool/FileRenamer/index.html", vi: "Đổi tên file hàng loạt", en: "Batch file rename" },
      { id: "docx-to-md-tool", href: "../../Tool/DocxToMd/index.html", vi: "Word sang Markdown", en: "Word to Markdown" },
      { id: "scan-pdf-word", href: "../../Tool/ScanPdfWord/index.html", vi: "Scan, PDF sang Word", en: "Scan and PDF to Word" },
      { id: "so-sanh-van-ban", href: "../../Tool/SoSanhVanBan/index.html", vi: "So sánh văn bản", en: "Compare documents" },
      { id: "bien-ban-hop", href: "../../Tool/BienBanHop/index.html", vi: "Giọng nói thành văn bản", en: "Speech to text" },
      { id: "tro-ly-ao", href: "../../Tool/TroLyAoKiemSat/index.html", vi: "Trợ lý ảo kiểm sát văn bản", en: "Document supervision assistant" }
    ],
    chapters: [
      {
        id: "bat-dau",
        title: { vi: "1. Bắt đầu nhanh và cài đặt", en: "1. Quick start and setup" },
        lead: { vi: "Mở phần mềm, chọn đơn vị hoặc bỏ qua, đổi giao diện, đổi ngôn ngữ và cài lên màn hình chính.", en: "Open the app, choose a work unit or skip, switch theme and language, and install it on the home screen." },
        blocks: [
          {
            id: "mo-app",
            title: { vi: "Mở phần mềm", en: "Open the app" },
            purpose: { vi: "Vào trang chủ để thấy danh mục công cụ.", en: "Reach the home page and see the tool catalogue." },
            steps: {
              vi: ["Mở trình duyệt và vào https://kynangkiemsat.web.app hoặc mở biểu tượng đã cài.", "Ở màn hình chào, bấm logo hoặc dòng chữ để vào danh mục chính.", "Trên trang chủ, bấm thẻ công cụ để mở. Nút ngôi sao trên thẻ dùng để ghim."],
              en: ["Open a browser and go to https://kynangkiemsat.web.app, or open the installed icon.", "On the welcome screen, tap the logo or the caption to enter the main catalogue.", "On the home page, tap a tool card to open it. The star on a card pins that tool."]
            },
            tip: { vi: "Thêm ?vao=1 vào địa chỉ trang chủ để bỏ qua màn hình chào.", en: "Add ?vao=1 to the home address to skip the welcome screen." }
          },
          {
            id: "don-vi",
            title: { vi: "Chọn đơn vị hoặc bỏ qua", en: "Choose a work unit or skip" },
            purpose: { vi: "Điền sẵn tên cơ quan trên một số mẫu, hoặc dùng ngay mà không chọn.", en: "Pre-fill the agency name on some templates, or start without choosing." },
            steps: {
              vi: ["Khi hộp thoại đơn vị hiện ra, chọn cấp và đơn vị rồi xác nhận.", "Nếu chưa muốn chọn, bấm bỏ qua. Phần mềm vẫn dùng được.", "Sau này bấm nút Đơn vị công tác trên trang chủ để đổi lại."],
              en: ["When the work-unit dialog appears, choose the level and unit, then confirm.", "If you prefer not to choose yet, skip. The app still works.", "Later, tap Work unit on the home page to change it."]
            },
            tip: { vi: "Lựa chọn đơn vị chỉ lưu trên trình duyệt của máy này.", en: "The work-unit choice is stored only in this browser on this device." }
          },
          {
            id: "giao-dien",
            title: { vi: "Chuyển giao diện sáng hoặc tối", en: "Switch light or dark theme" },
            purpose: { vi: "Đổi nền sáng hoặc tối cho dễ đọc.", en: "Switch a light or dark background for easier reading." },
            steps: {
              vi: ["Trên trang chủ hoặc trong từng công cụ, tìm cụm nút Sáng / Tối.", "Bấm Sáng hoặc Tối. Lựa chọn được ghi nhớ cho lần mở sau."],
              en: ["On the home page or inside a tool, find the Light / Dark control.", "Tap Light or Dark. The choice is remembered the next time you open the app."]
            },
            tip: { vi: "Có thể đổi giao diện cả khi đang mở một công cụ, trên thanh dưới cùng.", en: "You can also switch theme while a tool is open, from the bottom bar." }
          },
          {
            id: "ngon-ngu",
            title: { vi: "Đổi ngôn ngữ Việt / Anh", en: "Switch Vietnamese / English" },
            purpose: { vi: "Xem giao diện bằng tiếng Việt hoặc tiếng Anh.", en: "View the interface in Vietnamese or English." },
            steps: {
              vi: ["Cạnh nút Sáng / Tối có cụm VI | EN.", "Bấm EN để chuyển tiếng Anh, bấm VI để trở lại tiếng Việt.", "Nguyên văn điều luật và mẫu quyết định vẫn giữ tiếng Việt; giao diện có nhãn tiếng Anh."],
              en: ["Next to Light / Dark is the VI | EN control.", "Tap EN for English, or VI to return to Vietnamese.", "Official article wording and decision templates stay in Vietnamese; the interface shows English labels."]
            },
            tip: { vi: "Ngôn ngữ được lưu trên máy, áp dụng cho trang chủ và các công cụ.", en: "The language is saved on the device and applies to the home page and tools." }
          },
          {
            id: "cai-pwa",
            title: { vi: "Cài lên màn hình chính", en: "Install on the home screen" },
            purpose: { vi: "Mở phần mềm như một ứng dụng, không cần vào lại địa chỉ web.", en: "Open the software like an app, without typing the web address again." },
            steps: {
              vi: ["Trên trang chủ, bấm Cài đặt, hoặc mở trang Tải ứng dụng ở chân trang.", "iPhone / iPad: mở bằng Safari, bấm Chia sẻ rồi Thêm vào Màn hình chính.", "Android: dùng banner Cài đặt, menu Chrome, hoặc tải bản Android từ trang Tải ứng dụng.", "Máy tính: dùng biểu tượng Cài đặt trên thanh địa chỉ Chrome / Edge, hoặc tải bộ cài Windows từ trang Tải ứng dụng."],
              en: ["On the home page, tap Install, or open Download app in the footer.", "iPhone / iPad: open in Safari, tap Share, then Add to Home Screen.", "Android: use the Install banner, the Chrome menu, or download the Android build from Download app.", "Computer: use the Install icon on the Chrome / Edge address bar, or download the Windows installer from Download app."]
            },
            tip: { vi: "Lần đầu nên mở khi có mạng để trình duyệt lưu sẵn các trang công cụ.", en: "Open once while online so the browser can store the tool pages." },
            toolId: null,
            href: "../../cai-dat.html",
            openLabel: { vi: "Mở trang Tải ứng dụng", en: "Open Download app" }
          }
        ]
      },
      {
        id: "tim-nhanh",
        title: { vi: "2. Tìm kiếm nhanh toàn ứng dụng và Góc cá nhân", en: "2. App-wide quick search and Personal workspace" },
        lead: { vi: "Tìm công cụ, văn bản, tội danh, thuật ngữ và điều bình luận; ghim lối tắt; ghi chú và sao lưu trên máy.", en: "Search tools, instruments, offences, terms and commentary articles; pin shortcuts; keep notes and backups on the device." },
        blocks: [
          {
            id: "phim-tat-tim",
            title: { vi: "Mở ô tìm nhanh", en: "Open quick search" },
            purpose: { vi: "Tìm xuyên suốt năm nguồn mà không cần mở từng thẻ.", en: "Search five sources without opening each card." },
            steps: {
              vi: ["Vào trang chủ (danh mục chính).", "Bấm ô Tìm công cụ, văn bản, tội danh, thuật ngữ… hoặc nhấn Ctrl+K (máy Mac: Cmd+K) hoặc phím /.", "Gõ từ khóa, kể cả khi không dấu. Kết quả chia theo nhóm: công cụ, văn bản, tội danh và tranh chấp, thuật ngữ, bình luận khoa học hình sự.", "Bấm một kết quả để mở đúng công cụ. Nhấn Esc hoặc nút Esc để đóng ô tìm."],
              en: ["Go to the home page (main catalogue).", "Click the search box, or press Ctrl+K (Cmd+K on a Mac) or the / key.", "Type a keyword, with or without diacritics. Results are grouped as tools, instruments, offences and disputes, terms, and criminal-law commentary.", "Tap a result to open the matching tool. Press Esc or the Esc button to close search."]
            },
            tip: { vi: "Phím tắt tìm nhanh chỉ hoạt động khi đang ở trang chủ, không khi đang mở một công cụ.", en: "Quick-search shortcuts work on the home page, not while a tool is open." }
          },
          {
            id: "ghim",
            title: { vi: "Ghim công cụ ra trang chủ", en: "Pin tools to the home page" },
            purpose: { vi: "Đưa công cụ hay dùng lên hàng lối tắt phía trên danh mục.", en: "Place frequently used tools in the shortcut row above the catalogue." },
            steps: {
              vi: ["Trên thẻ trang chủ, bấm ngôi sao để ghim hoặc bỏ ghim.", "Hoặc mở Góc cá nhân, tab Mục đã ghim, rồi chọn công cụ.", "Hàng lối tắt hiện phía trên lưới thẻ. Bấm tên để mở lại."],
              en: ["On a home card, tap the star to pin or unpin.", "Or open Personal workspace, Pinned items, and choose tools.", "The shortcut row appears above the card grid. Tap a name to reopen."]
            },
            tip: { vi: "Mục đang ẩn trên trang chủ không hiện trong danh sách ghim.", en: "Items hidden on the home page are not listed for pinning." },
            toolId: "goc-ca-nhan"
          },
          {
            id: "gan-day-ghi-chu",
            title: { vi: "Mở gần đây và ghi chú nhanh", en: "Recently opened items and quick notes" },
            purpose: { vi: "Quay lại công cụ vừa dùng và lưu ghi chú ngắn trên máy.", en: "Return to tools you just used and keep short notes on the device." },
            steps: {
              vi: ["Mở Góc cá nhân từ trang chủ.", "Tab Mở gần đây liệt kê tối đa 8 công cụ vừa mở. Có thể xóa lịch sử.", "Tab Ghi chú nhanh: nhập tiêu đề, nhóm lĩnh vực, nội dung rồi Lưu ghi chú. Tìm ghi chú không dấu.", "Ghim ghi chú quan trọng lên đầu danh sách."],
              en: ["Open Personal workspace from the home page.", "Recently opened lists up to 8 tools. You can clear the history.", "Quick notes: enter a title, field group and content, then Save note. Search notes without diacritics.", "Pin an important note to the top of the list."]
            },
            tip: { vi: "Ghi chú không gửi lên mạng.", en: "Notes are not sent over the network." },
            toolId: "goc-ca-nhan"
          },
          {
            id: "sao-luu-json",
            title: { vi: "Sao lưu và khôi phục tệp .json", en: "Back up and restore a .json file" },
            purpose: { vi: "Giữ bản sao ghim, lịch sử mở và ghi chú khi đổi máy hoặc xóa dữ liệu trình duyệt.", en: "Keep a copy of pins, recent history and notes when changing devices or clearing browser data." },
            steps: {
              vi: ["Mở Góc cá nhân, tab Sao lưu.", "Bấm Xuất tệp JSON và lưu tệp vào máy.", "Khi cần khôi phục, bấm Nhập tệp JSON và chọn đúng tệp đã xuất.", "Tệp không hợp lệ sẽ bị từ chối; dữ liệu hiện tại được giữ nguyên."],
              en: ["Open Personal workspace, Backup.", "Tap Export JSON file and save it on the device.", "To restore, tap Import JSON file and choose the file you exported.", "An invalid file is rejected and current data is kept."]
            },
            tip: { vi: "Nên xuất bản sao định kỳ, nhất là trước khi xóa dữ liệu trình duyệt.", en: "Export a copy regularly, especially before clearing browser data." },
            toolId: "goc-ca-nhan"
          }
        ]
      },
      {
        id: "ky-nang",
        title: { vi: "3. Kỹ năng kiểm sát theo từng lĩnh vực", en: "3. Supervision skills by field" },
        lead: { vi: "Mỗi trang kỹ năng có phương pháp, tính hạn, bảng tra cứu và biểu mẫu khi đã có tệp. Một số trang có thêm trợ lý ảo kiểm sát văn bản.", en: "Each skills page has methods, time limits, lookup tables and forms when files are available. Some pages also include the document supervision assistant." },
        blocks: [
          {
            id: "an-hs",
            title: { vi: "Kiểm sát án hình sự", en: "Criminal case supervision" },
            purpose: { vi: "Theo dõi quá trình thực hành quyền công tố và kiểm sát án hình sự: nguồn tin, phê chuẩn, điều tra, truy tố, xét xử; kèm biểu mẫu và tính hạn.", en: "Follow prosecution and criminal-case supervision: crime reports, approvals, investigation, prosecution and trial, with forms and time limits." },
            steps: {
              vi: ["Mở thẻ Kiểm sát án hình sự trên trang chủ.", "Dùng các tab: Phương pháp kiểm sát; Hồ sơ · phê chuẩn; Biểu mẫu; Tính hạn; Bảng tra cứu; Bình luận khoa học hình sự; Sổ việc.", "Tab Bình luận khoa học hình sự hiện có 7 chương PDF, mục lục 209 điều và trình xem PDF tích hợp. Chọn chương, chọn điều, đọc ngay trên trang.", "Số điều trong bộ bình luận theo Bộ luật Hình sự năm 2026, khác với Bộ luật Hình sự năm 2015."],
              en: ["Open the Criminal case supervision card on the home page.", "Use the tabs: supervision method; case file and approvals; forms; time limits; lookup table; Criminal Law Commentary; work register.", "Criminal Law Commentary currently has 7 PDF chapters, an index of 209 articles and a built-in PDF reader. Choose a chapter, choose an article, and read it on the page.", "Article numbers in the commentary follow the 2026 Criminal Code, which differ from the 2015 Criminal Code."]
            },
            tip: { vi: "Có thể mở thẳng một điều bình luận từ ô tìm nhanh trên trang chủ.", en: "You can open a commentary article directly from home-page quick search." },
            toolId: "kiem-sat-an-hs"
          },
          {
            id: "an-ds",
            title: { vi: "Kiểm sát án dân sự, kinh doanh thương mại, hành chính, lao động", en: "Civil, commercial, administrative and labour cases" },
            purpose: { vi: "Phương pháp kiểm sát, tính hạn tố tụng và biểu mẫu dân sự; phần việc khác gồm kinh doanh thương mại, hành chính, lao động.", en: "Supervision methods, procedure time limits and civil forms; the other-matters section covers commercial, administrative and labour work." },
            steps: {
              vi: ["Mở thẻ kỹ năng án dân sự trên trang chủ.", "Chọn mục Kỹ năng kiểm sát án dân sự hoặc mục việc khác theo quy định.", "Dùng tab Phương pháp kiểm sát, Biểu mẫu, Tính hạn, Bảng tra cứu.", "Hiện tải được 70 mẫu dân sự. Một số mẫu hành chính, hòa giải, đối thoại chưa có tệp trên phần mềm."],
              en: ["Open the civil-case skills card on the home page.", "Choose civil-case skills or the other-matters section.", "Use the tabs for method, forms, time limits and lookup.", "The 70 civil forms can be downloaded. Some administrative, mediation and dialogue forms do not yet have files in the app."]
            },
            tip: { vi: "Đối chiếu lại hạn và mẫu với văn bản đang có hiệu lực trước khi dùng.", en: "Check time limits and forms against the instrument currently in force before use." },
            toolId: "kiem-sat-an-ds"
          },
          {
            id: "thads",
            title: { vi: "Kiểm sát thi hành án dân sự và hành chính", en: "Civil and administrative judgment enforcement" },
            purpose: { vi: "Tính hạn thi hành án, phí, hạ giá; xem phương pháp kiểm sát kê biên, giao tài sản và việc thi hành án hành chính.", en: "Calculate enforcement time limits, fees and price reductions; read methods for attachment, delivery of assets and administrative enforcement." },
            steps: {
              vi: ["Mở thẻ Kiểm sát thi hành án dân sự, hành chính.", "Chọn mục dân sự hoặc mục hành chính.", "Dùng tab Phương pháp kiểm sát, Tính hạn, Hạ giá, Phí thi hành án, Bảng tra cứu, Sổ việc."],
              en: ["Open the civil and administrative judgment enforcement card.", "Choose the civil section or the administrative section.", "Use the tabs for method, time limits, price reduction, enforcement fees, lookup and work register."]
            },
            tip: { vi: "Kết quả tính hạn chỉ để hỗ trợ; đối chiếu hồ sơ và văn bản áp dụng.", en: "Calculated deadlines are aids only; check the file and the applicable instrument." },
            toolId: "kiem-sat-thads"
          },
          {
            id: "thahs",
            title: { vi: "Kiểm sát thi hành án hình sự", en: "Criminal judgment execution" },
            purpose: { vi: "Hồ sơ tạm giữ, tạm giam, phạm nhân; chế độ và lưu ký; tính hạn, biểu mẫu và sổ việc.", en: "Custody, detention and prisoner records; regimes and deposits; time limits, forms and a work register." },
            steps: {
              vi: ["Mở thẻ Kiểm sát thi hành án hình sự.", "Dùng tab Phương pháp kiểm sát, Hồ sơ, Biểu mẫu, Chế độ · lưu ký, Tính hạn, Bảng tra cứu, Sổ việc."],
              en: ["Open the Criminal judgment execution card.", "Use the tabs for method, records, forms, regimes and deposits, time limits, lookup and work register."]
            },
            tip: { vi: "Biểu mẫu trên trang theo danh mục đã đưa vào phần mềm; đối chiếu bản giấy khi cần đóng dấu.", en: "Forms on the page follow the catalogue loaded in the app; check the paper copy when a stamp is required." },
            toolId: "kiem-sat-thahs"
          },
          {
            id: "kntc",
            title: { vi: "Giải quyết khiếu nại, tố cáo", en: "Complaints and denunciations" },
            purpose: { vi: "Tính hạn thụ lý, xác minh, giải quyết đơn; xem bảng tra cứu và quy trình kỹ năng.", en: "Calculate time limits for accepting, verifying and settling petitions; read the lookup table and skill steps." },
            steps: {
              vi: ["Mở thẻ giải quyết khiếu nại, tố cáo.", "Dùng tab Tính hạn, Bảng tra cứu, Quy trình kỹ năng, Sổ việc."],
              en: ["Open the complaints and denunciations card.", "Use the tabs for time limits, lookup, skill steps and work register."]
            },
            tip: { vi: "Nhập đúng ngày nhận đơn và loại việc trước khi tính hạn.", en: "Enter the receipt date and the type of matter before calculating a deadline." },
            toolId: "giai-quyet-kn-tc"
          },
          {
            id: "cong-ich",
            title: { vi: "Khởi kiện vụ án dân sự công ích", en: "Public-interest civil lawsuits" },
            purpose: { vi: "Hướng dẫn nghiệp vụ, biểu mẫu và soạn thảo theo Nghị quyết số 205: tiếp nhận, chứng cứ, kiến nghị, khởi kiện.", en: "Professional guidance, forms and drafting under Resolution No. 205: intake, evidence, recommendations and filing." },
            steps: {
              vi: ["Mở thẻ Khởi kiện công ích trên trang chủ.", "Mở Danh mục, chọn đề mục để đọc hướng dẫn.", "Khi có biểu mẫu, dùng nút tải về trên trang."],
              en: ["Open the Public-interest lawsuits card on the home page.", "Open the menu and choose a heading to read the guidance.", "When a form is available, use the download button on the page."]
            },
            tip: { vi: "Trang này có danh mục riêng; dùng ô tìm trên trang để lọc tiêu chí và biểu mẫu.", en: "This page has its own menu; use the on-page search to filter criteria and forms." },
            toolId: "khoi-kien-cong-ich"
          },
          {
            id: "van-phong",
            title: { vi: "Nghiệp vụ văn phòng", en: "Office professional skills" },
            purpose: { vi: "Văn thư, lưu trữ, tài sản, thống kê, chỉ tiêu và tính hạn công tác văn phòng.", en: "Records, archives, assets, statistics, indicators and office time limits." },
            steps: {
              vi: ["Mở thẻ Nghiệp vụ văn phòng.", "Dùng tab Quy trình, Tính hạn, Chỉ tiêu, Bảng tra cứu, Sổ việc."],
              en: ["Open the Office professional skills card.", "Use the tabs for procedures, time limits, indicators, lookup and work register."]
            },
            tip: { vi: "Biểu mẫu thống kê tải từ chính trang này khi đã có tệp.", en: "Statistical forms download from this page when a file is available." },
            toolId: "nghiep-vu-van-phong"
          },
          {
            id: "hoi-dap",
            title: { vi: "Hỏi đáp nghiệp vụ", en: "Professional Q&A" },
            purpose: { vi: "Diễn đàn trao đổi nghiệp vụ theo lĩnh vực. Mục này cần kết nối mạng.", en: "A professional discussion forum by field. This item needs a network connection." },
            steps: {
              vi: ["Mở thẻ Hỏi đáp nghiệp vụ trên trang chủ.", "Đọc hoặc gửi trao đổi theo hướng dẫn trên trang.", "Không đưa tài liệu mật hoặc thông tin cá nhân chưa ẩn danh."],
              en: ["Open the Professional Q&A card on the home page.", "Read or post according to the instructions on that page.", "Do not post classified documents or personal data that has not been anonymized."]
            },
            tip: { vi: "Khi mất mạng, thẻ này bị làm mờ vì cần kết nối.", en: "When the device is offline, this card is dimmed because it needs a connection." },
            toolId: "hoi-dap-nghiep-vu"
          },
          {
            id: "tro-ly",
            title: { vi: "Trợ lý ảo kiểm sát văn bản", en: "Document supervision assistant" },
            purpose: { vi: "Hỗ trợ rà soát bản án, quyết định thi hành án và quyết định giải quyết khiếu nại, tố cáo. Lối vào chính nằm trên các trang kỹ năng tương ứng.", en: "Help review judgments, enforcement decisions and decisions settling complaints and denunciations. The main entry is on the matching skills pages." },
            steps: {
              vi: ["Mở trang kỹ năng án hình sự, án dân sự, thi hành án hoặc khiếu nại tố cáo.", "Tìm phần trợ lý ảo kiểm sát văn bản trên trang đó.", "Dán hoặc nhập nội dung đã được phép xử lý, rồi đọc gợi ý. Kết quả chỉ để tham khảo."],
              en: ["Open the skills page for criminal cases, civil cases, judgment enforcement, or complaints and denunciations.", "Find the document supervision assistant on that page.", "Paste or enter content you are allowed to process, then read the suggestions. Results are for reference only."]
            },
            tip: { vi: "Che thông tin cá nhân trước khi đưa văn bản vào trợ lý.", en: "Mask personal data before putting a document into the assistant." },
            toolId: "tro-ly-ao"
          }
        ]
      },
      {
        id: "kho-tra-cuu",
        title: { vi: "4. Kho văn bản và tra cứu chuyên sâu", en: "4. Legal library and in-depth lookup" },
        lead: { vi: "Tra cứu văn bản, tội danh, nhóm tranh chấp, thuật ngữ và viết tắt ngay trong phần mềm.", en: "Look up instruments, offences, dispute groups, terms and abbreviations inside the app." },
        blocks: [
          {
            id: "thu-vien",
            title: { vi: "Thư viện Pháp luật", en: "Legal Library" },
            purpose: { vi: "Tra cứu bộ luật, luật, nghị định, thông tư, nghị quyết, quyết định, quy trình, án lệ và thông báo rút kinh nghiệm. Kho hiện có 679 văn bản.", en: "Look up codes, laws, decrees, circulars, resolutions, decisions, procedures, precedents and lessons-learned notices. The library currently holds 679 instruments." },
            steps: {
              vi: ["Mở thẻ Thư viện Pháp luật.", "Gõ số hiệu hoặc tên văn bản, hoặc lọc theo loại và lĩnh vực.", "Mở một văn bản để xem thông tin đã lưu trong kho của ứng dụng."],
              en: ["Open the Legal Library card.", "Type a number or title, or filter by type and field.", "Open an instrument to read the details stored in the app library."]
            },
            tip: { vi: "Ô tìm nhanh trên trang chủ cũng tìm được văn bản trong kho này.", en: "Home-page quick search also finds instruments in this library." },
            toolId: "co-so-van-ban-pl"
          },
          {
            id: "toi-danh",
            title: { vi: "Tra cứu tội danh và tranh chấp", en: "Offences and disputes index" },
            purpose: { vi: "Mục lục 95 tội danh theo chương Bộ luật Hình sự năm 2015 và 30 nhóm tranh chấp, việc kiểm sát. Tìm không dấu, mở trang kỹ năng tương ứng.", en: "An index of 95 offences by chapter of the 2015 Criminal Code, plus 30 dispute and supervision groups. Search without diacritics and open the matching skills page." },
            steps: {
              vi: ["Mở thẻ Tra cứu tội danh và tranh chấp.", "Gõ tên tội danh, số điều hoặc nhóm tranh chấp.", "Mở mục để xem văn bản liên quan trong kho và lối tắt sang trang kỹ năng."],
              en: ["Open the Offences and disputes card.", "Type an offence name, article number or dispute group.", "Open an item to see related instruments in the library and a shortcut to the skills page."]
            },
            tip: { vi: "Mục lục tội danh trên trang này theo Bộ luật Hình sự năm 2015, khác với mục lục bình luận khoa học hình sự.", en: "The offence index on this page follows the 2015 Criminal Code, unlike the Criminal Law Commentary index." },
            toolId: "tra-cuu-linh-vuc"
          },
          {
            id: "tu-dien",
            title: { vi: "Từ điển thuật ngữ và viết tắt", en: "Glossary and abbreviations" },
            purpose: { vi: "129 mục thuật ngữ và viết tắt kiểm sát, tố tụng. Tìm không dấu, lọc A–Z và nhóm lĩnh vực, sao chép nhanh.", en: "129 procuracy and procedure terms and abbreviations. Search without diacritics, filter A–Z and by field, and copy an entry." },
            steps: {
              vi: ["Mở thẻ Từ điển thuật ngữ và viết tắt.", "Gõ viết tắt hoặc từ khóa, hoặc chọn chữ cái / nhóm.", "Bấm Sao chép trên thẻ cần dùng. Nếu có lối tắt, mở trang kỹ năng liên quan."],
              en: ["Open the Glossary and abbreviations card.", "Type an abbreviation or keyword, or choose a letter or field.", "Tap Copy on the entry you need. If a shortcut exists, open the related skills page."]
            },
            tip: { vi: "Ô tìm nhanh trên trang chủ cũng trả về mục từ điển.", en: "Home-page quick search also returns glossary entries." },
            toolId: "tu-dien-thuat-ngu"
          }
        ]
      },
      {
        id: "cong-cu",
        title: { vi: "5. Công cụ tính toán và hỗ trợ nghiệp vụ", en: "5. Calculators and professional utilities" },
        lead: { vi: "Các công cụ đang hiện trên trang chủ, ngoài các trang kỹ năng và kho tra cứu đã nêu ở trên.", en: "Utilities currently shown on the home page, besides the skills pages and lookup tools above." },
        blocks: [
          {
            id: "so-sanh",
            title: { vi: "So sánh văn bản", en: "Compare documents" },
            purpose: { vi: "Đối chiếu hai văn bản theo dòng hoặc theo từ; nhận chữ dán hoặc tệp Word, PDF, TXT, Markdown; xem song song hoặc gộp; xuất HTML hoặc in.", en: "Compare two documents by line or by word; paste text or open Word, PDF, TXT or Markdown files; view side by side or unified; export HTML or print." },
            steps: {
              vi: ["Mở thẻ So sánh văn bản.", "Dán nội dung hoặc chọn tệp cho văn bản A và văn bản B. Mỗi tệp tối đa 20 MB.", "Chọn so theo dòng hoặc theo từ, xem song song hoặc gộp một cột, rồi bấm So sánh.", "Dùng Xuất tệp HTML hoặc In / lưu PDF khi cần lưu kết quả."],
              en: ["Open the Compare documents card.", "Paste text or choose files for document A and document B. Each file may be up to 20 MB.", "Choose line or word comparison, side-by-side or unified view, then tap Compare.", "Use Export HTML or Print / save PDF when you need to keep the result."]
            },
            tip: { vi: "Có nút Nạp văn bản mẫu để thử; đó là dữ liệu giả định, không phải văn bản thật.", en: "Load sample texts to try the tool; those samples are fictional, not real documents." },
            toolId: "so-sanh-van-ban"
          },
          {
            id: "lai-suat",
            title: { vi: "Tính lãi suất", en: "Interest calculator" },
            purpose: { vi: "Tính lãi trong hạn, lãi quá hạn và lãi chậm trả trong giao dịch dân sự.", en: "Calculate in-term interest, overdue interest and late-payment interest in civil transactions." },
            steps: {
              vi: ["Mở thẻ Tính lãi suất.", "Nhập số tiền, mức lãi và khoảng thời gian theo các ô trên trang.", "Xem kết quả và đối chiếu với thỏa thuận, bản án hoặc quyết định."],
              en: ["Open the Interest calculator card.", "Enter the amount, rate and period in the fields on the page.", "Read the result and check it against the agreement, judgment or decision."]
            },
            tip: { vi: "Ghi lại giả định đã nhập nếu cần đưa vào hồ sơ.", en: "Note the assumptions you entered if the figure will go into a file." },
            toolId: "tinh-lai-suat"
          },
          {
            id: "an-phi",
            title: { vi: "Án phí, lệ phí và phí thi hành án dân sự", en: "Court fees and civil enforcement fees" },
            purpose: { vi: "Tính án phí, lệ phí và phí thi hành án dân sự theo mức đang được cài trong công cụ.", en: "Calculate court fees, charges and civil enforcement fees using the rates built into the tool." },
            steps: {
              vi: ["Mở thẻ án phí, lệ phí.", "Chọn loại việc và nhập giá trị hoặc thông tin được yêu cầu.", "Đọc kết quả và đối chiếu với nghị quyết, thông tư đang áp dụng."],
              en: ["Open the court-fee card.", "Choose the type of matter and enter the value or details requested.", "Read the result and check it against the resolution or circular in force."]
            },
            tip: { vi: "Khi văn bản mức phí thay đổi, đối chiếu lại trước khi dùng số liệu.", en: "When fee instruments change, check the figures again before use." },
            toolId: "tinh-an-phi"
          },
          {
            id: "thoi-han",
            title: { vi: "Tính tuổi — Tính thời hạn", en: "Age and time-limit calculator" },
            purpose: { vi: "Tính tuổi, cộng trừ ngày tháng, và hỗ trợ kiểm soát thời hạn tạm giữ, tạm giam, thời hạn tố tụng.", en: "Calculate age, add or subtract dates, and help track custody, detention and procedure time limits." },
            steps: {
              vi: ["Mở thẻ Tính tuổi — Tính thời hạn.", "Chọn phần cần tính: tuổi, khoảng thời gian, tạm giữ, tạm giam hoặc thời hạn tố tụng.", "Nhập mốc thời gian rồi xem kết quả."],
              en: ["Open the Age and time-limit calculator card.", "Choose age, a date span, custody, detention or a procedure time limit.", "Enter the starting point and read the result."]
            },
            tip: { vi: "Thời hạn tố tụng có quy tắc ngày nghỉ khác với tạm giữ, tạm giam; chọn đúng phần trước khi tính.", en: "Procedure time limits treat rest days differently from custody and detention; choose the correct section first." },
            toolId: "tinh-tuoi-thoi-han"
          },
          {
            id: "so-do",
            title: { vi: "Tạo sơ đồ tư duy", en: "Mind-map guide" },
            purpose: { vi: "Hướng dẫn thao tác và bộ câu lệnh mẫu để tạo sơ đồ tư duy.", en: "Step-by-step operations and sample prompts for building mind maps." },
            steps: {
              vi: ["Mở thẻ Tạo sơ đồ tư duy.", "Làm theo các bước trên trang hướng dẫn.", "Sao chép câu lệnh mẫu nếu trang có sẵn."],
              en: ["Open the Mind-map guide card.", "Follow the steps on the guide page.", "Copy a sample prompt if the page provides one."]
            },
            tip: { vi: "Đây là trang hướng dẫn, không phải trình vẽ sơ đồ đầy đủ trong phần mềm.", en: "This is a guide page, not a full diagram editor inside the app." },
            toolId: "huong-dan-so-do-tu-duy"
          },
          {
            id: "an-danh",
            title: { vi: "Ẩn danh văn bản", en: "Anonymize documents" },
            purpose: { vi: "Che họ tên, số giấy tờ, điện thoại, địa chỉ và thông tin tương tự trong tệp Word hoặc TXT trên trình duyệt.", en: "Mask names, ID numbers, phone numbers, addresses and similar data in Word or TXT files in the browser." },
            steps: {
              vi: ["Mở thẻ ẩn danh văn bản.", "Chọn tệp hoặc dán nội dung.", "Chạy ẩn danh, rà lại kết quả rồi tải tệp đã che."],
              en: ["Open the anonymize-documents card.", "Choose a file or paste text.", "Run anonymization, review the result, then download the masked file."]
            },
            tip: { vi: "Luôn đọc lại bản đã che trước khi công bố hoặc đưa cho công cụ khác.", en: "Always re-read the masked copy before publishing it or giving it to another tool." },
            toolId: "an-danh-tool"
          },
          {
            id: "doi-ten",
            title: { vi: "Đổi tên file hàng loạt", en: "Batch file rename" },
            purpose: { vi: "Chuẩn hóa tên tệp hoặc đánh số hàng loạt trên trình duyệt.", en: "Normalize file names or number files in batch in the browser." },
            steps: {
              vi: ["Mở thẻ đổi tên file.", "Chọn các tệp cần đổi.", "Chọn cách đặt tên, xem trước, rồi tải về hoặc đổi trực tiếp nếu trình duyệt hỗ trợ."],
              en: ["Open the batch-rename card.", "Choose the files to rename.", "Pick a naming rule, preview, then download or rename in place if the browser allows it."]
            },
            tip: { vi: "Giữ bản gốc cho đến khi đã kiểm tra tên mới.", en: "Keep the originals until you have checked the new names." },
            toolId: "file-renamer-tool"
          },
          {
            id: "word-md",
            title: { vi: "Chuyển Word sang Markdown", en: "Word to Markdown" },
            purpose: { vi: "Chuyển tệp .docx sang Markdown, giữ tiêu đề, danh sách và bảng.", en: "Convert a .docx file to Markdown while keeping headings, lists and tables." },
            steps: {
              vi: ["Mở thẻ Word sang Markdown.", "Chọn tệp .docx.", "Sao chép hoặc tải kết quả Markdown."],
              en: ["Open the Word to Markdown card.", "Choose a .docx file.", "Copy or download the Markdown result."]
            },
            tip: { vi: "Tệp được xử lý trên máy, không gửi đi.", en: "The file is processed on the device and is not uploaded." },
            toolId: "docx-to-md-tool"
          },
          {
            id: "scan",
            title: { vi: "Scan, ảnh và PDF sang Word hoặc Markdown", en: "Scans, photos and PDFs to Word or Markdown" },
            purpose: { vi: "Chụp hoặc mở bản scan, nhận dạng chữ tiếng Việt, xuất PDF, Word, Markdown hoặc TXT.", en: "Capture or open a scan, recognize Vietnamese text, and export PDF, Word, Markdown or TXT." },
            steps: {
              vi: ["Mở thẻ scan, PDF sang Word.", "Chụp bằng camera hoặc chọn tệp ảnh / PDF.", "Nắn góc nếu cần, chạy nhận dạng chữ, rồi xuất định dạng mong muốn."],
              en: ["Open the scan and PDF to Word card.", "Capture with the camera or choose image / PDF files.", "Straighten corners if needed, run text recognition, then export the format you need."]
            },
            tip: { vi: "Nếu đang có trang scan chưa xuất, phần mềm sẽ hỏi trước khi đóng công cụ.", en: "If scan pages have not been exported, the app asks before closing the tool." },
            toolId: "scan-pdf-word"
          },
          {
            id: "giong-noi",
            title: { vi: "Chuyển giọng nói thành văn bản", en: "Speech to text" },
            purpose: { vi: "Ghi âm hoặc mở tệp âm thanh, nhận lời nói và xuất biên bản Word.", en: "Record or open an audio file, recognize speech and export Word minutes." },
            steps: {
              vi: ["Mở thẻ giọng nói thành văn bản.", "Ghi âm hoặc chọn tệp âm thanh / video.", "Chờ nhận dạng, sửa lại lời nếu cần, rồi xuất biên bản Word."],
              en: ["Open the speech-to-text card.", "Record or choose an audio / video file.", "Wait for recognition, edit the text if needed, then export Word minutes."]
            },
            tip: { vi: "Âm thanh ở lại trên máy, trừ khi bạn tự bật chế độ nhanh.", en: "Audio stays on the device unless you turn on fast mode yourself." },
            toolId: "bien-ban-hop"
          }
        ]
      },
      {
        id: "luu-tru",
        title: { vi: "6. Lưu trữ dữ liệu, sao lưu và câu hỏi thường gặp", en: "6. Data storage, backup and FAQ" },
        lead: { vi: "Dữ liệu cá nhân nằm trên trình duyệt của thiết bị. Sao lưu định kỳ và tải lại khi có bản mới.", en: "Personal data stays in the browser on the device. Back up regularly and reload when an update is available." },
        blocks: [
          {
            id: "du-lieu-cuc-bo",
            title: { vi: "Dữ liệu lưu ở đâu", en: "Where data is stored" },
            purpose: { vi: "Hiểu phạm vi lưu trữ để không mất ghim, ghi chú và lựa chọn giao diện.", en: "Know what is stored so pins, notes and display choices are not lost." },
            steps: {
              vi: ["Ghim, mở gần đây, ghi chú, ngôn ngữ, giao diện và đơn vị công tác lưu trên trình duyệt của máy đang dùng.", "Các công cụ tính toán và chuyển tệp phần lớn xử lý trên máy.", "Hỏi đáp nghiệp vụ cần mạng. Một số trang có thể mở dịch vụ ngoài nếu bạn chủ động chọn."],
              en: ["Pins, recent items, notes, language, theme and work unit are stored in the browser on the device in use.", "Calculators and file converters mostly run on the device.", "Professional Q&A needs a network. Some pages may open an outside service if you choose to."]
            },
            tip: { vi: "Xóa dữ liệu trình duyệt sẽ xóa ghim và ghi chú, trừ khi đã xuất tệp JSON.", en: "Clearing browser data removes pins and notes unless you have exported a JSON file." },
            toolId: "goc-ca-nhan"
          },
          {
            id: "sao-luu-dinh-ky",
            title: { vi: "Sao lưu JSON định kỳ", en: "Regular JSON backup" },
            purpose: { vi: "Có bản sao để khôi phục Góc cá nhân.", en: "Keep a copy so Personal workspace can be restored." },
            steps: {
              vi: ["Mở Góc cá nhân → Sao lưu → Xuất tệp JSON.", "Cất tệp ở thư mục riêng trên máy hoặc ổ lưu trữ của đơn vị theo quy định nội bộ.", "Khi đổi máy, nhập lại đúng tệp đó."],
              en: ["Open Personal workspace → Backup → Export JSON file.", "Keep the file in a private folder on the device or on unit storage, following internal rules.", "When changing devices, import that same file."]
            },
            tip: { vi: "Đặt tên tệp kèm ngày xuất để dễ chọn bản mới nhất.", en: "Put the export date in the file name so the latest copy is easy to find." },
            toolId: "goc-ca-nhan"
          },
          {
            id: "cap-nhat",
            title: { vi: "Tải lại khi có bản mới", en: "Reload when an update is available" },
            purpose: { vi: "Nhận trang và công cụ mới sau khi phần mềm được cập nhật.", en: "Receive new pages and tools after the app is updated." },
            steps: {
              vi: ["Khi có bản mới, góc dưới màn hình hiện thông báo Có bản mới.", "Bấm Tải lại.", "Nếu chưa thấy thay đổi, đóng hẳn thẻ trình duyệt hoặc ứng dụng đã cài rồi mở lại khi có mạng."],
              en: ["When an update is ready, the bottom of the screen shows Update available.", "Tap Reload.", "If you still do not see the change, fully close the browser tab or installed app, then open it again while online."]
            },
            tip: { vi: "Bản Word của hướng dẫn tải từ nút trên đầu trang này; tệp Word không nằm trong bộ nhớ đệm cài đặt.", en: "The Word copy of this guide downloads from the button at the top of this page; the Word file is not stored in the install cache." }
          },
          {
            id: "cau-hoi",
            title: { vi: "Câu hỏi thường gặp", en: "Frequently asked questions" },
            purpose: { vi: "Giải đáp nhanh các tình huống hay gặp khi mới dùng.", en: "Quick answers for common first-use situations." },
            steps: {
              vi: ["Không thấy một thẻ trên trang chủ: dùng ô tìm nhanh, hoặc kiểm tra thẻ đã bị bỏ ghim.", "Tìm không ra kết quả: thử từ khóa ngắn hơn, bỏ dấu, hoặc mở đúng công cụ rồi tìm bên trong.", "Muốn in hướng dẫn: bấm In / Xuất PDF, rồi chọn máy in hoặc lưu PDF.", "Muốn gửi đồng nghiệp: tải bản Word (.docx) trên đầu trang."],
              en: ["A card is missing on the home page: use quick search, or check whether it was unpinned.", "Search finds nothing: try a shorter keyword, omit diacritics, or open the tool and search inside it.", "To print this guide: tap Print / Export PDF, then choose a printer or save as PDF.", "To share with a colleague: download the Word file (.docx) from the top of this page."]
            },
            tip: { vi: "Nút Hướng dẫn trên thanh đầu trang chủ mở lại trang này bất cứ lúc nào.", en: "The Guide button on the home-page header reopens this page at any time." }
          }
        ]
      }
    ]
  };
})(typeof window !== "undefined" ? window : globalThis);
