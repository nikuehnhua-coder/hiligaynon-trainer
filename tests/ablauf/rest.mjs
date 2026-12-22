// Grammatik-Halt, Einstufungstest, Wiederholen, Sicherung im Profil
import { grammatik, idsVon, laden, laufen, sicherung, woerter } from './gemeinsam.mjs'

const teil = process.argv[2]
const ablaeufe = {
  async grammatik({ seite, bild, pruefe }) {
    await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter') }))
    await seite.waitForSelector('.halt-titel:has-text("Eskwelahan")', { timeout: 12000 })
    await seite.waitForSelector('.halt-info:not(.unterwegs) .haupt', { timeout: 12000 })
    await seite.click('.halt-info .haupt')
    await seite.waitForTimeout(350)
    await bild('blatt')
    await seite.click('.blatt .haupt')
    await seite.waitForSelector('.grammatik')
    const g = grammatik.find((x) => x.id === 'g1-satzbau')
    const alle = g.uebungen
    let falsch = 1
    for (let i = 0; i < 60 && !(await seite.$('.abschluss')); i++) {
      await seite.waitForTimeout(60)
      if (await seite.$('.rueckmeldung-blatt')) {
        await seite.click('.rueckmeldung-blatt .haupt')
        continue
      }
      if (await seite.$('.g-vorrat')) {
        const de = (await seite.textContent('.g-vorgabe')).trim()
        const u = alle.find((x) => x.art === 'bausteine' && x.de === de)
        if (falsch-- > 0) await seite.click('.g-vorrat .g-stein:not(.benutzt)')
        else
          for (const w of u.hil.replace(/[.,!?]/g, '').split(' '))
            await seite.locator('.g-vorrat .g-stein:not(.benutzt)').filter({ hasText: new RegExp(`^${w}$`, 'i') }).first().click()
        await bild(`bausteine-${falsch}`)
        await seite.click('.lektion-fuss .haupt')
      } else if (await seite.$('.wahl-gitter')) {
        const texte = await seite.$$eval('.wahl', (b) => b.map((x) => x.lastChild.textContent))
        const u = alle.find((x) => x.art !== 'bausteine' && x.optionen.every((o) => texte.includes(o.de ?? o)) && x.optionen.length === texte.length &&
          (x.art !== 'luecke' || x.de))
        const satz = await seite.$('.g-satz')
        const richtig = satz
          ? alle.find((x) => x.art === 'luecke' && x.optionen.every((o) => texte.includes(o)) && x.optionen.length === texte.length)?.richtig
          : (u.optionen[u.richtig].de ?? u.optionen[u.richtig])
        await seite.click(`.wahl:nth-child(${texte.indexOf(richtig) + 1})`)
        await seite.waitForSelector('.rueckmeldung-blatt')
        await bild(satz ? 'luecke' : 'wahl')
      } else {
        if (i < 2) {
          await seite.waitForTimeout(500)
          await bild(`karte${i}`)
        }
        await seite.locator('.lektion-fuss .haupt').last().click({ timeout: 1500 }).catch(() => {}) // Übergang zum Abschluss
      }
    }
    await seite.waitForSelector('.abschluss')
    await seite.click('.abschluss-weiter')
    await seite.waitForSelector('.halt-info')
    pruefe(true, '')
  },
  async einstufung({ seite, bild, pruefe }) {
    await seite.click('.einstufung-knopf')
    await seite.waitForSelector('.einstufung')
    for (let i = 0; i < 40 && !(await seite.$('.einstufung-ende')); i++) {
      const frage = (await seite.textContent('.aufgabe .gross')).trim()
      const hil = await seite.$eval('.aufgabe .gross', (e) => e.classList.contains('hil'))
      const texte = await seite.$$eval('.wahl', (b) => b.map((x) => x.lastChild.textContent))
      const l = woerter.filter((w) => (hil ? w.hil : w.de) === frage).map((w) => (hil ? w.de : w.hil))
      if (i < 9) await seite.click(`.wahl:nth-child(${texte.findIndex((t) => l.includes(t)) + 1})`)
      else await seite.click('.weiss-nicht')
      if (i === 9) await bild('frage')
      await seite.waitForFunction(() => !document.querySelector('.wahl.richtig'), null, { timeout: 3000 })
    }
    await bild('ende', { fullPage: true })
    pruefe((await seite.textContent('.einstufung-ende h1')).startsWith('3 von 7'), `Ergebnis: ${await seite.textContent('.einstufung-ende h1')}`)
    await seite.click('.abschluss-weiter')
    await seite.waitForSelector('.szene')
    await seite.waitForTimeout(500)
    await bild('danach')
  },
  async wiederholen({ seite, bild, pruefe }) {
    await laden(seite, await sicherung({ ids: idsVon(1, 'Begrüßung').slice(0, 3), faellig: true }))
    await seite.waitForSelector('.wiederholen-karte')
    await seite.waitForTimeout(400)
    await bild('start', { fullPage: true })
    await seite.click('.wiederholen-karte')
    for (let i = 0; i < 25 && !(await seite.$('.ende')); i++) {
      await seite.waitForSelector('.karte')
      if (await seite.$('.option')) await seite.click('.option')
      else if (await seite.$('.eingabe')) {
        await seite.fill('.eingabe', i % 2 ? 'salamat' : 'tubig')
        await seite.press('.eingabe', 'Enter')
      }
      await seite.waitForSelector('.bewertungen')
      if (i < 2) await bild(`antwort${i}`)
      await seite.click('.bewertung.gut')
      await seite.waitForTimeout(120)
    }
    await seite.waitForSelector('.ende')
    await bild('ende')
    pruefe((await seite.textContent('.ende')).includes('6 Karten'), await seite.textContent('.ende'))
  },
  async sicherung({ seite, bild, pruefe }) {
    // Laden, während das Profil offen ist: neue Stempel entstehen, ohne dass das Profil abstürzt
    await seite.click('.tab:has-text("Profil")')
    await seite.setInputFiles('input[type=file]', await sicherung({ ids: idsVon(1, 'Begrüßung', 'Grundwörter') }))
    await seite.waitForSelector('.meldung')
    await seite.waitForTimeout(500)
    pruefe((await seite.textContent('.stempelheft-linie')).includes('2/7'), 'Stempel nach dem Laden fehlen')
    await bild('geladen')
    await seite.setInputFiles('input[type=file]', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('kaputt') })
    await seite.waitForSelector('.meldung.fehler')
    // Englisch, Tagesziel
    await seite.click('.segmente button:has-text("English")')
    await seite.waitForSelector('.tab:has-text("Learn")')
    await seite.click('.tab:has-text("Learn")')
    await seite.waitForSelector('.szene')
    await seite.waitForTimeout(500)
    await bild('englisch')
  },
}
const orte = { grammatik: 4185, einstufung: 4186, wiederholen: 4187, sicherung: 4188 }
await laufen(teil, orte[teil], ['iphone', 'd1280'], ablaeufe[teil])
