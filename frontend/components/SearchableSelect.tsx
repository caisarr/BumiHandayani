"use client";
import { useState, useEffect, useRef } from "react";
import { ChevronDown, X, Check, Search } from "lucide-react";

type Option = {
  value: string | number;
  label: string;
};

interface SearchableSelectProps {
  options: Option[];
  value: string | number;
  onChange: (value: string | number) => void;
  placeholder?: string;
  className?: string;
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Pilih...",
  className = "",
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Cari label dari value yang terpilih saat ini untuk ditampilkan
  // Kita konversi ke string agar aman saat membandingkan number vs string
  const selectedOption = options.find((o) => String(o.value) === String(value));

  // Efek untuk handle klik di luar elemen agar dropdown tertutup
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter opsi berdasarkan pencarian
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={`relative ${className}`} ref={wrapperRef}>
      {/* TRIGGER BUTTON (Tampilan Input saat tertutup) */}
      <div
        className="w-full border border-slate-300 p-2 rounded-lg bg-white flex items-center justify-between cursor-pointer focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 min-h-[38px]"
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) setSearch(""); // Reset search saat dibuka
        }}
      >
        <span
          className={`text-sm truncate ${
            selectedOption ? "text-slate-700 font-medium" : "text-slate-400"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown size={16} className="text-slate-400 shrink-0 ml-2" />
      </div>

      {/* DROPDOWN LIST */}
      {isOpen && (
        <div className="absolute z-50 mt-1 w-full min-w-[250px] bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-100 origin-top-left">
          {/* Input Search di dalam dropdown */}
          <div className="p-2 border-b border-slate-100 bg-slate-50 sticky top-0 flex items-center gap-2">
            <Search size={14} className="text-slate-400" />
            <input
              type="text"
              className="w-full bg-transparent text-sm focus:outline-none text-slate-700 placeholder:text-slate-400"
              placeholder="Ketik untuk mencari..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          {/* List Opsi */}
          <div className="overflow-y-auto flex-1 p-1 custom-scrollbar">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <div
                  key={option.value}
                  className={`px-3 py-2 text-sm rounded cursor-pointer transition-colors flex items-center justify-between ${
                    String(option.value) === String(value)
                      ? "bg-blue-50 text-blue-700 font-bold"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    setSearch("");
                  }}
                >
                  <span className="truncate">{option.label}</span>
                  {String(option.value) === String(value) && (
                    <Check size={14} />
                  )}
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-slate-400 italic">
                Tidak ditemukan &quot;{search}&quot;
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
