"use client";
import React from "react";
import { NumericFormat, NumericFormatProps } from "react-number-format";

interface CurrencyInputProps extends NumericFormatProps {
  className?: string;
}

const CurrencyInput: React.FC<CurrencyInputProps> = ({
  className,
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
      fixedDecimalScale={false} // Ubah ke true jika butuh sen
    />
  );
};

export default CurrencyInput;
