import Quiz from './Quiz.jsx'
import { getSymbol } from '../state/wallet.js'

export default function Rewards() {
  const symbol = getSymbol()
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="animate-fade-in">
        <h1 className="text-4xl md:text-5xl font-bold mb-2">Learning Activities</h1>
        <p className="text-subtitle">Complete quizzes to earn {symbol} tokens and level up your DeFi knowledge</p>
      </div>

      {/* How It Works */}
      <div className="card p-8 border-accent-primary/30">
        <div className="flex gap-6">
          <div className="text-6xl flex-shrink-0">📚</div>
          <div>
            <h2 className="text-2xl font-bold mb-3">How It Works</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              Complete interactive DeFi quizzes to earn {symbol} tokens. Each correct answer gets you closer to mastering decentralized finance. Transfer your earned tokens to any address and watch your rewards grow.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-2xl">1️⃣</span>
                <span>Connect Wallet</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">2️⃣</span>
                <span>Take Quiz</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">3️⃣</span>
                <span>Earn Tokens</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">4️⃣</span>
                <span>Transfer</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active Quiz */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Active Quizzes</h2>
          <span className="badge badge-success">1 Available</span>
        </div>
        <div className="card p-8">
          <Quiz />
        </div>
      </div>

      {/* Coming Soon */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Coming Soon</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="card p-6 opacity-60">
            <div className="text-4xl mb-3">🔐</div>
            <h3 className="font-bold mb-2">Smart Contract Basics</h3>
            <p className="text-slate-400 text-sm">Learn how smart contracts work and how to interact with them safely.</p>
          </div>
          <div className="card p-6 opacity-60">
            <div className="text-4xl mb-3">🏦</div>
            <h3 className="font-bold mb-2">Yield Farming Guide</h3>
            <p className="text-slate-400 text-sm">Master yield farming strategies and maximize your returns.</p>
          </div>
          <div className="card p-6 opacity-60">
            <div className="text-4xl mb-3">💱</div>
            <h3 className="font-bold mb-2">DEX Mastery</h3>
            <p className="text-slate-400 text-sm">Understand decentralized exchanges and token swapping.</p>
          </div>
          <div className="card p-6 opacity-60">
            <div className="text-4xl mb-3">🌍</div>
            <h3 className="font-bold mb-2">Web3 Fundamentals</h3>
            <p className="text-slate-400 text-sm">Explore the foundations of Web3 and decentralized applications.</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 text-center">
          <div className="text-4xl mb-2">1</div>
          <p className="text-slate-400 font-semibold">Active Quiz</p>
          <p className="text-xs text-slate-500 mt-1">Ready to complete</p>
        </div>
        <div className="card p-6 text-center">
          <div className="text-4xl mb-2">4</div>
          <p className="text-slate-400 font-semibold">Coming Soon</p>
          <p className="text-xs text-slate-500 mt-1">Under development</p>
        </div>
        <div className="card p-6 text-center">
          <div className="text-4xl mb-2">∞</div>
          <p className="text-slate-400 font-semibold">Total Rewards</p>
          <p className="text-xs text-slate-500 mt-1">Unlimited earning</p>
        </div>
      </div>

      {/* Info Box */}
      <div className="card p-6 bg-accent-success/5 border-accent-success/30">
        <div className="flex gap-4">
          <span className="text-3xl">💡</span>
          <div>
            <h3 className="font-bold mb-2">Pro Tips</h3>
            <ul className="text-sm text-slate-300 space-y-2">
              <li>• Complete each quiz once per wallet address</li>
              <li>• All correct answers earn maximum rewards</li>
              <li>• Transfer your tokens freely to other addresses</li>
              <li>• Check back soon for more learning opportunities</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
