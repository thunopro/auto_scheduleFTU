import React from 'react';
import './PhaseSwitcher.css';

const PhaseSwitcher = ({ activePhase, onSwitch }) => {
    return (
        <div className="phase-switcher">
            <button className={`phase-btn ${activePhase === 1 ? 'active' : ''}`} onClick={() => onSwitch(1)}>
                Giai đoạn 1 (Tháng 1-3)
            </button>
            <button className={`phase-btn ${activePhase === 2 ? 'active' : ''}`} onClick={() => onSwitch(2)}>
                Giai đoạn 2 (Tháng 4-6)
            </button>
        </div>
    );
};
export default PhaseSwitcher;