// Regel: Tests machen keinen Ton. Jeder Testbrowser kommt aus tests/stumm.mjs.
import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const skripte = ['tests', 'abnahme', 'scripts'].flatMap((o) =>
  readdirSync(o, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(mjs|js|ts)$/.test(f)).map((f) => `${o}/${f}`),
)

test('kein Skript startet einen Browser an der Stummschaltung vorbei', () => {
  const laut = skripte.filter((f) => !f.startsWith('tests/stumm.') && /from ['"]playwright|require\(['"]playwright|import\(['"]playwright/.test(readFileSync(f, 'utf8')))
  expect(laut).toEqual([])
})
