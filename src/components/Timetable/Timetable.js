import React from 'react';
import './Timetable.css';

const DAYS = [2, 3, 4, 5, 6, 7, 8];
const SHIFTS = ["Ca 1", "Ca 2", "Ca 3", "Ca 4"];

const Timetable = ({ schedule, phase, blockedDays = [], blockedShifts = [], blockedCells = [], onToggleBlock }) => {

    const getClassesInCell = (day, shift) => {
        const classes = [];
        schedule.forEach((course) => {
            course.lich_hoc.forEach((sess) => {
                const isPhaseMatch = (phase === 1 && sess.giai_doan === 'Giai đoạn 1') ||
                                     (phase === 2 && sess.giai_doan === 'Giai đoạn 2');
                if (sess.thu === day && sess.ca === shift && isPhaseMatch) {
                    classes.push({ ...course, session: sess });
                }
            });
        });
        return classes;
    };

    const renderX = () => <span className="x-mark">✖</span>;

    return (
        <div className={`timetable phase-${phase}`}>
            <div className="cell header corner">Ca / Thứ</div>

            {/* HEADER THỨ */}
            {DAYS.map((d) => {
                const dayLabel = d === 8 ? "CN" : `Thứ ${d}`;
                
                // [LOGIC MỚI]: Check key có kèm Phase (VD: "1-Thứ 2")
                const blockKey = `${phase}-${dayLabel}`;
                const isBlocked = blockedDays.includes(blockKey);

                return (
                    <div 
                        key={d} 
                        className={`cell header header-clickable ${isBlocked ? 'blocked' : ''}`}
                        // [LOGIC MỚI]: Truyền thêm 'phase' vào hàm toggle
                        onClick={() => onToggleBlock && onToggleBlock('day', dayLabel, phase)}
                    >
                        {dayLabel} {isBlocked && renderX()}
                    </div>
                );
            })}

            {/* CÁC HÀNG CA HỌC */}
            {SHIFTS.map((shift) => {
                // [LOGIC MỚI]: Check key có kèm Phase (VD: "1-Ca 1")
                const shiftBlockKey = `${phase}-${shift}`;
                const isShiftBlocked = blockedShifts.includes(shiftBlockKey);

                return (
                    <React.Fragment key={shift}>
                        {/* HEADER CA */}
                        <div 
                            className={`cell shift-label header-clickable ${isShiftBlocked ? 'blocked' : ''}`}
                            onClick={() => onToggleBlock && onToggleBlock('shift', shift, phase)}
                        >
                            {shift} {isShiftBlocked && renderX()}
                        </div>

                        {/* CÁC Ô NỘI DUNG (CELLS) */}
                        {DAYS.map((day) => {
                            const classes = getClassesInCell(day, shift);
                            const dayLabel = day === 8 ? "CN" : `Thứ ${day}`;
                            
                            // Key định danh ô: "2-Ca 1"
                            const rawCellKey = `${day}-${shift}`; 
                            
                            // [LOGIC MỚI]: Key chặn ô có kèm Phase: "1-2-Ca 1"
                            const blockCellKey = `${phase}-${rawCellKey}`;

                            // Check các loại chặn
                            const isSpecificCellBlocked = blockedCells.includes(blockCellKey);
                            const isDayBlocked = blockedDays.includes(`${phase}-${dayLabel}`);
                            const isShiftBlockedGlobal = blockedShifts.includes(`${phase}-${shift}`);

                            const isCellBlocked = isDayBlocked || isShiftBlockedGlobal || isSpecificCellBlocked;

                            return (
                                <div 
                                    key={rawCellKey}
                                    className={`cell content-cell interactive-cell ${isCellBlocked ? 'cell-disabled' : ''}`}
                                    onClick={() => onToggleBlock && onToggleBlock('cell', rawCellKey, phase)}
                                >
                                    {isSpecificCellBlocked && (
                                        <div className="cell-overlay-x">✖</div>
                                    )}

                                    {classes.map((c, idx) => (
                                        <div key={idx} className={`class-block ${c.session.giai_doan === 'Giai đoạn 1' ? 'phase-1' : 'phase-2'}`}>
                                            <strong>{c.ma_mh}</strong>
                                            <div className="cls-group" style={{ fontSize: '0.8em', color: '#dc3545', margin: '2px 0' }}>
                                                {c.nhom}
                                            </div>
                                            <div className="cls-name" style={{ marginBottom: '2px' }}>{c.ten_mh}</div>
                                            <div style={{ fontSize: '0.8em', color: '#198754', borderTop: '1px dashed #ccc', paddingTop: '2px' }}>
                                                Còn lại: <strong>{c.con_lai}</strong>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </React.Fragment>
                );
            })}
        </div>
    );
};

export default Timetable;