// ==========================================
// PHẦN 1: CÁC HÀM TIỆN ÍCH (HELPER FUNCTIONS)
// ==========================================

/**
 * Chuyển đổi tên ca sang giá trị số để tính toán khoảng cách.
 * Ví dụ: "Ca 1" -> 1, "Ca 12" -> 12, "Sáng" -> 0 (nếu dữ liệu lạ)
 */
const getShiftValue = (caStr) => {
    if (!caStr) return -1;
    const match = caStr.match(/\d+/);
    return match ? parseInt(match[0]) : 0;
};

/**
 * [MỚI] Hàm lấy số Phase từ chuỗi "Giai đoạn 1" -> trả về 1
 * (Hàm này bị thiếu gây ra lỗi getPhaseNum is not defined)
 */
const getPhaseNum = (giaiDoanStr) => {
    if (!giaiDoanStr) return 0;
    if (giaiDoanStr.includes("1")) return 1;
    if (giaiDoanStr.includes("2")) return 2;
    return 0;
};

/**
 * Kiểm tra xem lớp học có vi phạm danh sách Cấm (Ngày/Ca) hay không.
 * Nếu vi phạm -> Trả về true (Bị chặn).
 */
const isBlocked = (classOption, blockedDays, blockedShifts, blockedCells = []) => {
    for (let session of classOption.lich_hoc) {
        // 1. Xác định Phase của buổi học này (1 hoặc 2)
        const phaseNum = getPhaseNum(session.giai_doan);

        // 2. Tạo nhãn ngày (VD: "Thứ 2")
        let dayLabel = session.thu == 8 ? "CN" : `Thứ ${session.thu}`;

        // 3. Tạo các Key để check chặn (Kết hợp Phase vào đầu)
        const dayKey = `${phaseNum}-${dayLabel}`; // VD: "1-Thứ 2"
        const shiftKey = `${phaseNum}-${session.ca}`; // VD: "1-Ca 1"
        const cellKey = `${phaseNum}-${session.thu}-${session.ca}`; // VD: "1-2-Ca 1"

        // 4. Kiểm tra
        if (blockedDays.includes(dayKey)) return true;
        if (blockedShifts.includes(shiftKey)) return true;
        if (blockedCells.includes(cellKey)) return true;
    }
    return false;
};

/**
 * Kiểm tra 2 lớp có trùng lịch nhau không.
 * Trùng khi: Cùng Giai đoạn + Cùng Thứ + Cùng Ca.
 */
const hasConflict = (classA, classB) => {
    for (let sessA of classA.lich_hoc) {
        for (let sessB of classB.lich_hoc) {
            // Khác giai đoạn thì không lo trùng
            if (sessA.giai_doan !== sessB.giai_doan) continue;

            // Cùng giai đoạn, cùng thứ, cùng ca -> TRÙNG
            if (sessA.thu == sessB.thu && sessA.ca === sessB.ca) {
                return true; 
            }
        }
    }
    return false;
};

/**
 * Kiểm tra lớp mới (newClass) có trùng với danh sách các lớp đã chọn (currentSchedule) không.
 */
const checkScheduleConflict = (newClass, currentSchedule) => {
    for (let existingClass of currentSchedule) {
        if (hasConflict(newClass, existingClass)) {
            return true;
        }
    }
    return false;
};

// ==========================================
// PHẦN 2: HÀM TÍNH ĐIỂM (SCORING)
// ==========================================

/**
 * Hàm đánh giá độ "đẹp" của thời khóa biểu.
 * * HỆ THỐNG ĐIỂM (HIERARCHY):
 * 1. Số ngày đi học (QUAN TRỌNG NHẤT): Càng ít càng tốt (Hệ số 10,000).
 * 2. Ngày liên tiếp (QUAN TRỌNG NHÌ): Nên học dồn Mon-Tue-Wed (Hệ số 1,000).
 * 3. Ca học liền mạch (QUAN TRỌNG BA): Không nên có gap (Hệ số 500).
 */
const calculateScore = (schedule) => {
    let score = 0;
    
    // Map lưu các ca học theo ngày
    const dayMap = {}; 
    
    // Set dùng để đếm số ngày phải đi học (Key: "GiaiDoan-Thu")
    const distinctSchoolDays = new Set(); 

    // 1. Gom nhóm dữ liệu
    schedule.forEach(classItem => {
        classItem.lich_hoc.forEach(sess => {
            const key = `${sess.giai_doan}-${sess.thu}`;
            distinctSchoolDays.add(key); // Lưu key dạng "1-2" (GD1-Thứ 2)

            if (!dayMap[key]) dayMap[key] = [];
            dayMap[key].push(getShiftValue(sess.ca));
        });
    });

    // ====================================================
    // TIÊU CHÍ 1: ÍT NGÀY NHẤT LÀ VUA
    // ====================================================
    // Phạt 10,000 điểm cho mỗi ngày phải vác xác đi học
    score -= (distinctSchoolDays.size * 10000);


    // ====================================================
    // TIÊU CHÍ 2: ƯU TIÊN NGÀY HỌC LIÊN TIẾP
    // ====================================================
    const daysByPhase = {}; 
    distinctSchoolDays.forEach(key => {
        const [phase, day] = key.split('-').map(Number);
        if (!daysByPhase[phase]) daysByPhase[phase] = [];
        daysByPhase[phase].push(day);
    });

    for (const phase in daysByPhase) {
        const days = daysByPhase[phase];
        days.sort((a, b) => a - b); // Sắp xếp thứ tự: 2, 3, 5...

        for (let i = 0; i < days.length - 1; i++) {
            const currentDay = days[i];
            const nextDay = days[i+1];
            
            if (nextDay - currentDay === 1) {
                score += 1000; 
            }
        }
    }


    // ====================================================
    // TIÊU CHÍ 3: SOI TỪNG CẶP CA HỌC
    // ====================================================
    for (const key in dayMap) {
        let shifts = dayMap[key];
        shifts.sort((a, b) => a - b);

        const numberOfClasses = shifts.length;

        if (numberOfClasses === 1) {
            score -= 2000; // Phạt học 1 ca lẻ loi
        } else {
            for (let i = 0; i < numberOfClasses - 1; i++) {
                const currentShift = shifts[i];
                const nextShift = shifts[i + 1];
                const jump = nextShift - currentShift;

                if (jump === 1) {
                    score += 500; // Liền nhau -> Thưởng
                } else {
                    const gapSize = jump - 1; 
                    score -= (gapSize * 500); // Thủng lỗ -> Phạt
                }
            }
        }
    }

    return score;
};

// ==========================================
// PHẦN 3: HÀM CHÍNH (MAIN SCHEDULER)
// ==========================================

export const generateSchedule = (selectedSubjects, rawData, blockedDays = [], blockedShifts = [], blockedCells = []) => {
    // 1. Nhóm dữ liệu theo môn học
    const subjectGroups = selectedSubjects.map(subjectName => {
        return rawData.filter(d => d.ten_mh === subjectName);
    });

    if (subjectGroups.some(group => group.length === 0)) {
        console.warn("Có môn học không tìm thấy lớp nào phù hợp!");
        return [];
    }

    // 2. Chuẩn bị biến lưu kết quả tối ưu
    let bestSchedule = [];
    let maxScore = -Infinity; 
    
    // Biến tạm để Backtrack
    const currentSchedule = [];
    
    // Giới hạn số lần duyệt
    let combinationsChecked = 0;
    const LIMIT = 100000; 

    // --- HÀM BACKTRACK ---
    const backtrack = (subjectIndex) => {
        if (combinationsChecked > LIMIT) return;

        // BASE CASE
        if (subjectIndex === subjectGroups.length) {
            combinationsChecked++;
            
            const currentScore = calculateScore(currentSchedule);

            if (currentScore > maxScore) {
                maxScore = currentScore;
                bestSchedule = [...currentSchedule];
            }
            return;
        }

        const currentOptions = subjectGroups[subjectIndex];

        for (let option of currentOptions) {
            
            // BƯỚC 1: Kiểm tra BLOCK (kèm Phase)
            if (isBlocked(option, blockedDays, blockedShifts, blockedCells)) {
                continue; 
            }

            // BƯỚC 2: Kiểm tra CONFLICT
            if (!checkScheduleConflict(option, currentSchedule)) {
                
                currentSchedule.push(option);
                backtrack(subjectIndex + 1);
                currentSchedule.pop();
            }
        }
    };

    backtrack(0);

    return bestSchedule;
};
