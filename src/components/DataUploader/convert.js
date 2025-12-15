// ... (Giữ nguyên các hàm determineShift và determinePhase ở trên) ...
const determineShift = (startPeriod) => {
  try {
    const t = parseInt(startPeriod);
    if (t >= 1 && t <= 3) return "Ca 1";
    if (t >= 4 && t <= 6) return "Ca 2";
    if (t >= 7 && t <= 9) return "Ca 3";
    if (t >= 10 && t <= 12) return "Ca 4";
  } catch (e) {}
  return "Khác";
};

const determinePhase = (dateString) => {
  try {
    const firstDate = dateString.split('đến')[0].trim();
    const parts = firstDate.split('/');
    if (parts.length >= 2) {
      const month = parseInt(parts[1]);
      return month <= 3 ? "Giai đoạn 1" : "Giai đoạn 2";
    }
  } catch (e) {}
  return "Không xác định";
};

// --- HÀM CHÍNH ĐÃ CẬP NHẬT ---
export const convertData = (rawData) => {
  if (!Array.isArray(rawData)) return [];

  // Bước 1: Chuyển đổi dữ liệu (Map)
  const processedList = rawData.map((item) => {
    // Chỉ lấy tên môn Tiếng Việt
    const tenMh = item.ten_mon || "";

    const result = {
      ma_mh: item.ma_mon || "",
      ten_mh: tenMh,
      nhom: item.nhom_to || "",
      so_tc: String(item.so_tc || ""),
      so_luong: String(item.sl_cp || "0"),
      con_lai: String(item.sl_cl || "0"),
      lich_hoc: []
    };

    const rawTkb = item.tkb || "";
    if (rawTkb) {
      const tkbItems = rawTkb.split("<hr>");
      const uniqueKeys = new Set();
      const scheduleList = [];

      tkbItems.forEach((tkbStr) => {
        tkbStr = tkbStr.trim();
        if (!tkbStr) return;

        try {
          const parts = tkbStr.split(',');
          if (parts.length < 3) return;

          const thuRaw = parts[0].trim();
          const thuSo = parseInt(thuRaw.replace(/\D/g, ''));

          const tietPart = parts[1].trim();
          const tietStart = tietPart.replace(/tiết/i, "").trim().split("->")[0];
          const ca = determineShift(tietStart);

          const ngayPart = parts[2].trim();
          const giaiDoan = determinePhase(ngayPart);

          const key = `${thuSo}-${ca}-${giaiDoan}`;

          if (!uniqueKeys.has(key)) {
            uniqueKeys.add(key);
            scheduleList.push({
              thu: thuSo,
              ca: ca,
              giai_doan: giaiDoan
            });
          }
        } catch (err) {}
      });

      // Sắp xếp lịch học
      scheduleList.sort((a, b) => {
        if (a.giai_doan !== b.giai_doan) return a.giai_doan.localeCompare(b.giai_doan);
        if (a.thu !== b.thu) return a.thu - b.thu;
        return a.ca.localeCompare(b.ca);
      });

      result.lich_hoc = scheduleList;
    }

    return result;
  });

  // Bước 2: Lọc dữ liệu (Filter) - THÊM MỚI Ở ĐÂY
  // Chỉ giữ lại các môn thỏa mãn cả 2 điều kiện
  const filteredList = processedList.filter((item) => {
    // 1. Kiểm tra lịch học không được rỗng
    const coLichHoc = item.lich_hoc && item.lich_hoc.length > 0;

    // 2. Kiểm tra số lượng còn lại phải > 0 (khác "0")
    // Lưu ý: item.con_lai đang là string do convert ở trên
    const conCho = item.con_lai !== "0"; 

    return coLichHoc && conCho;
  });

  return filteredList;
};