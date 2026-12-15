import { useState } from 'react'
import Start from './Start'
import Lernsitzung from './Lernsitzung'
import { AnmeldeDialog } from './Abgleich'

export default function App() {
  const [ansicht, setAnsicht] = useState<'start' | 'lernen'>('start')
  return (
    <div className="app">
      {ansicht === 'start' ? (
        <Start onLernen={() => setAnsicht('lernen')} />
      ) : (
        <Lernsitzung onEnde={() => setAnsicht('start')} />
      )}
      <AnmeldeDialog />
    </div>
  )
}
