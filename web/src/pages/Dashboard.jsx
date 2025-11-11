import { useEffect, useState } from 'react'
import { getCurrentAddress, getBalance, getSymbol, transferERC20, getOnChainBalance, getSepoliaExplorerUrl } from '../state/wallet.js'

export default function Dashboard() {
  const [current, setCurrent] = useState('')
  const [balance, setBalance] = useState(0)
  const [toAddress, setToAddress] = useState('')
  const [amount, setAmount] = useState('')
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')
  const [loading, setLoading] = useState(false)
  const symbol = getSymbol()

  useEffect(() => {
    const loadBalance = async () => {
      const c = getCurrentAddress()
      setCurrent(c)
      
      if (c) {
        try {
          // Try to fetch on-chain balance
          const balanceData = await getOnChainBalance(c)
          setBalance(parseFloat(balanceData.formatted))
        } catch (error) {
          // Fallback to local balance
          console.warn('Failed to fetch on-chain balance:', error)
          setBalance(getBalance(c))
        }
      } else {
        setBalance(0)
      }
    }

    loadBalance()
    
    const handleStorageChange = async () => {
      const newAddr = getCurrentAddress()
      setCurrent(newAddr)
      
      if (newAddr) {
        try {
          const balanceData = await getOnChainBalance(newAddr)
          setBalance(parseFloat(balanceData.formatted))
        } catch (error) {
          console.warn('Failed to fetch on-chain balance:', error)
          setBalance(getBalance(newAddr))
        }
      } else {
        setBalance(0)
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const handleTransfer = async () => {
    if (!current) {
      setMessage('Please connect your MetaMask wallet first')
      setMessageType('error')
      return
    }
    if (!toAddress.trim()) {
      setMessage('Enter a recipient address')
      setMessageType('error')
      return
    }
    const amt = Number(amount)
    if (!amt || amt <= 0) {
      setMessage('Enter a valid amount greater than 0')
      setMessageType('error')
      return
    }
    if (amt > balance) {
      setMessage('Insufficient balance for this transfer')
      setMessageType('error')
      return
    }

    setLoading(true)
    setMessage('')
    try {
      // Execute ERC20 transfer on Sepolia
      const result = await transferERC20(current, toAddress.trim(), amount)
      
      // Refresh balance from on-chain
      const balanceData = await getOnChainBalance(current)
      setBalance(parseFloat(balanceData.formatted))
      
      setMessage(`✓ Sent ${amt} ${symbol} successfully!\nTx: ${result.txHash.substring(0, 10)}...`)
      setMessageType('success')
      setAmount('')
      setToAddress('')
      window.dispatchEvent(new StorageEvent('storage'))
    } catch (e) {
      setMessage(e.message || 'Transfer failed')
      setMessageType('error')
    } finally {
      setLoading(false)
    }
    
    setTimeout(() => setMessage(''), 5000)
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="animate-fade-in">
        <h1 className="text-4xl md:text-5xl font-bold mb-2">Dashboard</h1>
        <p className="text-subtitle">Manage your wallet and transfer tokens</p>
      </div>

      {/* Wallet Info Card */}
      {current ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Balance Overview */}
          <div className="card p-6 md:p-8">
            <h2 className="text-slate-400 text-sm font-semibold mb-4 uppercase tracking-wide">Current Balance</h2>
            <div className="space-y-4">
              <div className="flex items-baseline gap-3">
                <div className="text-5xl md:text-6xl font-bold bg-gradient-brand bg-clip-text">
                  {balance.toLocaleString()}
                </div>
                <div className="text-2xl text-slate-400">{symbol}</div>
              </div>
              <div className="p-3 bg-dark-card rounded-lg border border-dark-border">
                <p className="text-xs text-slate-500 mb-1">Wallet Address</p>
                <p className="text-sm font-mono text-slate-300 break-all">{current}</p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <span className="status-dot status-dot-online"></span>
                <span className="text-sm text-accent-success">Connected</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="text-slate-400 text-xs font-semibold mb-4 uppercase tracking-wide">Asset Info</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Token</span>
                  <span className="font-semibold">{symbol}</span>
                </div>
                <div className="h-px bg-dark-border"></div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Network</span>
                  <span className="font-semibold">MetaMask</span>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="text-slate-400 text-xs font-semibold mb-4 uppercase tracking-wide">Status</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent-success"></span>
                  <span className="text-sm text-slate-300">Wallet Connected</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent-primary"></span>
                  <span className="text-sm text-slate-300">Ready to Transfer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-8 border-dashed border-accent-primary/50">
          <div className="text-center space-y-4">
            <div className="text-4xl">🔐</div>
            <h2 className="text-2xl font-bold">Wallet Not Connected</h2>
            <p className="text-slate-400">Connect your MetaMask wallet to view your balance and make transfers</p>
          </div>
        </div>
      )}

      {/* Transfer Section */}
      {current && (
        <div className="card p-6 md:p-8">
          <h2 className="text-2xl font-bold mb-6">Send Tokens</h2>
          
          <div className="space-y-4">
            {/* Recipient Address */}
            <div>
              <label className="label">Recipient Address</label>
              <input
                type="text"
                placeholder="0x..."
                value={toAddress}
                onChange={(e) => setToAddress(e.target.value)}
                className="input"
              />
            </div>

            {/* Amount */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Amount</label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  min="0"
                  className="input"
                />
              </div>
              <div>
                <label className="label">Token</label>
                <div className="input flex items-center bg-slate-900">
                  {symbol}
                </div>
              </div>
            </div>

            {/* Max Button & Balance Check */}
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Available: {balance} {symbol}</span>
              <button
                onClick={() => setAmount(balance.toString())}
                className="btn btn-ghost btn-sm"
              >
                Use Max
              </button>
            </div>

            {/* Send Button */}
            <button
              onClick={handleTransfer}
              disabled={!current || loading || !toAddress || !amount}
              className="btn btn-primary btn-lg w-full"
            >
              {loading ? '⏳ Sending...' : '🚀 Send Tokens'}
            </button>

            {/* Message Alert */}
            {message && (
              <div className={`alert alert-${messageType}`}>
                <span className="text-xl">
                  {messageType === 'success' ? '✓' : '✕'}
                </span>
                <div className="flex-1">
                  <p className="font-semibold">
                    {messageType === 'success' ? 'Success' : 'Error'}
                  </p>
                  <p className="text-sm whitespace-pre-wrap break-words">{message}</p>
                  {messageType === 'success' && message.includes('Tx:') && (
                    <a 
                      href={`https://sepolia.etherscan.io/tx/${message.split('Tx: ')[1]?.split('...')[0]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-accent-primary hover:underline mt-2 inline-block"
                    >
                      View on Etherscan →
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="card p-6 bg-accent-primary/5 border-accent-primary/30">
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          <span>ℹ️</span> How to Use
        </h3>
        <ul className="text-sm text-slate-300 space-y-2">
          <li>• Complete quizzes on the Rewards page to earn tokens</li>
          <li>• Each correct answer gives you tokens</li>
          <li>• Use the dashboard to transfer tokens to other addresses</li>
          <li>• All transactions are tracked locally</li>
        </ul>
      </div>
    </div>
  )
}


