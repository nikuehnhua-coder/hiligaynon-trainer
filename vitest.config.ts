import { defineConfig } from 'vitest/config'

// Logik-Tests (tests/*.test.ts). Die Abläufe im Browser prüft tests/ablauf/ mit Playwright.
export default defineConfig({ test: { include: ['tests/**/*.test.ts'], setupFiles: ['tests/vorbereiten.ts'], testTimeout: 30000 } })
