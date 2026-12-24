// Holt nach `npm run build` die neue Fassung in die offene App im Simulator und lädt sie neu (siehe fern.mjs). Meldet „neu“ oder „nichts neues“.
const r = await navigator.serviceWorker.getRegistration()
r.update()
for (let i = 0; i < 40 && !r.waiting; i++) await new Promise((f) => setTimeout(f, 200))
const w = r.waiting
// oxlint-disable-next-line unicorn/require-post-message-target-origin -- Service Worker, kein Fenster
if (w) setTimeout(() => { w.postMessage({ type: 'SKIP_WAITING' }); setTimeout(() => location.reload(), 900) }, 100)
return w ? 'neu' : 'nichts neues'
