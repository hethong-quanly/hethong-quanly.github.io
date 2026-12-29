/* Mục lục tra cứu tội danh và nhóm tranh chấp.
   Tên tội danh và số Điều lấy từ mục lục Bộ luật Hình sự 2015 (sửa đổi, bổ sung 2017),
   đối chiếu Công báo và mục lục đã công bố. Không ghi tội danh ngoài danh mục này. */
(function (g) {
  "use strict";

  var CHUONG = [
    { id: "13", so: "XIII", ten: "Các tội xâm phạm an ninh quốc gia", tenEn: "Offences against national security", dieu: "108–122" },
    { id: "14", so: "XIV", ten: "Các tội xâm phạm tính mạng, sức khỏe, nhân phẩm, danh dự của con người", tenEn: "Offences against life, health, dignity and honour", dieu: "123–156" },
    { id: "15", so: "XV", ten: "Các tội xâm phạm quyền tự do của con người, quyền tự do, dân chủ của công dân", tenEn: "Offences against personal liberty and citizens' democratic freedoms", dieu: "157–167" },
    { id: "16", so: "XVI", ten: "Các tội xâm phạm sở hữu", tenEn: "Offences against property", dieu: "168–180" },
    { id: "17", so: "XVII", ten: "Các tội xâm phạm chế độ hôn nhân và gia đình", tenEn: "Offences against marriage and family", dieu: "181–187" },
    { id: "18", so: "XVIII", ten: "Các tội xâm phạm trật tự quản lý kinh tế", tenEn: "Offences against economic management order", dieu: "188–234" },
    { id: "19", so: "XIX", ten: "Các tội phạm về môi trường", tenEn: "Environmental offences", dieu: "235–246" },
    { id: "20", so: "XX", ten: "Các tội phạm về ma túy", tenEn: "Drug offences", dieu: "247–259" },
    { id: "21", so: "XXI", ten: "Các tội xâm phạm an toàn công cộng, trật tự công cộng", tenEn: "Offences against public safety and public order", dieu: "260–329" },
    { id: "22", so: "XXII", ten: "Các tội xâm phạm trật tự quản lý hành chính", tenEn: "Offences against administrative management order", dieu: "330–351" },
    { id: "23", so: "XXIII", ten: "Các tội phạm về chức vụ", tenEn: "Office-related offences", dieu: "352–366" },
    { id: "24", so: "XXIV", ten: "Các tội xâm phạm hoạt động tư pháp", tenEn: "Offences against judicial operations", dieu: "367–391" },
    { id: "25", so: "XXV", ten: "Các tội xâm phạm nghĩa vụ, trách nhiệm của quân nhân", tenEn: "Offences against military duties", dieu: "392–420" },
    { id: "26", so: "XXVI", ten: "Các tội phá hoại hòa bình, chống loài người và tội phạm chiến tranh", tenEn: "Crimes against peace, humanity and war crimes", dieu: "421–425" }
  ];

  function toi(dieu, chuong, ten, tenEn, keys) {
    return { id: "hs-" + dieu, dieu: dieu, chuong: chuong, ten: ten, tenEn: tenEn, keys: keys || "" };
  }

  var TOI = [
    toi(108, "13", "Tội phản bội Tổ quốc", "High treason", "phan boi to quoc"),
    toi(109, "13", "Tội hoạt động nhằm lật đổ chính quyền nhân dân", "Activities aimed at overthrowing the people's administration", "lat do chinh quyen"),
    toi(110, "13", "Tội gián điệp", "Espionage", "gian diep"),
    toi(113, "13", "Tội khủng bố nhằm chống chính quyền nhân dân", "Terrorism against the people's administration", "khung bo chong chinh quyen"),
    toi(117, "13", "Tội làm, tàng trữ, phát tán hoặc tuyên truyền thông tin, tài liệu, vật phẩm nhằm chống Nhà nước Cộng hòa xã hội chủ nghĩa Việt Nam", "Making, storing, spreading or propagandising information against the State", "tuyen truyen chong nha nuoc"),
    toi(123, "14", "Tội giết người", "Murder", "giet nguoi"),
    toi(124, "14", "Tội giết hoặc vứt bỏ con mới đẻ", "Killing or abandoning a newborn", "giet con moi de"),
    toi(128, "14", "Tội vô ý làm chết người", "Involuntary manslaughter", "vo y lam chet nguoi"),
    toi(129, "14", "Tội vô ý làm chết người do vi phạm quy tắc nghề nghiệp hoặc quy tắc hành chính", "Involuntary manslaughter by breach of professional or administrative rules", "vo y nghe nghiep"),
    toi(130, "14", "Tội bức tử", "Driving a person to suicide", "buc tu"),
    toi(134, "14", "Tội cố ý gây thương tích hoặc gây tổn hại cho sức khỏe của người khác", "Intentionally inflicting injury or harming health", "co y gay thuong tich thuong tich"),
    toi(138, "14", "Tội vô ý gây thương tích hoặc gây tổn hại cho sức khỏe của người khác", "Involuntarily inflicting injury or harming health", "vo y gay thuong tich"),
    toi(140, "14", "Tội hành hạ người khác", "Ill-treating another person", "hanh ha"),
    toi(141, "14", "Tội hiếp dâm", "Rape", "hiep dam"),
    toi(142, "14", "Tội hiếp dâm người dưới 16 tuổi", "Rape of a person under 16", "hiep dam duoi 16"),
    toi(143, "14", "Tội cưỡng dâm", "Forcible sexual intercourse", "cuong dam"),
    toi(146, "14", "Tội dâm ô đối với người dưới 16 tuổi", "Sexual abuse of a person under 16", "dam o"),
    toi(150, "14", "Tội mua bán người", "Human trafficking", "mua ban nguoi"),
    toi(151, "14", "Tội mua bán người dưới 16 tuổi", "Trafficking of a person under 16", "mua ban nguoi duoi 16"),
    toi(155, "14", "Tội làm nhục người khác", "Humiliating another person", "lam nhuc"),
    toi(156, "14", "Tội vu khống", "Slander", "vu khong"),
    toi(157, "15", "Tội bắt, giữ hoặc giam người trái pháp luật", "Illegal arrest, detention or confinement", "bat giu giam trai phap luat"),
    toi(158, "15", "Tội xâm phạm chỗ ở của người khác", "Infringement of another person's dwelling", "xam pham cho o"),
    toi(168, "16", "Tội cướp tài sản", "Robbery", "cuop tai san"),
    toi(169, "16", "Tội bắt cóc nhằm chiếm đoạt tài sản", "Kidnapping for property", "bat coc"),
    toi(170, "16", "Tội cưỡng đoạt tài sản", "Extortion of property", "cuong doat"),
    toi(171, "16", "Tội cướp giật tài sản", "Snatching of property", "cuop giat"),
    toi(172, "16", "Tội công nhiên chiếm đoạt tài sản", "Open appropriation of property", "cong nhien chiem doat"),
    toi(173, "16", "Tội trộm cắp tài sản", "Theft of property", "trom cap trom cap tai san"),
    toi(174, "16", "Tội lừa đảo chiếm đoạt tài sản", "Fraudulent appropriation of property", "lua dao"),
    toi(175, "16", "Tội lạm dụng tín nhiệm chiếm đoạt tài sản", "Abuse of trust to appropriate property", "lam dung tin nhiem"),
    toi(176, "16", "Tội chiếm giữ trái phép tài sản", "Illegal retention of property", "chiem giu trai phep"),
    toi(178, "16", "Tội hủy hoại hoặc cố ý làm hư hỏng tài sản", "Destroying or deliberately damaging property", "huy hoai tai san"),
    toi(182, "17", "Tội vi phạm chế độ một vợ, một chồng", "Violation of monogamy", "mot vo mot chong"),
    toi(185, "17", "Tội ngược đãi hoặc hành hạ ông bà, cha mẹ, vợ chồng, con, cháu hoặc người có công nuôi dưỡng mình", "Ill-treatment of family members or caregivers", "nguoc dai"),
    toi(186, "17", "Tội từ chối hoặc trốn tránh nghĩa vụ cấp dưỡng", "Refusal or evasion of maintenance duty", "cap duong"),
    toi(188, "18", "Tội buôn lậu", "Smuggling", "buon lau"),
    toi(190, "18", "Tội sản xuất, buôn bán hàng cấm", "Manufacturing or trading banned goods", "hang cam"),
    toi(192, "18", "Tội sản xuất, buôn bán hàng giả", "Manufacturing or trading counterfeit goods", "hang gia"),
    toi(193, "18", "Tội sản xuất, buôn bán hàng giả là lương thực, thực phẩm, phụ gia thực phẩm", "Counterfeit food or food additives", "hang gia thuc pham"),
    toi(200, "18", "Tội trốn thuế", "Tax evasion", "tron thue"),
    toi(201, "18", "Tội cho vay lãi nặng trong giao dịch dân sự", "Usury in a civil transaction", "lai nang"),
    toi(207, "18", "Tội làm, tàng trữ, vận chuyển, lưu hành tiền giả", "Making, storing, transporting or circulating counterfeit money", "tien gia"),
    toi(213, "18", "Tội gian lận trong kinh doanh bảo hiểm", "Insurance business fraud", "gian lan bao hiem"),
    toi(216, "18", "Tội trốn đóng bảo hiểm xã hội, bảo hiểm y tế, bảo hiểm thất nghiệp cho người lao động", "Evasion of social, health or unemployment insurance contributions", "tron dong bao hiem"),
    toi(227, "18", "Tội vi phạm các quy định về nghiên cứu, thăm dò, khai thác tài nguyên", "Illegal research, exploration or extraction of natural resources", "khai thac tai nguyen"),
    toi(228, "18", "Tội vi phạm các quy định về sử dụng đất đai", "Illegal land use", "su dung dat dai"),
    toi(229, "18", "Tội vi phạm các quy định về quản lý đất đai", "Illegal land management", "quan ly dat dai"),
    toi(232, "18", "Tội vi phạm các quy định về khai thác, bảo vệ rừng và quản lý lâm sản", "Illegal forest exploitation or forest-product management", "lam san"),
    toi(235, "19", "Tội gây ô nhiễm môi trường", "Causing environmental pollution", "o nhiem moi truong"),
    toi(243, "19", "Tội hủy hoại rừng", "Forest destruction", "huy hoai rung"),
    toi(244, "19", "Tội vi phạm quy định về quản lý, bảo vệ động vật nguy cấp, quý, hiếm", "Illegal management or protection of endangered animals", "dong vat quy hiem"),
    toi(248, "20", "Tội sản xuất trái phép chất ma túy", "Illegal manufacture of narcotics", "san xuat ma tuy"),
    toi(249, "20", "Tội tàng trữ trái phép chất ma túy", "Illegal possession of narcotics", "tang tru ma tuy"),
    toi(250, "20", "Tội vận chuyển trái phép chất ma túy", "Illegal transport of narcotics", "van chuyen ma tuy"),
    toi(251, "20", "Tội mua bán trái phép chất ma túy", "Illegal trading of narcotics", "mua ban ma tuy ma tuy"),
    toi(255, "20", "Tội tổ chức sử dụng trái phép chất ma túy", "Organising illegal use of narcotics", "to chuc su dung ma tuy"),
    toi(256, "20", "Tội chứa chấp việc sử dụng trái phép chất ma túy", "Harbouring illegal use of narcotics", "chua chap ma tuy"),
    toi(260, "21", "Tội vi phạm quy định về tham gia giao thông đường bộ", "Road-traffic offences", "giao thong duong bo"),
    toi(265, "21", "Tội tổ chức đua xe trái phép", "Organising illegal racing", "to chuc dua xe"),
    toi(266, "21", "Tội đua xe trái phép", "Illegal racing", "dua xe"),
    toi(290, "21", "Tội sử dụng mạng máy tính, mạng viễn thông, phương tiện điện tử thực hiện hành vi chiếm đoạt tài sản", "Using computer or telecom networks to appropriate property", "chiem doat qua mang"),
    toi(299, "21", "Tội khủng bố", "Terrorism", "khung bo"),
    toi(304, "21", "Tội chế tạo, tàng trữ, vận chuyển, sử dụng, mua bán trái phép hoặc chiếm đoạt vũ khí quân dụng, phương tiện kỹ thuật quân sự", "Illegal military weapons or military technical means", "vu khi quan dung"),
    toi(305, "21", "Tội chế tạo, tàng trữ, vận chuyển, sử dụng, mua bán trái phép hoặc chiếm đoạt vật liệu nổ", "Illegal explosives", "vat lieu no"),
    toi(318, "21", "Tội gây rối trật tự công cộng", "Disturbing public order", "gay roi trat tu"),
    toi(321, "21", "Tội đánh bạc", "Gambling", "danh bac"),
    toi(322, "21", "Tội tổ chức đánh bạc hoặc gá bạc", "Organising gambling or running a gambling den", "to chuc danh bac ga bac"),
    toi(323, "21", "Tội chứa chấp hoặc tiêu thụ tài sản do người khác phạm tội mà có", "Harbouring or consuming property obtained by crime", "tieu thu tai san"),
    toi(324, "21", "Tội rửa tiền", "Money laundering", "rua tien"),
    toi(327, "21", "Tội chứa mại dâm", "Harbouring prostitution", "chua mai dam"),
    toi(328, "21", "Tội môi giới mại dâm", "Procuring prostitution", "moi gioi mai dam"),
    toi(330, "22", "Tội chống người thi hành công vụ", "Opposing a person on official duty", "chong nguoi thi hanh cong vu"),
    toi(331, "22", "Tội lợi dụng các quyền tự do dân chủ xâm phạm lợi ích của Nhà nước, quyền, lợi ích hợp pháp của tổ chức, cá nhân", "Abusing democratic freedoms to infringe lawful interests", "loi dung tu do dan chu"),
    toi(332, "22", "Tội trốn tránh nghĩa vụ quân sự", "Evasion of military service", "tron tranh nghia vu quan su"),
    toi(341, "22", "Tội làm giả con dấu, tài liệu của cơ quan, tổ chức; tội sử dụng con dấu, tài liệu giả của cơ quan, tổ chức", "Forging or using forged seals or documents of agencies or organisations", "lam gia con dau tai lieu"),
    toi(347, "22", "Tội vi phạm quy định về xuất cảnh, nhập cảnh; tội ở lại Việt Nam trái phép", "Illegal exit, entry or stay in Viet Nam", "xuat canh nhap canh"),
    toi(353, "23", "Tội tham ô tài sản", "Embezzlement", "tham o"),
    toi(354, "23", "Tội nhận hối lộ", "Taking a bribe", "nhan hoi lo hoi lo"),
    toi(355, "23", "Tội lạm dụng chức vụ, quyền hạn chiếm đoạt tài sản", "Abuse of office to appropriate property", "lam dung chuc vu"),
    toi(356, "23", "Tội lợi dụng chức vụ, quyền hạn trong khi thi hành công vụ", "Abuse of office while on duty", "loi dung chuc vu"),
    toi(357, "23", "Tội lạm quyền trong khi thi hành công vụ", "Exceeding authority while on duty", "lam quyen"),
    toi(364, "23", "Tội đưa hối lộ", "Giving a bribe", "dua hoi lo"),
    toi(365, "23", "Tội môi giới hối lộ", "Brokering a bribe", "moi gioi hoi lo"),
    toi(368, "24", "Tội truy cứu trách nhiệm hình sự người không có tội", "Prosecuting an innocent person", "truy cuu nguoi khong co toi"),
    toi(373, "24", "Tội dùng nhục hình", "Use of corporal punishment", "nhuc hinh"),
    toi(374, "24", "Tội bức cung", "Forced confession", "buc cung"),
    toi(375, "24", "Tội làm sai lệch hồ sơ vụ án, vụ việc", "Falsifying a case file", "sai lech ho so"),
    toi(382, "24", "Tội cung cấp tài liệu sai sự thật hoặc khai báo gian dối", "Supplying false documents or giving false testimony", "khai bao gian doi"),
    toi(389, "24", "Tội che giấu tội phạm", "Harbouring a crime", "che giau toi pham"),
    toi(390, "24", "Tội không tố giác tội phạm", "Failure to denounce a crime", "khong to giac"),
    toi(402, "25", "Tội đào ngũ", "Desertion", "dao ngu"),
    toi(421, "26", "Tội phá hoại hòa bình, gây chiến tranh xâm lược", "Undermining peace or waging aggressive war", "pha hoai hoa binh"),
    toi(422, "26", "Tội chống loài người", "Crimes against humanity", "chong loai nguoi"),
    toi(423, "26", "Tội phạm chiến tranh", "War crimes", "toi pham chien tranh")
  ];

  var NHOM = [
    { id: "dan-su", ten: "Dân sự", tenEn: "Civil" },
    { id: "hon-nhan", ten: "Hôn nhân và gia đình", tenEn: "Marriage and family" },
    { id: "kdtm", ten: "Kinh doanh, thương mại", tenEn: "Business and commerce" },
    { id: "lao-dong", ten: "Lao động", tenEn: "Labour" },
    { id: "hanh-chinh", ten: "Hành chính", tenEn: "Administrative" },
    { id: "thads", ten: "Thi hành án dân sự và hành chính", tenEn: "Civil and administrative judgment enforcement" },
    { id: "thahs", ten: "Thi hành án hình sự, tạm giữ, tạm giam", tenEn: "Criminal judgment execution, custody and detention" },
    { id: "kntc", ten: "Khiếu nại, tố cáo tư pháp", tenEn: "Judicial complaints and denunciations" },
    { id: "cong-ich", ten: "Khởi kiện vụ án dân sự công ích", tenEn: "Public-interest civil lawsuits" }
  ];

  function tc(id, nhom, ten, tenEn, canCu, soHieu, kw, tools, keys) {
    return { id: id, nhom: nhom, ten: ten, tenEn: tenEn, canCu: canCu, soHieu: soHieu, kw: kw, tools: tools, keys: keys || "" };
  }

  var TRANH = [
    tc("ds-hop-dong", "dan-su", "Tranh chấp hợp đồng dân sự", "Civil contract disputes",
      [
        { vb: "Bộ luật Dân sự 2015", vbEn: "Civil Code 2015", so: "91/2015/QH13", dieu: "Điều 385, Điều 428", dieuEn: "Articles 385 and 428" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 26 khoản 3", dieuEn: "Article 26 clause 3" }
      ],
      ["91/2015/QH13", "92/2015/QH13"],
      ["hợp đồng", "dân sự"],
      ["KiemSatAnDs", "App_tinh_lai_suat", "App_DS", "CoSoVanBanPhapLuat"],
      "hop dong dan su"),
    tc("ds-thua-ke", "dan-su", "Tranh chấp thừa kế", "Inheritance disputes",
      [
        { vb: "Bộ luật Dân sự 2015", vbEn: "Civil Code 2015", so: "91/2015/QH13", dieu: "Điều 609", dieuEn: "Article 609" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 26 khoản 5", dieuEn: "Article 26 clause 5" }
      ],
      ["91/2015/QH13", "92/2015/QH13"],
      ["thừa kế", "di chúc", "chia di sản"],
      ["KiemSatAnDs", "App_DS", "CoSoVanBanPhapLuat"],
      "thua ke di san"),
    tc("ds-dat-dai", "dan-su", "Tranh chấp đất đai", "Land disputes",
      [
        { vb: "Luật Đất đai 2024", vbEn: "Land Law 2024", so: "31/2024/QH15", dieu: "Điều 235, Điều 236", dieuEn: "Articles 235 and 236" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 26 khoản 9", dieuEn: "Article 26 clause 9" }
      ],
      ["31/2024/QH15", "92/2015/QH13", "91/2015/QH13"],
      ["đất đai", "quyền sử dụng đất"],
      ["KiemSatAnDs", "App_DS", "CoSoVanBanPhapLuat"],
      "dat dai quyen su dung dat"),
    tc("ds-boi-thuong", "dan-su", "Bồi thường thiệt hại ngoài hợp đồng", "Non-contractual damages",
      [
        { vb: "Bộ luật Dân sự 2015", vbEn: "Civil Code 2015", so: "91/2015/QH13", dieu: "Điều 584, Điều 585", dieuEn: "Articles 584 and 585" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 26 khoản 6", dieuEn: "Article 26 clause 6" }
      ],
      ["91/2015/QH13", "92/2015/QH13"],
      ["bồi thường thiệt hại"],
      ["KiemSatAnDs", "App_DS", "CoSoVanBanPhapLuat"],
      "boi thuong thiet hai"),
    tc("ds-doi-tai-san", "dan-su", "Đòi lại tài sản", "Recovery of property",
      [
        { vb: "Bộ luật Dân sự 2015", vbEn: "Civil Code 2015", so: "91/2015/QH13", dieu: "Điều 166", dieuEn: "Article 166" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 26 khoản 2", dieuEn: "Article 26 clause 2" }
      ],
      ["91/2015/QH13", "92/2015/QH13"],
      ["đòi lại tài sản", "quyền sở hữu"],
      ["KiemSatAnDs", "App_DS", "CoSoVanBanPhapLuat"],
      "doi tai san doi lai tai san"),
    tc("ds-so-huu", "dan-su", "Tranh chấp quyền sở hữu và quyền khác đối với tài sản", "Ownership and other property-right disputes",
      [
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 26 khoản 2", dieuEn: "Article 26 clause 2" },
        { vb: "Bộ luật Dân sự 2015", vbEn: "Civil Code 2015", so: "91/2015/QH13", dieu: "Điều 166", dieuEn: "Article 166" }
      ],
      ["91/2015/QH13", "92/2015/QH13"],
      ["quyền sở hữu", "tài sản"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "quyen so huu"),
    tc("hn-ly-hon", "hon-nhan", "Ly hôn", "Divorce",
      [
        { vb: "Luật Hôn nhân và gia đình 2014", vbEn: "Law on Marriage and Family 2014", so: "52/2014/QH13", dieu: "Điều 51", dieuEn: "Article 51" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 28 khoản 1", dieuEn: "Article 28 clause 1" }
      ],
      ["52/2014/QH13", "92/2015/QH13"],
      ["ly hôn", "hôn nhân"],
      ["KiemSatAnDs", "App_DS", "CoSoVanBanPhapLuat"],
      "ly hon"),
    tc("hn-nuoi-con", "hon-nhan", "Nuôi con sau ly hôn", "Child custody after divorce",
      [
        { vb: "Luật Hôn nhân và gia đình 2014", vbEn: "Law on Marriage and Family 2014", so: "52/2014/QH13", dieu: "Điều 81", dieuEn: "Article 81" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 28 khoản 1", dieuEn: "Article 28 clause 1" }
      ],
      ["52/2014/QH13", "92/2015/QH13"],
      ["nuôi con", "ly hôn"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "nuoi con"),
    tc("hn-chia-tai-san", "hon-nhan", "Chia tài sản khi ly hôn", "Division of property on divorce",
      [
        { vb: "Luật Hôn nhân và gia đình 2014", vbEn: "Law on Marriage and Family 2014", so: "52/2014/QH13", dieu: "Điều 59", dieuEn: "Article 59" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 28 khoản 1", dieuEn: "Article 28 clause 1" }
      ],
      ["52/2014/QH13", "92/2015/QH13"],
      ["chia tài sản", "ly hôn"],
      ["KiemSatAnDs", "App_DS", "CoSoVanBanPhapLuat"],
      "chia tai san ly hon"),
    tc("hn-cap-duong", "hon-nhan", "Cấp dưỡng", "Maintenance",
      [
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 28 khoản 5", dieuEn: "Article 28 clause 5" },
        { vb: "Luật Hôn nhân và gia đình 2014", vbEn: "Law on Marriage and Family 2014", so: "52/2014/QH13", dieu: "Điều 107", dieuEn: "Article 107" }
      ],
      ["52/2014/QH13", "92/2015/QH13"],
      ["cấp dưỡng"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "cap duong"),
    tc("tm-hop-dong", "kdtm", "Tranh chấp hợp đồng thương mại", "Commercial contract disputes",
      [
        { vb: "Luật Thương mại 2005", vbEn: "Commercial Law 2005", so: "36/2005/QH11", dieu: "Điều 24", dieuEn: "Article 24" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 30 khoản 1", dieuEn: "Article 30 clause 1" }
      ],
      ["36/2005/QH11", "92/2015/QH13"],
      ["thương mại", "hợp đồng mua bán"],
      ["KiemSatAnDs", "App_tinh_lai_suat", "App_DS", "CoSoVanBanPhapLuat"],
      "hop dong thuong mai"),
    tc("tm-tin-dung", "kdtm", "Tranh chấp tín dụng, ngân hàng", "Credit and banking disputes",
      [
        { vb: "Luật Các tổ chức tín dụng 2024", vbEn: "Law on Credit Institutions 2024", so: "32/2024/QH15", dieu: "Điều 4 khoản 4, Điều 102", dieuEn: "Article 4 clause 4 and Article 102" }
      ],
      ["32/2024/QH15", "91/2015/QH13"],
      ["tín dụng", "tổ chức tín dụng", "ngân hàng"],
      ["KiemSatAnDs", "App_tinh_lai_suat", "CoSoVanBanPhapLuat"],
      "tin dung ngan hang"),
    tc("tm-bao-hiem", "kdtm", "Tranh chấp bảo hiểm", "Insurance disputes",
      [
        { vb: "Luật Kinh doanh bảo hiểm 2022", vbEn: "Law on Insurance Business 2022", so: "08/2022/QH15", dieu: "Điều 15, Điều 16", dieuEn: "Articles 15 and 16" }
      ],
      ["08/2022/QH15"],
      ["bảo hiểm", "kinh doanh bảo hiểm"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "bao hiem"),
    tc("tm-cong-ty", "kdtm", "Tranh chấp nội bộ công ty", "Internal company disputes",
      [
        { vb: "Luật Doanh nghiệp 2020", vbEn: "Law on Enterprises 2020", so: "59/2020/QH14", dieu: "Điều 1", dieuEn: "Article 1" },
        { vb: "Bộ luật Tố tụng dân sự 2015", vbEn: "Civil Procedure Code 2015", so: "92/2015/QH13", dieu: "Điều 30 khoản 4", dieuEn: "Article 30 clause 4" }
      ],
      ["59/2020/QH14", "92/2015/QH13"],
      ["doanh nghiệp", "công ty", "thành viên công ty"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "tranh chap cong ty doanh nghiep"),
    tc("ld-sa-thai", "lao-dong", "Sa thải người lao động", "Dismissal of an employee",
      [
        { vb: "Bộ luật Lao động 2019", vbEn: "Labour Code 2019", so: "45/2019/QH14", dieu: "Điều 125", dieuEn: "Article 125" }
      ],
      ["45/2019/QH14"],
      ["sa thải", "kỷ luật lao động"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "sa thai"),
    tc("ld-don-phuong", "lao-dong", "Đơn phương chấm dứt hợp đồng lao động", "Unilateral termination of a labour contract",
      [
        { vb: "Bộ luật Lao động 2019", vbEn: "Labour Code 2019", so: "45/2019/QH14", dieu: "Điều 36", dieuEn: "Article 36" }
      ],
      ["45/2019/QH14"],
      ["đơn phương chấm dứt", "hợp đồng lao động"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "don phuong cham dut hop dong lao dong"),
    tc("ld-bhxh", "lao-dong", "Bảo hiểm xã hội", "Social insurance",
      [
        { vb: "Luật Bảo hiểm xã hội 2024", vbEn: "Law on Social Insurance 2024", so: "41/2024/QH15", dieu: "Điều 1", dieuEn: "Article 1" }
      ],
      ["41/2024/QH15", "45/2019/QH14"],
      ["bảo hiểm xã hội"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "bao hiem xa hoi bhxh"),
    tc("hc-dat-dai", "hanh-chinh", "Khiếu kiện quyết định hành chính về đất đai", "Challenge to an administrative land decision",
      [
        { vb: "Luật Tố tụng hành chính 2015", vbEn: "Law on Administrative Procedures 2015", so: "93/2015/QH13", dieu: "Điều 30", dieuEn: "Article 30" },
        { vb: "Luật Đất đai 2024", vbEn: "Land Law 2024", so: "31/2024/QH15", dieu: "Điều 236", dieuEn: "Article 236" }
      ],
      ["93/2015/QH13", "31/2024/QH15"],
      ["khiếu kiện", "đất đai", "quyết định hành chính"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "khieu kien dat dai"),
    tc("hc-vphc", "hanh-chinh", "Khiếu nại, khởi kiện xử phạt vi phạm hành chính", "Complaint or lawsuit against an administrative sanction",
      [
        { vb: "Luật Xử lý vi phạm hành chính 2012", vbEn: "Law on Handling of Administrative Violations 2012", so: "15/2012/QH13", dieu: "Điều 15", dieuEn: "Article 15" },
        { vb: "Luật Tố tụng hành chính 2015", vbEn: "Law on Administrative Procedures 2015", so: "93/2015/QH13", dieu: "Điều 30", dieuEn: "Article 30" }
      ],
      ["15/2012/QH13", "93/2015/QH13"],
      ["xử phạt vi phạm hành chính", "xử lý vi phạm hành chính"],
      ["KiemSatAnDs", "GiaiQuyetKnTc", "CoSoVanBanPhapLuat"],
      "xu phat vphc vi pham hanh chinh"),
    tc("hc-thue", "hanh-chinh", "Khiếu nại, khởi kiện về thuế", "Tax complaints and lawsuits",
      [
        { vb: "Luật Quản lý thuế 2019", vbEn: "Law on Tax Administration 2019", so: "38/2019/QH14", dieu: "", dieuEn: "" },
        { vb: "Luật Tố tụng hành chính 2015", vbEn: "Law on Administrative Procedures 2015", so: "93/2015/QH13", dieu: "Điều 30", dieuEn: "Article 30" }
      ],
      ["38/2019/QH14", "93/2015/QH13"],
      ["thuế", "quản lý thuế"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "thue quan ly thue"),
    tc("hc-khieu-kien", "hanh-chinh", "Khiếu kiện quyết định hành chính, hành vi hành chính", "Challenge to an administrative decision or act",
      [
        { vb: "Luật Tố tụng hành chính 2015", vbEn: "Law on Administrative Procedures 2015", so: "93/2015/QH13", dieu: "Điều 30", dieuEn: "Article 30" }
      ],
      ["93/2015/QH13"],
      ["tố tụng hành chính", "khiếu kiện"],
      ["KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "khieu kien hanh chinh"),
    tc("tha-ds", "thads", "Thi hành án dân sự", "Civil judgment enforcement",
      [
        { vb: "Luật Thi hành án dân sự 2025", vbEn: "Law on Enforcement of Civil Judgments 2025", so: "106/2025/QH15", dieu: "Điều 96", dieuEn: "Article 96" }
      ],
      ["106/2025/QH15"],
      ["thi hành án dân sự", "chấp hành viên"],
      ["KiemSatThads", "App_DS", "CoSoVanBanPhapLuat"],
      "thi hanh an dan su thads"),
    tc("tha-hc", "thads", "Thi hành án hành chính", "Enforcement of administrative judgments",
      [
        { vb: "Luật Thi hành án dân sự 2025", vbEn: "Law on Enforcement of Civil Judgments 2025", so: "106/2025/QH15", dieu: "Điều 96", dieuEn: "Article 96" },
        { vb: "Luật Tố tụng hành chính 2015", vbEn: "Law on Administrative Procedures 2015", so: "93/2015/QH13", dieu: "Điều 30", dieuEn: "Article 30" }
      ],
      ["106/2025/QH15", "93/2015/QH13"],
      ["thi hành án hành chính"],
      ["KiemSatThads", "KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "thi hanh an hanh chinh"),
    tc("tha-hs", "thahs", "Thi hành án hình sự", "Execution of criminal judgments",
      [
        { vb: "Luật Thi hành án hình sự 2025", vbEn: "Law on Execution of Criminal Judgments 2025", so: "127/2025/QH15", dieu: "Điều 1", dieuEn: "Article 1" }
      ],
      ["127/2025/QH15"],
      ["thi hành án hình sự", "phạm nhân"],
      ["KiemSatThahs", "KiemSatAnHs", "CoSoVanBanPhapLuat"],
      "thi hanh an hinh su thahs"),
    tc("tha-tam-giu", "thahs", "Tạm giữ", "Custody",
      [
        { vb: "Bộ luật Tố tụng hình sự 2015", vbEn: "Criminal Procedure Code 2015", so: "101/2015/QH13", dieu: "Điều 117, Điều 118", dieuEn: "Articles 117 and 118" },
        { vb: "Luật Thi hành tạm giữ, tạm giam và cấm đi khỏi nơi cư trú 2025", vbEn: "Law on Enforcement of Custody, Temporary Detention and Travel Ban 2025", so: "128/2025/QH15", dieu: "", dieuEn: "" }
      ],
      ["101/2015/QH13", "128/2025/QH15"],
      ["tạm giữ"],
      ["KiemSatThahs", "KiemSatAnHs", "CoSoVanBanPhapLuat"],
      "tam giu"),
    tc("tha-tam-giam", "thahs", "Tạm giam", "Temporary detention",
      [
        { vb: "Bộ luật Tố tụng hình sự 2015", vbEn: "Criminal Procedure Code 2015", so: "101/2015/QH13", dieu: "Điều 119", dieuEn: "Article 119" },
        { vb: "Luật Thi hành tạm giữ, tạm giam và cấm đi khỏi nơi cư trú 2025", vbEn: "Law on Enforcement of Custody, Temporary Detention and Travel Ban 2025", so: "128/2025/QH15", dieu: "", dieuEn: "" }
      ],
      ["101/2015/QH13", "128/2025/QH15"],
      ["tạm giam"],
      ["KiemSatThahs", "KiemSatAnHs", "CoSoVanBanPhapLuat"],
      "tam giam"),
    tc("kn-tu-phap", "kntc", "Khiếu nại tư pháp", "Judicial complaints",
      [
        { vb: "Bộ luật Tố tụng hình sự 2015", vbEn: "Criminal Procedure Code 2015", so: "101/2015/QH13", dieu: "Điều 469, Điều 470", dieuEn: "Articles 469 and 470" },
        { vb: "Luật Khiếu nại 2011", vbEn: "Law on Complaints 2011", so: "02/2011/QH13", dieu: "Điều 2, Điều 7", dieuEn: "Articles 2 and 7" }
      ],
      ["101/2015/QH13", "02/2011/QH13", "136/2025/QH15"],
      ["khiếu nại"],
      ["GiaiQuyetKnTc", "KiemSatAnHs", "CoSoVanBanPhapLuat"],
      "khieu nai tu phap"),
    tc("tc-tu-phap", "kntc", "Tố cáo tư pháp", "Judicial denunciations",
      [
        { vb: "Bộ luật Tố tụng hình sự 2015", vbEn: "Criminal Procedure Code 2015", so: "101/2015/QH13", dieu: "Điều 32, Điều 481", dieuEn: "Articles 32 and 481" },
        { vb: "Luật Tố cáo 2018", vbEn: "Law on Denunciations 2018", so: "25/2018/QH14", dieu: "Điều 2", dieuEn: "Article 2" }
      ],
      ["101/2015/QH13", "25/2018/QH14", "136/2025/QH15"],
      ["tố cáo"],
      ["GiaiQuyetKnTc", "KiemSatAnHs", "CoSoVanBanPhapLuat"],
      "to cao tu phap"),
    tc("kn-hanh-chinh", "kntc", "Khiếu nại quyết định hành chính", "Complaints against administrative decisions",
      [
        { vb: "Luật Khiếu nại 2011", vbEn: "Law on Complaints 2011", so: "02/2011/QH13", dieu: "Điều 2, Điều 7", dieuEn: "Articles 2 and 7" }
      ],
      ["02/2011/QH13", "136/2025/QH15"],
      ["khiếu nại", "quyết định hành chính"],
      ["GiaiQuyetKnTc", "CoSoVanBanPhapLuat"],
      "khieu nai hanh chinh"),
    tc("ci-nq205", "cong-ich", "Khởi kiện vụ án dân sự công ích theo Nghị quyết 205", "Public-interest civil lawsuit under Resolution 205",
      [
        { vb: "Nghị quyết 205/2025/QH15", vbEn: "Resolution 205/2025/QH15", so: "205/2025/QH15", dieu: "Điều 1, Điều 4", dieuEn: "Articles 1 and 4" }
      ],
      ["205/2025/QH15"],
      ["công ích", "nghị quyết 205", "205/2025"],
      ["KhoiKienCongIch", "KiemSatAnDs", "CoSoVanBanPhapLuat"],
      "khoi kien cong ich nghi quyet 205 nq 205")
  ];

  g.KNKS_TRA_CUU = {
    nguonBlhs: "Bộ luật Hình sự 2015 (sửa đổi, bổ sung 2017), số 100/2015/QH13",
    nguonBlhsEn: "Criminal Code 2015 (amended 2017), No. 100/2015/QH13",
    chuong: CHUONG,
    toi: TOI,
    nhom: NHOM,
    tranhChap: TRANH,
    tools: {
      KiemSatAnHs: { href: "../KiemSatAnHs/index.html", vi: "Kiểm sát án hình sự", en: "Criminal case supervision" },
      KiemSatAnDs: { href: "../KiemSatAnDs/index.html", vi: "Kiểm sát án dân sự, KDTM, hành chính, lao động", en: "Civil, commercial, administrative and labour cases" },
      KiemSatThads: { href: "../KiemSatThads/index.html", vi: "Kiểm sát thi hành án dân sự, hành chính", en: "Civil and administrative judgment enforcement" },
      KiemSatThahs: { href: "../KiemSatThahs/index.html", vi: "Kiểm sát thi hành án hình sự", en: "Criminal judgment execution" },
      GiaiQuyetKnTc: { href: "../GiaiQuyetKnTc/index.html", vi: "Giải quyết khiếu nại, tố cáo", en: "Complaints and denunciations" },
      KhoiKienCongIch: { href: "../KhoiKienCongIch/index.html", vi: "Khởi kiện công ích", en: "Public-interest lawsuits" },
      App_DS: { href: "../App_DS/index.html", vi: "Án phí, lệ phí và phí thi hành án", en: "Court fees and enforcement fees" },
      App_tinh_lai_suat: { href: "../App_tinh_lai_suat/index.html", vi: "Tính lãi suất", en: "Interest calculator" },
      CoSoVanBanPhapLuat: { href: "../CoSoVanBanPhapLuat/index.html", vi: "Thư viện Pháp luật", en: "Legal Library" }
    }
  };
})(window);
