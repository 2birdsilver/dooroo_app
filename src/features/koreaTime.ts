// Server timestamps without an offset are interpreted as UTC. Calendar dates and EXIF wall times are not instants.
export function koreaTimestamp(value?: string | null): string {
  if (!value) return '';
  const raw=value.trim().replace(' ','T');
  const instant=new Date(/(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)?raw:raw+'Z');
  if (!Number.isFinite(instant.getTime())) return value.replace('T',' ').slice(0,16);
  return new Date(instant.getTime()+9*3600000).toISOString().slice(0,16).replace('T',' ');
}
// A local calendar carrier for the current Korean civil date, not an instant.
export function koreaToday(): Date {
  const d=new Date(Date.now()+9*3600000);
  return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());
}
