export interface Hours { days: number[]; open: string; close: string }

/** Jaipur time, wherever the visitor is. */
export function openState(hours: Hours[], now = new Date()): { open: boolean; until?: string; opens?: string } {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((p) => [p.type, p.value]))
  const today = hours.find((h) => h.days.includes(['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday)))
  const time = `${parts.hour}:${parts.minute}`
  if (!today) return { open: false }
  if (time >= today.open && time < today.close) return { open: true, until: today.close }
  return { open: false, opens: time < today.open ? today.open : undefined }
}
export const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}` }
