const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatToman(amount: number, compact = false): string {
  if (compact) {
    if (amount >= 1_000_000_000) {
      const val = (amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '');
      return `${toPersianDigits(val)} میلیارد ت`;
    }
    if (amount >= 1_000_000) {
      const val = (amount / 1_000_000).toFixed(1).replace(/\.0$/, '');
      return `${toPersianDigits(val)} میلیون ت`;
    }
  }
  const formatted = new Intl.NumberFormat('en-US').format(amount);
  return `${toPersianDigits(formatted)} تومان`;
}

export function formatRial(amount: number, compact = false): string {
  if (compact) {
    if (amount >= 1_000_000_000) {
      const val = (amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '');
      return `${toPersianDigits(val)} میلیارد ریال`;
    }
    if (amount >= 1_000_000) {
      const val = (amount / 1_000_000).toFixed(1).replace(/\.0$/, '');
      return `${toPersianDigits(val)} میلیون ریال`;
    }
  }
  const formatted = new Intl.NumberFormat('en-US').format(amount);
  return `${toPersianDigits(formatted)} ریال`;
}

export function formatShortNumber(amount: number): string {
  const formatted = new Intl.NumberFormat('en-US').format(amount);
  return toPersianDigits(formatted);
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/^(خانم|آقای|دکتر|مهندس)\s+/, '')
    .trim()
    .split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`;
}
