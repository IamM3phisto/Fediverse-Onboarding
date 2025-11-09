import React, { useState, useRef, useEffect } from 'react';

const MultiSelect = ({ 
    options, 
    value = [], 
    onChange, 
    placeholder = "Select options...",
    className = "",
    disabled = false,
    language = 'en'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef(null);

    // Language content
    const content = {
        en: {
            searchPlaceholder: "Search options...",
            selectAll: "Select All",
            clearAll: "Clear All",
            noOptions: "No options found"
        },
        de: {
            searchPlaceholder: "Optionen suchen...",
            selectAll: "Alle auswählen",
            clearAll: "Alle löschen",
            noOptions: "Keine Optionen gefunden"
        }
    };

    const currentContent = content[language];

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
                setSearchTerm('');
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filter options based on search term
    const filteredOptions = options.filter(option =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleToggleOption = (optionValue) => {
        const newValue = value.includes(optionValue)
            ? value.filter(v => v !== optionValue)
            : [...value, optionValue];
        onChange(newValue);
    };

    const handleRemoveOption = (optionValue) => {
        const newValue = value.filter(v => v !== optionValue);
        onChange(newValue);
    };

    const handleSelectAll = () => {
        const allValues = options.map(opt => opt.value);
        onChange(allValues);
    };

    const handleClearAll = () => {
        onChange([]);
    };

    const selectedLabels = value.map(v => options.find(opt => opt.value === v)?.label).filter(Boolean);

    return (
        <div className={`multi-select ${className}`} ref={dropdownRef}>
            {/* Selected items display */}
            <div 
                className={`multi-select-trigger ${isOpen ? 'open' : ''} ${disabled ? 'disabled' : ''}`}
                onClick={() => !disabled && setIsOpen(!isOpen)}
            >
                <div className="selected-items">
                    {selectedLabels.length > 0 ? (
                        <div className="selected-tags">
                            {selectedLabels.slice(0, 3).map((label, index) => (
                                <span key={index} className="selected-tag">
                                    {label}
                                    <button
                                        type="button"
                                        className="remove-tag"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            const optionValue = options.find(opt => opt.label === label)?.value;
                                            if (optionValue) handleRemoveOption(optionValue);
                                        }}
                                    >
                                        ×
                                    </button>
                                </span>
                            ))}
                            {selectedLabels.length > 3 && (
                                <span className="more-count">+{selectedLabels.length - 3}</span>
                            )}
                        </div>
                    ) : (
                        <span className="placeholder">{placeholder}</span>
                    )}
                </div>
                <div className="dropdown-arrow">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                </div>
            </div>

            {/* Dropdown menu */}
            {isOpen && (
                <div className="multi-select-dropdown">
                    {/* Search input */}
                    <div className="search-container">
                        <input
                            type="text"
                            className="search-input"
                            placeholder={currentContent.searchPlaceholder}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    {/* Action buttons */}
                    <div className="action-buttons">
                        <button
                            type="button"
                            className="action-btn select-all"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleSelectAll();
                            }}
                        >
                            {currentContent.selectAll}
                        </button>
                        <button
                            type="button"
                            className="action-btn clear-all"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleClearAll();
                            }}
                        >
                            {currentContent.clearAll}
                        </button>
                    </div>

                    {/* Options list */}
                    <div className="options-list">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => (
                                <label
                                    key={option.value}
                                    className={`option-item ${value.includes(option.value) ? 'selected' : ''}`}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <input
                                        type="checkbox"
                                        checked={value.includes(option.value)}
                                        onChange={() => handleToggleOption(option.value)}
                                        className="option-checkbox"
                                    />
                                    <span className="option-label">{option.label}</span>
                                </label>
                            ))
                        ) : (
                            <div className="no-options">
                                {currentContent.noOptions}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MultiSelect;
