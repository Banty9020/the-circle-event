import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatPrice(value) {
  if (value === null || value === undefined) return '';
  const raw = String(value).trim();
  if (!raw) return '';

  const cleaned = raw
    .replace(/₹/g, '')
    .replace(/Rs\.?/gi, '')
    .replace(/R$/gi, '')
    .replace(/[^0-9.,]/g, '')
    .trim();

  if (!cleaned) return '';

  const numeric = cleaned.replace(/,/g, '');
  if (numeric === '' || Number.isNaN(Number(numeric))) {
    return raw;
  }

  const [integerPart, decimalPart] = numeric.split('.');
  const formattedInteger = Number(integerPart).toLocaleString('en-IN');
  return `₹${formattedInteger}${decimalPart ? `.${decimalPart}` : ''}`;
}
