import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronRight, Leaf, Soup, Sparkles, Utensils, X } from 'lucide-react';
import { axiosClient } from '../../api/axiosClient';
import { getAutocompleteSuggestions } from '../../utils/foodCompatibilityEngine';
import type { CompatibilityFoodItem } from '../../types';

interface TwoFoodInputBoxProps {
  id: string;
  label: string;
  helperText: string;
  variant: 'primary' | 'secondary';
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  onSubmitEnter: () => void;
}

/**
 * Duolingo-styled chunky card input with vibrant blue/orange accents,
 * live autocomplete, keyboard support, manual entry, and quick clear button.
 */
export const TwoFoodInputBox: React.FC<TwoFoodInputBoxProps> = ({
  id,
  label,
  helperText,
  variant,
  placeholder,
  value,
  onChange,
  onSubmitEnter,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [remoteSuggestions, setRemoteSuggestions] = useState<CompatibilityFoodItem[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const { suggestions: localSuggestions, fuzzySuggestions } = useMemo(
    () => getAutocompleteSuggestions(value, 7),
    [value]
  );

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await axiosClient.get<
          Array<{
            name: string;
            alternativeNames?: string;
            category?: string;
            cuisine?: string;
            entityType?: string;
          }>
        >('/compatibility/autocomplete', {
          params: { query: value.trim(), limit: 8 },
        });
        if (cancelled || !Array.isArray(res.data)) return;
        const mapped: CompatibilityFoodItem[] = res.data.map((item) => ({
          id: `remote-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          name: item.name,
          alternativeNames: item.alternativeNames
            ? item.alternativeNames.split(',').map((s) => s.trim()).filter(Boolean)
            : [],
          category: (item.category || 'Food') as CompatibilityFoodItem['category'],
          foodType: item.entityType === 'DISH' ? 'Dish' : 'Food',
          dataSource: 'AyurWell Global Knowledge Base',
          isDish: item.entityType === 'DISH',
          ingredientDisplayNames: [
            item.cuisine ? `${item.cuisine} • ${item.category || 'Food'}` : item.category || 'Food',
            ...(item.alternativeNames ? [`Also: ${item.alternativeNames}`] : []),
          ],
        }));
        setRemoteSuggestions(mapped);
      } catch {
        if (!cancelled) setRemoteSuggestions([]);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value]);

  const suggestions = useMemo(() => {
    const merged = new Map<string, CompatibilityFoodItem>();
    for (const item of remoteSuggestions) {
      merged.set(item.name.toLowerCase(), item);
    }
    for (const item of localSuggestions) {
      if (!merged.has(item.name.toLowerCase())) {
        merged.set(item.name.toLowerCase(), item);
      }
    }
    return Array.from(merged.values()).slice(0, 8);
  }, [remoteSuggestions, localSuggestions]);

  const combinedList = useMemo(
    () => (suggestions.length > 0 ? suggestions : fuzzySuggestions),
    [suggestions, fuzzySuggestions]
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSelectSuggestion = (name: string) => {
    onChange(name);
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((prev) => (prev + 1 < combinedList.length ? prev + 1 : 0));
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : combinedList.length - 1));
      return;
    }

    if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (e.key === 'Enter') {
      if (open && activeIndex >= 0 && activeIndex < combinedList.length) {
        e.preventDefault();
        handleSelectSuggestion(combinedList[activeIndex].name);
      } else {
        setOpen(false);
        onSubmitEnter();
      }
    }
  };

  const trimmed = value.trim();
  const hasExactCatalogHit = suggestions.some(
    (s) => s.name.toLowerCase() === trimmed.toLowerCase()
  );

  const isPrimary = variant === 'primary';
  const focusRing = isPrimary
    ? 'focus-within:border-[#1CB0F6]'
    : 'focus-within:border-[#CE82FF]';
  const iconBox = isPrimary
    ? 'bg-[#DDF4FF] border-2 border-[#84D8FF] text-[#1899D6]'
    : 'bg-[#FFF5D6] border-2 border-[#FFC800] text-[#D97706]';
  const badgePill = isPrimary
    ? 'bg-[#1CB0F6] text-white'
    : 'bg-[#FF9600] text-white';

  return (
    <div
      ref={containerRef}
      className={`relative rounded-3xl bg-white/95 backdrop-blur-xs border-2 border-[#E5E5E5] border-b-[5px] ${focusRing} p-4 sm:p-5 shadow-[0_10px_28px_-14px_rgba(27,77,62,0.16)] transition-colors`}
    >
      {/* Top Card Row */}
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${iconBox}`}>
            {isPrimary ? <Leaf className="w-5 h-5" /> : <Soup className="w-5 h-5" />}
          </div>
          <div className="min-w-0">
            <label
              htmlFor={id}
              className="block text-sm font-extrabold text-[#3C3C3C] tracking-tight"
            >
              {label}
            </label>
            <p className="text-[11px] font-semibold text-[#777777] truncate">{helperText}</p>
          </div>
        </div>
        <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-xl shrink-0 ${badgePill}`}>
          {isPrimary ? 'ITEM 1' : 'ITEM 2'}
        </span>
      </div>

      {/* Input Box */}
      <div className="relative flex items-center">
        <Utensils className="w-4 h-4 text-[#AFAFAF] absolute left-4 pointer-events-none" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-activedescendant={
            activeIndex >= 0 && combinedList[activeIndex]
              ? `${id}-option-${combinedList[activeIndex].id}`
              : undefined
          }
          autoComplete="off"
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-11 pr-10 py-3.5 rounded-2xl bg-[#F7F7F7] border-2 border-[#E5E5E5] text-sm font-bold text-[#3C3C3C] placeholder:font-semibold placeholder:text-[#AFAFAF] focus:outline-none focus:bg-white focus:border-[#1CB0F6] transition-all"
        />
        {value.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setActiveIndex(-1);
              setOpen(true);
            }}
            aria-label={`Clear ${label}`}
            className="absolute right-3 p-1.5 rounded-xl text-[#AFAFAF] hover:text-[#3C3C3C] hover:bg-[#E5E5E5]/60 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Dropdown Suggestions */}
      {open && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          className="absolute z-40 left-0 right-0 mt-2 bg-white rounded-2xl border-2 border-[#E5E5E5] border-b-4 shadow-lg max-h-72 overflow-y-auto divide-y divide-[#F0F0F0]"
        >
          {suggestions.length > 0 ? (
            <div className="p-2 space-y-1">
              <p className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#AFAFAF]">
                {trimmed ? 'Matching Foods & Dishes' : 'Popular Picks'}
              </p>
              {suggestions.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    id={`${id}-option-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      handleSelectSuggestion(item.name);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 border-2 transition-colors ${
                      active
                        ? 'bg-[#DDF4FF] border-[#84D8FF] text-[#1899D6]'
                        : 'border-transparent hover:bg-[#F7F7F7] text-[#3C3C3C]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold truncate">{item.name}</span>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-lg uppercase ${
                            item.isDish
                              ? 'bg-[#FFF5D6] text-[#D97706]'
                              : 'bg-[#F2F6F0] text-[#1B4D3E]'
                          }`}
                        >
                          {item.isDish ? 'Dish' : 'Food'}
                        </span>
                      </div>
                      {item.isDish && item.ingredientDisplayNames && (
                        <p className="text-[11px] font-medium text-[#777777] truncate mt-0.5">
                          {item.ingredientDisplayNames.join(', ')}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#AFAFAF] shrink-0" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {fuzzySuggestions.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-[10px] font-extrabold uppercase tracking-wider text-[#1899D6]">
                    Did you mean?
                  </p>
                  {fuzzySuggestions.map((item, idx) => (
                    <button
                      key={item.id}
                      id={`${id}-option-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={idx === activeIndex}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        handleSelectSuggestion(item.name);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors ${
                        idx === activeIndex
                          ? 'bg-[#DDF4FF] text-[#1899D6]'
                          : 'hover:bg-[#F7F7F7] text-[#3C3C3C]'
                      }`}
                    >
                      <span className="text-sm font-bold">{item.name}</span>
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-[#F2F6F0] text-[#1B4D3E] uppercase">
                        {item.isDish ? 'Dish' : 'Food'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {trimmed && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectSuggestion(trimmed);
                  }}
                  className="w-full text-left p-3 rounded-xl bg-[#FFF5D6] hover:bg-[#FFEAA7] border-2 border-[#FFC800] transition-colors"
                >
                  <p className="text-xs font-extrabold text-[#3C3C3C] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#FF9600]" />
                    Use custom entry: &ldquo;{trimmed}&rdquo;
                  </p>
                </button>
              )}
            </div>
          )}

          {trimmed && suggestions.length > 0 && !hasExactCatalogHit && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelectSuggestion(trimmed);
              }}
              className="w-full text-left px-4 py-2.5 bg-[#F7F7F7] hover:bg-[#DDF4FF] text-xs font-bold text-[#1899D6] flex items-center justify-between"
            >
              <span>Keep manual entry: &ldquo;{trimmed}&rdquo;</span>
              <span className="text-[10px] uppercase">Custom</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
