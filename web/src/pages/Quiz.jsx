import { useEffect, useState } from 'react'
import { getCurrentAddress, hasCompletedQuiz, markQuizCompleted, getSymbol } from '../state/wallet.js'

const QUESTIONS = [
  {
    q: 'What does DeFi stand for?',
    options: ['Decentralized Finance', 'Defined Finance', 'Default Finance'],
    answer: 0,
  },
  {
    q: 'Which network concept allows users to swap tokens without intermediaries?',
    options: ['Central bank', 'Automated market maker (AMM)', 'Wire transfer'],
    answer: 1,
  },
  {
    q: 'What is a common risk when providing liquidity?',
    options: ['Impermanent loss', 'Guaranteed loss', 'Tax-free yield'],
    answer: 0,
  },
]

const AWARD_PER_CORRECT = 10

export default function Quiz() {
  const [address, setAddress] = useState('')
  const [completed, setCompleted] = useState(false)
  const [answers, setAnswers] = useState(Array(QUESTIONS.length).fill(null))
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [loading, setLoading] = useState(false)
  const symbol = getSymbol()

  useEffect(() => {
    const addr = getCurrentAddress()
    setAddress(addr)
    if (addr) {
      setCompleted(hasCompletedQuiz(addr))
    }
  }, [])

  function selectAnswer(idx, choice) {
    if (completed || submitted) return
    const next = [...answers]
    next[idx] = choice
    setAnswers(next)
  }

  function handleSubmit() {
    if (!address) {
      alert('Please connect your MetaMask wallet first to take the quiz.')
      return
    }
    if (completed) {
      alert('You have already completed this quiz for this address.')
      return
    }

    // Validate all questions are answered
    if (answers.some(a => a === null)) {
      alert('Please answer all questions before submitting.')
      return
    }

    setLoading(true)
    
    try {
      let s = 0
      answers.forEach((a, i) => {
        if (a === QUESTIONS[i].answer) s += 1
      })
      setScore(s)
      const award = s * AWARD_PER_CORRECT
      markQuizCompleted(address, award)
      setCompleted(true)
      setSubmitted(true)
      window.dispatchEvent(new StorageEvent('storage'))
    } catch (error) {
      alert('Failed to submit quiz. Please try again.')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  if (!address) {
    return (
      <div className="card p-8 border-dashed border-accent-primary/50">
        <div className="text-center space-y-4">
          <div className="text-5xl">🔗</div>
          <h2 className="text-2xl font-bold">Wallet Required</h2>
          <p className="text-slate-400">Please connect your MetaMask wallet to take this quiz and earn rewards.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Quiz Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold">DeFi Fundamentals Quiz</h2>
        <p className="text-subtitle">Answer all questions correctly to earn up to <span className="font-semibold text-accent-primary">{QUESTIONS.length * AWARD_PER_CORRECT} {symbol}</span></p>
        <div className="flex items-center gap-2 text-sm pt-2">
          <span className="status-dot status-dot-online"></span>
          <span className="text-accent-success">Connected: <span className="font-mono">{address.slice(0, 10)}...{address.slice(-8)}</span></span>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {QUESTIONS.map((item, idx) => (
          <div key={idx} className="card p-6">
            {/* Question Number & Title */}
            <div className="flex gap-4 mb-5">
              <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold text-sm">
                {idx + 1}
              </div>
              <h3 className="text-lg font-semibold pt-1">{item.q}</h3>
            </div>

            <div className="space-y-3 ml-12">
              {item.options.map((opt, i) => {
                const isSelected = answers[idx] === i
                const isCorrect = submitted && i === item.answer
                const isWrong = submitted && isSelected && i !== item.answer

                return (
                  <label
                    key={i}
                    className={`
                      flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all
                      ${completed || submitted ? 'opacity-60 cursor-not-allowed' : 'hover:bg-dark-hover'}
                      ${isCorrect ? 'bg-accent-success/20 border border-accent-success' : ''}
                      ${isWrong ? 'bg-accent-danger/20 border border-accent-danger' : ''}
                      ${isSelected && !submitted ? 'bg-accent-primary/20 border border-accent-primary' : 'border border-dark-border'}
                    `}
                  >
                    {/* Radio Button */}
                    <div
                      className={`
                        w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
                        transition-all
                        ${isCorrect ? 'border-accent-success bg-accent-success/20' : ''}
                        ${isWrong ? 'border-accent-danger bg-accent-danger/20' : ''}
                        ${isSelected && !submitted ? 'border-accent-primary bg-accent-primary/20' : 'border-dark-border'}
                      `}
                    >
                      {isSelected && (
                        <div className={`w-2.5 h-2.5 rounded-full ${
                          isCorrect ? 'bg-accent-success' : isWrong ? 'bg-accent-danger' : 'bg-accent-primary'
                        }`}></div>
                      )}
                    </div>

                    {/* Option Text */}
                    <span className={`flex-1 ${
                      completed || submitted ? 'text-slate-400' : 'text-slate-300'
                    }`}>
                      {opt}
                    </span>

                    {/* Result Icon */}
                    {submitted && isCorrect && <span className="text-accent-success font-bold">✓</span>}
                    {submitted && isWrong && <span className="text-accent-danger font-bold">✕</span>}
                  </label>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Submit Button */}
      {!submitted && !completed && (
        <button
          onClick={handleSubmit}
          disabled={loading || answers.some(a => a === null)}
          className="btn btn-primary btn-lg w-full"
        >
          {loading ? '⏳ Submitting...' : '📝 Submit Quiz'}
        </button>
      )}

      {/* Results Section */}
      {submitted && (
        <div className={`card p-6 border-2 ${
          score === QUESTIONS.length
            ? 'border-accent-success bg-accent-success/10'
            : score >= QUESTIONS.length - 1
            ? 'border-accent-warning bg-accent-warning/10'
            : 'border-accent-primary bg-accent-primary/10'
        }`}>
          <div className="space-y-4">
            {/* Score */}
            <div className="flex items-end gap-4">
              <div>
                <p className="text-sm text-slate-400 mb-2">YOUR SCORE</p>
                <div className="text-4xl font-bold text-accent-primary">
                  {score} / {QUESTIONS.length}
                </div>
              </div>
              <div className="flex-1 text-right">
                <div className="text-3xl font-bold text-accent-success">
                  +{score * AWARD_PER_CORRECT}
                </div>
                <p className="text-sm text-slate-400">{symbol} Earned</p>
              </div>
            </div>

            {/* Message */}
            <div className="p-3 bg-dark-card rounded-lg border border-dark-border">
              <p className="font-semibold">
                {score === QUESTIONS.length
                  ? '🎉 Perfect Score! You earned maximum rewards!'
                  : score >= QUESTIONS.length - 1
                  ? '🌟 Great Job! Almost perfect!'
                  : score > 0
                  ? '👍 Good effort! Keep learning!'
                  : '💪 Keep trying! You can do better!'}
              </p>
              {completed && (
                <p className="text-sm text-accent-success mt-2">✓ Tokens have been added to your balance</p>
              )}
            </div>
          </div>
        </div>
      )}

      {completed && !submitted && (
        <div className="card p-6 bg-accent-warning/10 border border-accent-warning">
          <p className="text-center">
            <span className="text-2xl">✓</span>
            <p className="font-semibold mt-2">Quiz Already Completed</p>
            <p className="text-sm text-slate-400 mt-1">You can only complete this quiz once per wallet address.</p>
          </p>
        </div>
      )}
    </div>
  )
}


