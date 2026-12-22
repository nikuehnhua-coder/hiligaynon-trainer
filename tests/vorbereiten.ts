import 'fake-indexeddb/auto'
import { vi } from 'vitest'

// Tests laufen ohne Abgleich: die Cloud-Erweiterung wird durch eine leere Hülle ersetzt (kein Netz).
vi.mock('dexie-cloud-addon', () => ({
  default: (db: { cloud?: unknown }) => {
    db.cloud = { configure() {} }
  },
}))
