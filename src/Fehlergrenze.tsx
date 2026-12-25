// Fängt unerwartete Fehler ab: statt eines leeren Bildschirms ein Hinweis mit Neustart. Der Lernstand ist sicher.
import { Component, type ReactNode } from 'react'
import { ortVergessen } from './neustart'
import { tx } from './sprache'

export class Fehlergrenze extends Component<{ children: ReactNode }, { fehler: boolean }> {
  state = { fehler: false }

  static getDerivedStateFromError() {
    return { fehler: true }
  }

  componentDidCatch() {
    ortVergessen() // nach dem Neuladen von vorn, nicht wieder in denselben Fehler
  }

  render() {
    if (!this.state.fehler) return this.props.children
    return (
      <div className="app">
        <main className="lernen">
          <div className="ende">
            <p className="ende-gross">{tx('Ups, da ging etwas schief', 'Oops, something went wrong')}</p>
            <p>
              {tx(
                'Dein Lernstand ist gespeichert. Lade die App einmal neu.',
                'Your progress is saved. Please reload the app.',
              )}
            </p>
            <button className="haupt" onClick={() => window.location.reload()}>
              {tx('Neu laden', 'Reload')}
            </button>
          </div>
        </main>
      </div>
    )
  }
}
