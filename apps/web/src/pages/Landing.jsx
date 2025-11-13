import { useNavigate } from 'react-router-dom'
import { connectMetaMask, getBalance, getSymbol, getCurrentAddress } from '../state/wallet.js'
import { useState } from 'react'

export default function Landing() {
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const symbol = getSymbol()

  async function handleConnect() {
    setLoading(true)
    setError('')
    try {
      await connectMetaMask()
      const current = getCurrentAddress()
      getBalance(current)
      window.dispatchEvent(new StorageEvent('storage'))
      navigate('/app')
    } catch (e) {
      setError(e.message || 'Failed to connect MetaMask')
      setTimeout(() => setError(''), 4000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center py-12">
      <div className="max-w-3xl mx-auto w-full px-4">
        <div className="text-center space-y-8 animate-fade-in">
          {/* Heading */}
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-brand bg-clip-text text-transparent">
              Phillip Rewards
            </h1>
            <p className="text-2xl text-slate-400 font-light">
              Learn DeFi. Earn Tokens. 🚀
            </p>
          </div>

          {/* Description */}
          <p className="text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
            Complete interactive DeFi quizzes to earn <span className="font-semibold text-accent-primary">{symbol}</span> tokens. Connect your MetaMask wallet, learn fundamental concepts, and watch your rewards grow.
          </p>

          {/* CTA Section */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button 
              onClick={handleConnect}
              disabled={loading}
              className="btn btn-primary btn-lg min-w-[200px]"
            >
              {loading ? '⏳ Connecting...' : '🦊 Connect MetaMask'}
            </button>
            <button 
              onClick={() => navigate('/rewards')} 
              className="btn btn-secondary btn-lg min-w-[200px]"
            >
              📚 View Rewards
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-error max-w-md mx-auto">
              <span className="text-xl">⚠️</span>
              <div>
                <p className="font-semibold">Connection Error</p>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          )}

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-dark-border">
            <div className="card p-6 hover:border-accent-primary/50">
              <div className="text-5xl mb-4">📚</div>
              <h3 className="font-bold text-lg mb-2">Learn DeFi</h3>
              <p className="text-slate-400 text-sm">Master fundamental DeFi concepts through engaging quizzes.</p>
            </div>
            <div className="card p-6 hover:border-accent-primary/50">
              <div className="text-5xl mb-4">�</div>
              <h3 className="font-bold text-lg mb-2">Earn Tokens</h3>
              <p className="text-slate-400 text-sm">Get {symbol} tokens for every quiz you complete successfully.</p>
            </div>
            <div className="card p-6 hover:border-accent-primary/50">
              <div className="text-5xl mb-4">🔄</div>
              <h3 className="font-bold text-lg mb-2">Transfer Instantly</h3>
              <p className="text-slate-400 text-sm">Send your earned rewards to any address with one click.</p>
            </div>
          </div>

          {/* Benefits Section */}
          <div className="card p-8 bg-accent-primary/5 border-accent-primary/30">
            <h2 className="text-2xl font-bold mb-6">Why Phillip Rewards?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
              <div className="flex gap-3">
                <span className="text-2xl">✅</span>
                <div>
                  <p className="font-semibold">MetaMask Integrated</p>
                  <p className="text-sm text-slate-400">Securely connect via your MetaMask wallet</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">🎯</span>
                <div>
                  <p className="font-semibold">Interactive Learning</p>
                  <p className="text-sm text-slate-400">Engage with real DeFi concepts</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">⚡</span>
                <div>
                  <p className="font-semibold">Instant Rewards</p>
                  <p className="text-sm text-slate-400">Earn tokens immediately after completion</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">🔐</span>
                <div>
                  <p className="font-semibold">Fully Secure</p>
                  <p className="text-sm text-slate-400">Your wallet, your funds, your control</p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA Button Again */}
          <button 
            onClick={handleConnect}
            disabled={loading}
            className="btn btn-primary btn-lg min-w-[240px]"
          >
            {loading ? '⏳ Connecting...' : '🚀 Get Started Now'}
          </button>
        </div>
      </div>
    </div>
  )
}


