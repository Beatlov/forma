import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'
import { expect, test } from 'vitest'
import { assemble, game } from '../src/app/source'

test('сборка совпадает с опубликованным HTML', () => {
  const built = readFileSync('dist/index.html')
  expect(Buffer.from(assemble()).equals(built)).toBe(true)
  expect(built.equals(readFileSync('index.html'))).toBe(true)
})

test('один встроенный классический скрипт без внешних ресурсов', () => {
  const html = assemble()
  expect(html.match(/<script\b/gi)).toHaveLength(1)
  expect(html).not.toMatch(/<(?:script|img|link)\b[^>]*(?:src|href)=/i)
  expect(html).not.toMatch(/{{(?:game|styles)}}/)
  expect(() => new Script(game)).not.toThrow()
})

test('защита от преждевременного закрытия блока', () => {
  expect(() => assemble('</ScRiPt>')).toThrow()
  expect(() => assemble('', '</STYLE >')).toThrow()
  expect(assemble("$&")).toContain('$&')
})
