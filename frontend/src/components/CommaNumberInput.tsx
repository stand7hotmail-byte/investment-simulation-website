"use client";

import { useState, useEffect } from "react";
import { formatNumber, parseCommaNumber } from "@/lib/format";

interface Props {
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

export function CommaNumberInput({
  value,
  onChange,
  min = 0,
  max,
  placeholder,
  className,
  ariaLabel,
}: Props) {
  const [displayValue, setDisplayValue] = useState(() => formatNumber(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(formatNumber(value));
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const filtered = raw.replace(/[^\d]/g, "");
    if (filtered === "") {
      setDisplayValue("");
      onChange(min);
      return;
    }
    const num = parseCommaNumber(filtered, min);
    const clamped = max !== undefined ? Math.min(max, Math.max(min, num)) : Math.max(min, num);
    setDisplayValue(formatNumber(clamped));
    onChange(clamped);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setDisplayValue(formatNumber(value));
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      value={displayValue}
      onChange={handleChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      placeholder={placeholder}
      className={className}
      aria-label={ariaLabel}
    />
  );
}
