import { useEffect, useState } from 'react'
import { getCurrentAddress, setCurrentAddress, getBalance, getSymbol } from '../state/wallet.js'
import { Link } from 'react-router-dom'

export default function Home() {
  const [addressInput, setAddressInput] = useState('')
  const [current, setCurrent] = useState('')
  const [balance, setBalance] = useState(0)
  const symbol = getSymbol()

  useEffect(() => {
    const c = getCurrentAddress()
    setCurrent(c)
    setBalance(c ? getBalance(c) : 0)
  }, [])

  function handleSelect() {
    const updated = setCurrentAddress(addressInput)
    setCurrent(updated.currentAddress)
    setBalance(updated.currentAddress ? getBalance(updated.currentAddress) : 0)
    setAddressInput('')
    // broadcast change to other components via storage event
    window.dispatchEvent(new StorageEvent('storage'))
  }

  return (
    <div>
      <h1>Phillip rewards</h1>
      <p>Earn {symbol} tokens by completing learning activities, then transfer them to other addresses. This demo is frontend-only and uses your browser storage.</p>

      <div style={{ marginTop: 24, padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
        <h3>Select or create your address</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={addressInput}
            onChange={(e) => setAddressInput(e.target.value)}
            placeholder="Enter an address (any string)"
            style={{ flex: 1, padding: 8 }}
          />
          <button onClick={handleSelect}>Use address</button>
        </div>
        {current ? (
          <p style={{ marginTop: 8 }}>Current: <code>{current}</code> — Balance: <strong>{balance}</strong> {symbol}</p>
        ) : (
          <p style={{ marginTop: 8, color: '#666' }}>No address selected yet.</p>
        )}
      </div>

      <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
        <Link to="/quiz"><button>Go to Quiz</button></Link>
        <Link to="/wallet"><button>Go to Wallet</button></Link>
      </div>
    </div>
  )
}


