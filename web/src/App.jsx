import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import Dashboard from './pages/Dashboard.jsx'
import Rewards from './pages/Rewards.jsx'
import Nav from './components/Nav.jsx'
import Landing from './pages/Landing.jsx'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-dark">
        <Nav />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/app" element={<Dashboard />} />
            <Route path="/rewards" element={<Rewards />} />
            <Route path="/quiz" element={<Rewards />} />
            <Route path="/wallet" element={<Dashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="border-t border-dark-border py-8 mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500 text-sm">
            <p>Phillip Rewards — Learn DeFi, Earn Tokens</p>
            <p className="text-xs mt-2 text-slate-600">Built with React and MetaMask Integration</p>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  )
}

export default App
