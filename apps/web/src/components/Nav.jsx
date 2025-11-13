import { Link, useLocation } from 'react-router-dom'
import { getCurrentAddress, getBalance, getSymbol, connectMetaMask, disconnectMetaMask } from '../state/wallet.js'
import { useEffect, useState } from 'react'

export default function Nav() {
  const [addr, setAddr] = useState('')
  const [bal, setBal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const symbol = getSymbol()
  const location = useLocation()

  useEffect(() => {
    const current = getCurrentAddress()
    setAddr(current)
    setBal(current ? getBalance(current) : 0)
    const onStorage = () => {
      const a = getCurrentAddress()
      setAddr(a)
      setBal(a ? getBalance(a) : 0)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  function isActive(path) {
    return location.pathname === path
  }
  const isLanding = location.pathname === '/'

  async function handleConnect() {
    setLoading(true)
    setError('')
    try {
      await connectMetaMask()
      const current = getCurrentAddress()
      setAddr(current)
      setBal(current ? getBalance(current) : 0)
      window.dispatchEvent(new StorageEvent('storage'))
    } catch (err) {
      setError(err.message)
      setTimeout(() => setError(''), 4000)
    } finally {
      setLoading(false)
    }
  }

  async function handleDisconnect() {
    try {
      await disconnectMetaMask()
      setAddr('')
      setBal(0)
      window.dispatchEvent(new StorageEvent('storage'))
    } catch (err) {
      console.error('Disconnect error:', err)
    }
  }

  return (
    <nav className={`sticky top-0 z-50 border-b transition-all duration-300 ${isLanding ? 'bg-transparent border-transparent' : 'bg-dark-card/80 backdrop-blur-md border-dark-border'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-bold text-xl text-transparent bg-gradient-brand bg-clip-text hover:opacity-80 transition-opacity">
            Phillip
          </Link>
          {!isLanding && (
            <nav className="hidden md:flex items-center gap-1">
              <Link to="/app" className={`px-4 py-2 rounded-lg transition-all ${isActive('/app') ? 'bg-accent-primary/20 text-accent-primary' : 'text-slate-400 hover:text-accent-primary'}`}>
                Dashboard
              </Link>
              <Link to="/rewards" className={`px-4 py-2 rounded-lg transition-all ${isActive('/rewards') ? 'bg-accent-primary/20 text-accent-primary' : 'text-slate-400 hover:text-accent-primary'}`}>
                Rewards
              </Link>
            </nav>
          )}
        </div>
        <div className="flex items-center gap-3 flex-wrap justify-end">
          {error && (
            <div className="text-xs text-accent-danger bg-accent-danger/10 px-3 py-1.5 rounded border border-accent-danger">
              {error}
            </div>
          )}
          {!isLanding && addr ? (
            <>
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-dark-hover border border-dark-border">
                <span className="w-2 h-2 rounded-full bg-accent-success animate-pulse"></span>
                <span className="text-xs text-slate-400">Connected</span>
              </div>
            </>
          ) : (
            !isLanding && <span className="text-xs text-slate-500">Not Connected</span>
          )}
          {addr ? (
            <button 
              onClick={handleDisconnect}
              className="btn btn-danger btn-sm"
            >
              Disconnect
            </button>
          ) : (
            <button 
              onClick={handleConnect}
              disabled={loading}
              className="btn btn-primary btn-sm"
            >
              {loading ? 'Connecting...' : 'Connect MetaMask'}
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}
