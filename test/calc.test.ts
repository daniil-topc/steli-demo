import assert from 'node:assert/strict'
import { test } from 'node:test'
import { area, estimate, lightGrid, message, type Room } from '../src/calc.ts'
import { firms } from '../src/firms.ts'

const firm = firms.demo
const room: Room = { length: 5, width: 4, finish: 'matt', lights: 6, chandeliers: 1, cornice: 0, pipes: 1 }
// toLocaleString ставить нерозривні пробіли, для порівняння робимо їх звичайними
const plain = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ')

test('ціна: 20 м² × 350 + 6 × 150 + 250 + 100', () => {
  assert.equal(estimate(room, firm).total, 8250)
})

test('сума рядків завжди дорівнює підсумку, навіть з дробовою площею', () => {
  const { lines, total } = estimate({ ...room, length: 3.45, width: 2.7, cornice: 2.5 }, firm)
  assert.equal(lines.reduce((a, l) => a + l.sum, 0), total)
  assert.ok(lines.every((l) => Number.isInteger(l.sum)))
})

test('чого немає в кімнаті, того немає в розрахунку', () => {
  const { lines, total } = estimate({ ...room, lights: 0, chandeliers: 0, pipes: 0 }, firm)
  assert.equal(lines.length, 1)
  assert.equal(total, 7000)
})

test('площа без похибки дробових чисел', () => {
  assert.equal(area({ ...room, length: 1.1, width: 1.1 }), 1.21)
})

test('світильники всі на місці й усередині кімнати', () => {
  for (const [l, w] of [[5, 4], [12, 1], [1, 12]]) {
    for (let n = 0; n <= 40; n++) {
      const grid = lightGrid(n, l, w)
      assert.equal(grid.length, n)
      assert.ok(grid.every((p) => p.x > 0 && p.x < 1 && p.y > 0 && p.y < 1), `${n} світильників у ${l}×${w}`)
    }
  }
})

test('у заявці є ціна й контакти, а порожніх рядків про деталі немає', () => {
  const text = plain(message(room, firm, 'Олег', '067 123 45 67'))
  assert.match(text, /Орієнтовно: 8 250 грн/)
  assert.match(text, /Олег, 067 123 45 67$/)
  assert.doesNotMatch(text, /Карниз/)
})
