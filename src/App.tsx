import { useState } from 'react'
import Start from './Start'
import Lernsitzung from './Lernsitzung'

export default function App() {
  const [ansicht, setAnsicht] = useState<'start' | 'lernen'>('start')
  return (
    <div className="app">
      {ansicht === 'start' ? (
        <Start onLernen={() => setAnsicht('lernen')} />
      ) : (
        <Lernsitzung onEnde={() => setAnsicht('start')} />
      )}
    </div>
  )
}
