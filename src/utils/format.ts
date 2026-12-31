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

export function responseTime(minutes: number) {
  if (minutes <= 0) return 'مهلت پاسخ گذشته است';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${toPersianDigits(hours)} ساعت`, rest && `${toPersianDigits(rest)} دقیقه`]
    .filter(Boolean).join(' و ');
}

// Show a shorter amount only when it preserves the exact value.
export function overviewToman(amount: number) {
  if (amount >= 1_000_000 && amount % 100_000 === 0) {
    return formatToman(amount, true).replace(/ ت$/, ' تومان');
  }
  return formatToman(amount);
}
