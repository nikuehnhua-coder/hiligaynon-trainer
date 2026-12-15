import { useEffect, useState } from 'react'
import Start from './Start'
import Lernsitzung from './Lernsitzung'
import { AnmeldeDialog } from './Abgleich'
import Woerterbuch from './Woerterbuch'

export default function App() {
  const [ansicht, setAnsicht] = useState<'start' | 'lernen' | 'woerterbuch'>('start')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [ansicht])
  return (
    <div className="app">
      {ansicht === 'start' && (
        <Start onLernen={() => setAnsicht('lernen')} onWoerterbuch={() => setAnsicht('woerterbuch')} />
      )}
      {ansicht === 'lernen' && <Lernsitzung onEnde={() => setAnsicht('start')} />}
      {ansicht === 'woerterbuch' && <Woerterbuch onZurueck={() => setAnsicht('start')} />}
      <AnmeldeDialog />
    </div>
  )
}
