export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return '0:00';
  }
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const remainder = total % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

export function formatNoteDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric' }).format(date);
}

export function hasMaskedDigits(value: string): boolean {
  return /[•*]/.test(value);
}

export function maskAccount(value: string): string {
  const clean = value.trim().replace(/\s+/g, ' ');
  if (!clean) {
    return '••••';
  }
  if (hasMaskedDigits(clean)) {
    return clean;
  }
  const groups = clean.split(' ');
  if (groups.length >= 2) {
    return groups
      .map((group, index) => {
        if (index === 0 || index === groups.length - 1) {
          return group;
        }
        return group.replace(/[A-Za-z0-9]/g, '•');
      })
      .join(' ');
  }
  const compact = clean.replace(/[\s-]/g, '');
  if (compact.length <= 4) {
    return '••••';
  }
  const head = compact.length <= 8 ? 2 : 4;
  const tail = compact.length <= 8 ? 2 : 4;
  const middle = Math.max(4, compact.length - head - tail);
  return `${compact.slice(0, head)} ${'•'.repeat(middle)} ${compact.slice(-tail)}`;
}
