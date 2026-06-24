"use client";

import { useId, useState } from "react";

interface MoneyInputProps {
  label: string;
  name: string;
  defaultValue?: number;
  placeholder?: string;
  required?: boolean;
  max?: number;
}

const onlyDigits = (value: string) => value.replace(/\D/g, "");
const formatDigits = (value: string) => value ? Number(value).toLocaleString("tr-TR") : "";

export function MoneyInput({ label, name, defaultValue, placeholder = "₺ 0", required, max }: MoneyInputProps) {
  const id = useId();
  const [digits, setDigits] = useState(defaultValue ? String(Math.trunc(defaultValue)) : "");

  return (
    <label htmlFor={id} className="block">
      <span className="label">{label}{required && <span className="ml-1 text-red-500">*</span>}</span>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={formatDigits(digits)}
        onChange={(event) => setDigits(onlyDigits(event.target.value))}
        className="field"
        placeholder={placeholder}
        aria-required={required}
      />
      <input type="hidden" name={name} value={digits} />
      {typeof max === "number" && <span className="sr-only">En fazla {max}</span>}
    </label>
  );
}
