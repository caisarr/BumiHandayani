"use client";
import React from "react";
import { NumericFormat, NumericFormatProps } from "react-number-format";

interface CurrencyInputProps extends NumericFormatProps {
  className?: string;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({
  className,
  onFocus,
  ...props
}) => {
  return (
    <NumericFormat
      {...props}
      thousandSeparator="."
      decimalSeparator=","
      prefix="Rp "
      allowNegative={false}
      className={className}
      decimalScale={0} // Ubah ke 2 jika butuh sen
      fixedDecimalScale={false}
      onFocus={(e) => {
        // --- LOGIC BARU: Auto Select Semua Text ---
        e.target.select();

        // Tetap jalankan onFocus bawaan jika ada (agar tidak merusak fungsi lain)
        if (onFocus) onFocus(e);
      }}
    />
  );
};

export default CurrencyInput;
