import React, { useState } from 'react';
import './DataUploader.css'; // Nếu bạn muốn style riêng, hoặc dùng inline style như dưới
import { convertData } from './convert';
const DataUploader = ({ onDataLoaded }) => {
  const [error, setError] = useState('');

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        let  json = JSON.parse(e.target.result);
        json = convertData(json) ;
        // Kiểm tra sơ bộ xem file có đúng format không (tuỳ chọn)
        if (Array.isArray(json) || typeof json === 'object') {
             // GỌI HÀM CỦA APP.JS ĐỂ TRUYỀN DATA VỀ
             onDataLoaded(json);
        } else {
             setError("Format dữ liệu không hợp lệ!");
        }
      } catch (err) {
        setError("Lỗi: Không thể đọc file JSON này.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', 
      justifyContent: 'center', height: '100vh', color: 'white', background: '#282c34'
    }}>
      <h1>📂 Nạp Dữ Liệu Lịch Học</h1>
      <p style={{ marginBottom: '20px', opacity: 0.8 }}>Vui lòng tải lên file data.json để bắt đầu</p>
      
      <input 
        type="file" 
        id="file-upload" 
        accept=".json" 
        onChange={handleFileUpload} 
        style={{ display: 'none' }} 
      />
      
      <label htmlFor="file-upload" className="btn-submit" style={{ cursor: 'pointer', maxWidth: '200px' }}>
        📤 Chọn File JSON
      </label>

      {error && <p style={{ color: '#ff4b4b', marginTop: '15px' }}>{error}</p>}
    </div>
  );
};

export default DataUploader;