import React from 'react';
import './TagList.css';

const TagList = ({ subjects, onRemove }) => {
    return (
        <div className="selected-tags">
            {subjects.length === 0 && <span className="empty-msg">Chưa chọn môn nào...</span>}
            {subjects.map((sub, idx) => (
                <div key={idx} className="tag">
                    {sub} <span className="remove-btn" onClick={() => onRemove(sub)}>✕</span>
                </div>
            ))}
        </div>
    );
};
export default TagList;