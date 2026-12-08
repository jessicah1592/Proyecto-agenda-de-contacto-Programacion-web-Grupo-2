import { FollowUpStatus } from '../types/contact';

const MONTHS_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function getTodayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}-${padTwo(now.getDate())}`;
}

export function getRelativeOffsetIsoDate(daysOffset: number): string {
  const target = new Date();
  target.setHours(0, 0, 0, 0);
  target.setDate(target.getDate() + daysOffset);
  return `${target.getFullYear()}-${padTwo(target.getMonth() + 1)}-${padTwo(target.getDate())}`;
}

export function getRelativeOffsetIsoDateTime(daysOffset: number, hours = 10, minutes = 30): string {
  const target = new Date();
  target.setDate(target.getDate() + daysOffset);
  target.setHours(hours, minutes, 0, 0);
  return target.toISOString();
}

export function getCurrentLocalDateTimeInput(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}-${padTwo(now.getDate())}T${padTwo(
    now.getHours()
  )}:${padTwo(now.getMinutes())}`;
}

export function getFollowUpStatus(nextFollowUp: string | null): FollowUpStatus {
  if (!nextFollowUp) {
    return 'sin_seguimiento';
  }
  const today = getTodayIsoDate();
  if (nextFollowUp < today) {
    return 'vencido';
  }
  if (nextFollowUp === today) {
    return 'hoy';
  }
  return 'proximo';
}

export function getDaysFromToday(isoDate: string): number {
  const [year, month, day] = isoDate.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatShortDate(isoValue: string | null): string {
  if (!isoValue) {
    return 'Sin registro';
  }
  const datePart = isoValue.includes('T') ? isoValue.slice(0, 10) : isoValue;
  const parts = datePart.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return isoValue;
  }
  const [year, month, day] = parts;
  return `${padTwo(day)} ${MONTHS_ES[month - 1] ?? ''} ${year}`;
}

export function formatInteractionDateTime(isoValue: string): string {
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) {
    return formatShortDate(isoValue);
  }
  const day = padTwo(parsed.getDate());
  const month = MONTHS_ES[parsed.getMonth()] ?? '';
  const year = parsed.getFullYear();
  const hours = padTwo(parsed.getHours());
  const minutes = padTwo(parsed.getMinutes());
  return `${day} ${month} ${year}, ${hours}:${minutes}`;
}

export function getFollowUpLabel(nextFollowUp: string | null): string {
  if (!nextFollowUp) {
    return 'Sin seguimiento';
  }
  const diff = getDaysFromToday(nextFollowUp);
  if (diff < 0) {
    const overdueDays = Math.abs(diff);
    return overdueDays === 1 ? 'Vencido hace 1 día' : `Vencido hace ${overdueDays} días`;
  }
  if (diff === 0) {
    return 'Seguimiento para hoy';
  }
  if (diff === 1) {
    return 'Mañana';
  }
  return `En ${diff} días`;
}
