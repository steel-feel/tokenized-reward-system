import { useEffect, useState } from 'react'
import { getCurrentAddress, getBalance, transfer, getSymbol } from '../state/wallet.js'

export default function Wallet() {
  const [address, setAddress] = useState('')
  const [balance, setBalance] = useState(0)
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const symbol = getSymbol()

  useEffect(() => {
    const addr = getCurrentAddress()
    setAddress(addr)
    setBalance(addr ? getBalance(addr) : 0)
  }, [])

  function handleTransfer() {
    if (!address) {
      setMessage('Select a from address on Home first.')
      return
    }
    if (!toAddress.trim()) {
      setMessage('Enter a destination address.')
      return
    }
    const amt = Number(amount)
    if (!amt || amt <= 0) {
      setMessage('Enter a valid amount greater than 0.')
      return
    }
    try {
      const res = transfer(address, toAddress.trim(), amt)
      setBalance(res.fromBalance)
      setMessage(`Sent ${amt} ${symbol} to ${toAddress}. New balance: ${res.fromBalance} ${symbol}.`)
      setAmount('')
      setToAddress('')
      window.dispatchEvent(new StorageEvent('storage'))
    } catch (e) {
      setMessage(e.message || 'Transfer failed.')
    }
  }

  return (
    <div>
      <h2>Wallet</h2>
      {address ? (
        <p>Current address: <code>{address}</code> — Balance: <strong>{balance}</strong> {symbol}</p>
      ) : (
        <p style={{ color: '#b00' }}>No address selected. Go to Home to select or create one.</p>
      )}
      <div style={{ marginTop: 16, padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
        <h3>Transfer tokens</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            placeholder="Recipient address"
            value={toAddress}
            onChange={(e) => setToAddress(e.target.value)}
            style={{ padding: 8 }}
          />
          <input
            placeholder={`Amount (${symbol})`}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            style={{ padding: 8 }}
          />
          <button onClick={handleTransfer} disabled={!address}>Send</button>
        </div>
        {message && <p style={{ marginTop: 8 }}>{message}</p>}
      </div>
      <p style={{ color: '#666', marginTop: 12 }}>Note: This is a frontend-only simulation stored in your browser.</p>
    </div>
  )
}


