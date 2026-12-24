// Leert den Teststand der offenen App im Simulator (nur dort: http://localhost). Danach `stand.js`, sonst mischen sich alte und neue Lektionen.
if (location.hostname !== 'localhost') return 'nur auf localhost'
const db = await new Promise((f) => (indexedDB.open('hiligaynon-trainer').onsuccess = (e) => f(e.target.result)))
const t = db.transaction(['karten', 'lernlog', 'lektionslog'], 'readwrite')
for (const n of ['karten', 'lernlog', 'lektionslog']) t.objectStore(n).clear()
await new Promise((f) => (t.oncomplete = f))
db.close()
localStorage.removeItem('stau-fahrt')
sessionStorage.removeItem('intro')
return 'leer'
