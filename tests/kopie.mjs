// Kopie des Projekts in einem Temp-Ordner: Dort dürfen Tests Aufnahmen einarbeiten und bauen, ohne dass im echten Projekt etwas bleibt.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const TEILE = ['src', 'data', 'scripts', 'public', 'index.html', 'package.json', 'vite.config.ts', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json', 'dexie-cloud.json', 'tests/stumm.mjs', 'tests/stumm.browser.js']
export function kopieAnlegen() {
  const wurzel = new URL('..', import.meta.url).pathname
  const kopie = mkdtempSync(join(tmpdir(), 'hiligaynon-kopie-'))
  for (const f of TEILE) if (existsSync(join(wurzel, f))) cpSync(join(wurzel, f), join(kopie, f), { recursive: true })
  rmSync(join(kopie, 'public/ton'), { recursive: true, force: true })
  symlinkSync(join(wurzel, 'node_modules'), join(kopie, 'node_modules'))
  const eingang = join(kopie, 'audio-eingang')
  mkdirSync(eingang)
  return {
    wurzel,
    kopie,
    eingang,
    ruf: (...a) => execFileSync('node', ['scripts/aufnahmen.mjs', ...a], { cwd: kopie, encoding: 'utf8' }),
    bauen: () => execFileSync('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: kopie, stdio: ['ignore', 'ignore', 'inherit'] }),
  }
}
