import React, { useState } from "react";
import "./App.css"; 
// Import Components
import DataUploader from "./components/DataUploader/DataUploader"; // <--- Component MỚI
import SearchBar from "./components/SearchBar/SearchBar";
import TagList from "./components/TagList/TagList";
import PhaseSwitcher from "./components/PhaseSwitcher/PhaseSwitcher";
import Timetable from "./components/Timetable/Timetable";

// Import Logic
import { generateSchedule } from "./utils/scheduler";

function App() {
  const [rawData, setRawData] = useState(null);

  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [scheduleResult, setScheduleResult] = useState([]);
  const [activePhase, setActivePhase] = useState(1);

  // --- QUẢN LÝ CHẶN ---
  const [blockedDays, setBlockedDays] = useState([]);    
  const [blockedShifts, setBlockedShifts] = useState([]); 
  const [blockedCells, setBlockedCells] = useState([]); // State chặn ô cụ thể

  const [isError, setIsError] = useState(false);
  const [toasts, setToasts] = useState([]); 

  const addToast = (message, type = 'info') => {
    const id = Date.now();
    const newToast = { id, message, type };
    setToasts((prev) => [...prev, newToast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleSelectSubject = (subject) => {
    if (!selectedSubjects.includes(subject)) {
      setSelectedSubjects([...selectedSubjects, subject]);
    }
  };

  const handleRemoveSubject = (subject) => {
    setSelectedSubjects(selectedSubjects.filter((s) => s !== subject));
  };

  // --- LOGIC: BẤM NÚT "XẾP LỊCH" ---
  const handleGenerate = () => {
    setIsError(false);
    setScheduleResult([]); 

    // [QUAN TRỌNG] Đã thêm blockedCells vào tham số thứ 5
    const result = generateSchedule(
        selectedSubjects, 
        rawData, 
        blockedDays, 
        blockedShifts, 
        blockedCells 
    );

    if (result && result.length > 0) {
      console.log("Xếp lịch thành công:", result);
      setScheduleResult(result);
      addToast("🎉 Xếp lịch thành công! Đã tìm thấy phương án tối ưu.", "success");
    } else {
      console.warn("Không tìm thấy lịch phù hợp.");
      setIsError(true);
      setScheduleResult([]); 
      addToast("⚠️ Không tìm thấy lịch phù hợp!", "error");
    }
  };

  // --- LOGIC: CHẶN NGÀY/CA/Ô ---
  const toggleBlock = (type, value, currentPhase) => {
    
    // Tạo key kết hợp Phase + Giá trị. Ví dụ: "1-2" (GĐ1 Thứ 2) hoặc "2-Ca 1" (GĐ2 Ca 1)
    const uniqueKey = `${currentPhase}-${value}`; 

    if (type === 'day') {
      setBlockedDays(prev => 
        prev.includes(uniqueKey) ? prev.filter(item => item !== uniqueKey) : [...prev, uniqueKey]
      );
    } else if (type === 'shift') {
      setBlockedShifts(prev => 
        prev.includes(uniqueKey) ? prev.filter(item => item !== uniqueKey) : [...prev, uniqueKey]
      );
    } else if (type === 'cell') {
      // value ô có dạng "2-Ca 1". uniqueKey sẽ là "1-2-Ca 1"
      setBlockedCells(prev => 
        prev.includes(uniqueKey) ? prev.filter(item => item !== uniqueKey) : [...prev, uniqueKey]
      );
    }
  };
  // --- LOGIC: CLEAR DATA ---
  const handleClearData = () => {
    if (window.confirm("Bạn muốn xóa dữ liệu và nạp file mới?")) {
      setRawData(null);
      setScheduleResult([]);
      setSelectedSubjects([]);
    }
  };

  // --- KIỂM TRA: NẾU CHƯA CÓ DATA -> HIỆN MÀN HÌNH UPLOAD ---
  // (Đảm bảo bạn đã import DataUploader ở trên cùng file)
  if (!rawData) {
    return <DataUploader onDataLoaded={setRawData} />;
  }

  // --- NẾU ĐÃ CÓ DATA -> HIỆN GIAO DIỆN CHÍNH ---
  return (
    <>
      <div className="snow-container"></div>
      
      {/* NÚT CLEAR DATA (Góc trên bên phải) */}
      <button 
        onClick={handleClearData}
        style={{
          position: 'fixed', 
          top: '15px', 
          right: '15px', 
          zIndex: 9999, 
          backgroundColor: '#ff4757', 
          color: 'white', 
          border: 'none', 
          padding: '8px 12px', 
          borderRadius: '4px', 
          cursor: 'pointer',
          fontWeight: 'bold',
          boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
        }}
      >
        🗑️ Nạp lại Data
      </button>

      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast-msg ${toast.type}`}>
            {toast.message}
          </div>
        ))}
      </div>
      
      <div className="container">
        <h1>❄️ Xếp Lịch Tự Động FTU</h1>

        <SearchBar data={rawData} onSelect={handleSelectSubject} />
        <TagList subjects={selectedSubjects} onRemove={handleRemoveSubject} />

        <button className="btn-submit" onClick={handleGenerate}>
          🚀 Xếp lịch ngay
        </button>

        <div className={`timetable-wrapper ${isError ? 'error' : ''}`} id="timetable-container">
          {scheduleResult.length > 0 ? (
            <span className="status-badge success">Thỏa mãn</span>
          ) : isError ? (
            <span className="status-badge fail">Không tìm thấy</span>
          ) : (
            <span className="status-badge" style={{background: '#6c757d'}}>Sẵn sàng</span>
          )}

          <PhaseSwitcher activePhase={activePhase} onSwitch={setActivePhase} />
          
          <Timetable 
            schedule={scheduleResult} 
            phase={activePhase}
            blockedDays={blockedDays}
            blockedShifts={blockedShifts}
            blockedCells={blockedCells}
            onToggleBlock={toggleBlock}
          />
        </div>

      </div>
    </>
  );
}

export default App;