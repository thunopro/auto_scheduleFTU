import React, { useState, useEffect, useRef } from 'react';
import './SearchBar.css';

const SearchBar = ({ data, onSelect }) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    
    // Placeholder động (Chạy chữ)
    const [placeholder, setPlaceholder] = useState("");
    const placeholders = ["Gõ 'Tiếng Anh'...", "Gõ 'Kinh tế'...", "Gõ 'Quản trị'...", "Tìm môn học của bạn..."];
    
    const wrapperRef = useRef(null);
    const uniqueSubjects = [...new Set(data.map((item) => item.ten_mh))];

    // --- HIỆU ỨNG GÕ CHỮ (TYPEWRITER) CHO PLACEHOLDER ---
    useEffect(() => {
        let currentIdx = 0;
        let charIdx = 0;
        let isDeleting = false;
        let timeout;

        const type = () => {
            const currentText = placeholders[currentIdx];
            
            if (isDeleting) {
                setPlaceholder(currentText.substring(0, charIdx - 1));
                charIdx--;
            } else {
                setPlaceholder(currentText.substring(0, charIdx + 1));
                charIdx++;
            }

            let typeSpeed = isDeleting ? 50 : 100;

            if (!isDeleting && charIdx === currentText.length) {
                typeSpeed = 2000; // Đợi 2s khi gõ xong
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                currentIdx = (currentIdx + 1) % placeholders.length;
                typeSpeed = 500;
            }

            timeout = setTimeout(type, typeSpeed);
        };

        type();
        return () => clearTimeout(timeout);
    }, []); 
    // -----------------------------------------------------

    useEffect(() => {
        function handleClickOutside(event) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        setShowSuggestions(true);
        if (value.length > 0) {
            const filtered = uniqueSubjects.filter((sub) =>
                sub.toLowerCase().includes(value.toLowerCase())
            );
            setSuggestions(filtered);
        } else {
            setSuggestions(uniqueSubjects);
        }
    };

    const handleFocus = () => {
        setShowSuggestions(true);
        if (searchTerm === "") {
            setSuggestions(uniqueSubjects);
        } else {
             const filtered = uniqueSubjects.filter((sub) =>
                sub.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setSuggestions(filtered);
        }
    };

    const handleSelect = (sub) => {
        onSelect(sub);
        setSearchTerm("");
        setShowSuggestions(false);
    };

    return (
        <div className="selector-box" ref={wrapperRef}>
            <input
                type="text"
                className="search-input"
                placeholder={placeholder} // Placeholder chạy chữ
                value={searchTerm}
                onChange={handleSearch}
                onFocus={handleFocus}
            />
            {/* Icon Kính Lúp (Dùng Emoji hoặc SVG) */}
            <div className="search-icon-wrapper">
                🔍
            </div>

            {showSuggestions && suggestions.length > 0 && (
                <div className="suggestions">
                    {suggestions.map((sub, idx) => (
                        <div key={idx} className="suggestion-item" onClick={() => handleSelect(sub)}>
                            {sub}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SearchBar;