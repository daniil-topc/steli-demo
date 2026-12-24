import type { FinishId, Firm } from './firms'

export type Room = {
  length: number // м
  width: number // м
  finish: FinishId
  lights: number
  chandeliers: number
  cornice: number // м
  pipes: number
}

export type Line = { label: string; detail: string; sum: number }

export const LIMITS = {
  size: { min: 1, max: 12, step: 0.1 },
  lights: { min: 0, max: 40, step: 1 },
  chandeliers: { min: 0, max: 4, step: 1 },
  cornice: { min: 0, max: 24, step: 0.5 },
  pipes: { min: 0, max: 10, step: 1 },
} as const

/** Кроки по 0,1 накопичують похибку (0.1 + 0.2), тому округлюємо до сотих. */
export const round2 = (n: number) => Math.round(n * 100) / 100

export const area = (r: Room) => round2(r.length * r.width)

export function estimate(room: Room, firm: Firm): { lines: Line[]; total: number } {
  const finish = firm.finishes.find((f) => f.id === room.finish) ?? firm.finishes[0]
  const s = area(room)
  const { rates } = firm
  const lines: Line[] = [
    { label: `${finish.name} стеля з монтажем`, detail: `${num(s)} м² × ${finish.price} грн`, sum: s * finish.price },
    { label: 'Точкові світильники', detail: `${room.lights} шт × ${rates.light} грн`, sum: room.lights * rates.light },
    { label: 'Люстра', detail: `${room.chandeliers} шт × ${rates.chandelier} грн`, sum: room.chandeliers * rates.chandelier },
    { label: 'Карниз для штор', detail: `${num(room.cornice)} м × ${rates.cornice} грн`, sum: room.cornice * rates.cornice },
    { label: 'Обхід труб', detail: `${room.pipes} шт × ${rates.pipe} грн`, sum: room.pipes * rates.pipe },
  ]
    .map((l) => ({ ...l, sum: Math.round(l.sum) }))
    .filter((l) => l.sum > 0)
  return { lines, total: lines.reduce((a, l) => a + l.sum, 0) }
}

export const num = (n: number) => n.toLocaleString('uk-UA', { maximumFractionDigits: 2 })
export const uah = (n: number) => `${n.toLocaleString('uk-UA')} грн`

/** Точки світильників у частках кімнати (0..1): рівна сітка, неповний ряд по центру. */
export function lightGrid(n: number, length: number, width: number): { x: number; y: number }[] {
  if (n === 0) return []
  const cols = Math.min(n, Math.max(1, Math.round(Math.sqrt((n * length) / width))))
  const rows = Math.ceil(n / cols)
  return Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols)
    const inRow = row === rows - 1 ? n - row * cols : cols
    return { x: ((i % cols) + 0.5) / inRow, y: (row + 0.5) / rows }
  })
}

export function message(room: Room, firm: Firm, name: string, phone: string): string {
  const finish = firm.finishes.find((f) => f.id === room.finish) ?? firm.finishes[0]
  return [
    'Нова заявка з калькулятора',
    `Кімната ${num(room.length)} × ${num(room.width)} м, ${num(area(room))} м²`,
    `Полотно: ${finish.name.toLowerCase()}`,
    room.lights > 0 && `Світильники: ${room.lights}`,
    room.chandeliers > 0 && `Люстра: ${room.chandeliers}`,
    room.cornice > 0 && `Карниз: ${num(room.cornice)} м`,
    room.pipes > 0 && `Труби: ${room.pipes}`,
    `Орієнтовно: ${uah(estimate(room, firm).total)}`,
    '',
    `${name}, ${phone}`,
  ]
    .filter((l) => l !== false)
    .join('\n')
}
