"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

export interface SelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export default function CustomSelect({
  options,
  value,
  onChange,
  placeholder = "请选择",
  disabled = false,
  className = "",
  style,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; width: number } | null>(null);
  const selectRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
      updatePosition();
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    const handleScroll = () => {
      if (isOpen) {
        updatePosition();
      }
    };

    const handleResize = () => {
      if (isOpen) {
        updatePosition();
      }
    };

    window.addEventListener("scroll", handleScroll, true);
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen]);

  const updatePosition = () => {
    if (selectRef.current) {
      const rect = selectRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 8,
        left: rect.left,
        width: rect.width,
      });
    }
  };

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      updatePosition();
    }
    setIsOpen(!isOpen);
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <>
      <div
        ref={selectRef}
        onClick={handleToggle}
        className={`relative cursor-pointer transition-all duration-300 ${className}`}
        style={{
          background: "rgba(255, 255, 255, 0.05)",
          border: isOpen
            ? "1px solid rgba(142, 108, 255, 0.5)"
            : "1px solid rgba(255, 255, 255, 0.15)",
          borderRadius: "12px",
          padding: "0.75rem 1rem",
          color: "#ffffff",
          minHeight: "48px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: isOpen
            ? "0 0 0 3px rgba(142, 108, 255, 0.1), 0 0 20px rgba(142, 108, 255, 0.2)"
            : "none",
          ...style,
        }}
        onMouseEnter={(e) => {
          if (!isOpen && !disabled) {
            e.currentTarget.style.borderColor = "rgba(142, 108, 255, 0.3)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.07)";
          }
        }}
        onMouseLeave={(e) => {
          if (!isOpen) {
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.15)";
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
          }
        }}
      >
        <span
          style={{
            color: selectedOption ? "#ffffff" : "rgba(255, 255, 255, 0.35)",
            flex: 1,
            textAlign: "left",
          }}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <svg
          className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          style={{
            color: "rgba(255, 255, 255, 0.7)",
            flexShrink: 0,
            marginLeft: "0.5rem",
          }}
        >
          <path
            d="M5 7.5L10 12.5L15 7.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {isOpen &&
        position &&
        createPortal(
          <div
            ref={dropdownRef}
            className="fixed z-[10000] custom-select-dropdown"
            style={{
              top: `${position.top}px`,
              left: `${position.left}px`,
              width: `${position.width}px`,
              background: "#1A1C2E",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              borderRadius: "12px",
              boxShadow: "0 8px 30px rgba(0, 0, 0, 0.4)",
              overflow: "hidden",
              maxHeight: "300px",
              overflowY: "auto",
              scrollbarWidth: "thin",
              scrollbarColor: "rgba(142, 108, 255, 0.3) transparent",
            }}
            onScroll={(e) => {
              // 防止滚动时关闭下拉菜单
              e.stopPropagation();
            }}
          >
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <div
                  key={option.value}
                  onClick={() => handleSelect(option.value)}
                  className="relative px-4 py-3 cursor-pointer transition-all duration-200"
                  style={{
                    background: isSelected
                      ? (() => {
                          // 根据选项值判断优先级
                          if (option.value === "紧急") return "rgba(218, 63, 240, 0.2)";
                          if (option.value === "重要") return "rgba(142, 108, 255, 0.2)";
                          return "rgba(92, 82, 204, 0.2)";
                        })()
                      : "transparent",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "rgba(150, 120, 255, 0.15)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = "transparent";
                    }
                  }}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      style={{ 
                        color: (() => {
                          if (option.value === "紧急") return "#DA3FF0";
                          if (option.value === "重要") return "#8E6CFF";
                          return "#5C52CC";
                        })(),
                        flexShrink: 0 
                      }}
                    >
                      <path
                        d="M15 4.5L6.75 12.75L3 9"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}

