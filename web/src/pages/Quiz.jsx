import { useState, useEffect } from 'react'
import { getCurrentAddress, hasCompletedQuiz, markQuizCompleted, getSymbol, getProvider } from '../state/wallet.js'
import ky from 'ky'

const QUESTIONS = [
  {
    id: 1,
    question: 'What does DeFi stand for?',
    options: [
      'Decentralized Finance',
      'Defined Finance',
      'Default Finance',
      'Digital Financial'
    ],
    correctAnswer: 0
  },
  {
    id: 2,
    question: 'Which of the following is NOT a key component of DeFi?',
    options: [
      'Smart Contracts',
      'Centralized Banks',
      'Decentralized Exchanges',
      'Liquidity Pools'
    ],
    correctAnswer: 1
  },
  {
    id: 3,
    question: 'What is an Automated Market Maker (AMM)?',
    options: [
      'A person who manages markets',
      'A smart contract that facilitates token swaps',
      'A centralized exchange',
      'A type of traditional bank'
    ],
    correctAnswer: 1
  },
  {
    id: 4,
    question: 'What is the primary risk of providing liquidity in DeFi?',
    options: [
      'Guaranteed profits',
      'Impermanent loss',
      'No risk at all',
      'Only gains'
    ],
    correctAnswer: 1
  },
  {
    id: 5,
    question: 'What does a blockchain ensure?',
    options: [
      'Fast transactions only',
      'Low fees only',
      'Immutability and transparency',
      'Government control'
    ],
    correctAnswer: 2
  }
]

const REWARD_PER_CORRECT = 20

export default function Quiz() {
  const [walletAddress, setWalletAddress] = useState(null)
  const [isQuizStarted, setIsQuizStarted] = useState(false)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [score, setScore] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [hasAlreadyCompleted, setHasAlreadyCompleted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const symbol = getSymbol()
  const totalQuestions = QUESTIONS.length
  const totalReward = totalQuestions * REWARD_PER_CORRECT

  // Load wallet on mount
  useEffect(() => {
    loadWalletState()
   
  }, [])

  const loadWalletState = () => {
    try {
      const addr = getCurrentAddress()
      if (addr) {
        setWalletAddress(addr)
        const completed = hasCompletedQuiz(addr)
        setHasAlreadyCompleted(completed)
      }
    } catch (err) {
      console.error('Failed to load wallet:', err)
      setErrorMsg('Failed to load wallet information')
    }
  }

  const handleAnswerSelect = (questionIndex, optionIndex) => {
    if (isSubmitted || hasAlreadyCompleted) return

    setSelectedAnswers(prev => ({
      ...prev,
      [questionIndex]: optionIndex
    }))
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const submitClaimReward = async () => {

    const provider = getProvider()
    const signer = await provider.getSigner()

    const message = `User ${signer.address} claiming rewards`

    const signature = await signer.signMessage(message);

    const response = await ky.post('http://localhost:3000/api/claim-reward', {
      json: {
        signature,
        userAddress: signer.address
      }
    })

    const data = await response.json();

    console.log(`tx hash ${data.hash}`);

  }

  const handleSubmitQuiz = async () => {
    setErrorMsg('')

    // Check if all questions are answered
    const unanswered = QUESTIONS.filter((_, idx) => selectedAnswers[idx] === undefined)
    if (unanswered.length > 0) {
      setErrorMsg(`Please answer all ${totalQuestions} questions before submitting`)
      return
    }

    setIsLoading(true)
    try {
      // Calculate score
      let correctCount = 0
      QUESTIONS.forEach((question, idx) => {
        if (selectedAnswers[idx] === question.correctAnswer) {
          correctCount++
        }
      })

      setScore(correctCount)
      const reward = correctCount * REWARD_PER_CORRECT

      // Mark quiz as completed
      if (correctCount == 5) {
        //make backend call
         await submitClaimReward()

         markQuizCompleted(walletAddress, reward)
         setHasAlreadyCompleted(true)
      }
      setIsSubmitted(true)


      // Dispatch event for balance update
      window.dispatchEvent(new StorageEvent('storage'))
    } catch (err) {
      console.error('Error submitting quiz:', err)
      setErrorMsg('Failed to submit quiz. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const startQuiz = () => {
    if (!walletAddress) {
      setErrorMsg('Please connect your wallet first')
      return
    }
    setIsQuizStarted(true)
    setSelectedAnswers({})
    setIsSubmitted(false)
    setScore(0)
    setCurrentQuestionIndex(0)
  }

  const resetQuiz = () => {
    setIsQuizStarted(false)
    setCurrentQuestionIndex(0)
    setSelectedAnswers({})
    setIsSubmitted(false)
    setScore(0)
    setErrorMsg('')
  }

  // Not connected state
  if (!walletAddress) {
    return (
      <div className="space-y-6">
        <div className="animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">DeFi Learning Quiz</h1>
          <p className="text-subtitle">Master DeFi concepts and earn rewards</p>
        </div>

        <div className="card p-12 border-dashed border-2 border-accent-primary/50">
          <div className="text-center space-y-6">
            <div className="text-6xl">🔗</div>
            <div>
              <h2 className="text-3xl font-bold mb-2">Wallet Connection Required</h2>
              <p className="text-slate-400 text-lg">
                Connect your MetaMask wallet to start the quiz and earn {symbol} tokens
              </p>
            </div>
            <div className="bg-accent-primary/10 border border-accent-primary/30 rounded-lg p-4">
              <p className="text-sm text-slate-300">
                🎯 Complete the quiz to earn up to <span className="font-bold text-accent-primary">{totalReward} {symbol}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Already completed state
  if (hasAlreadyCompleted && !isQuizStarted) {
    return (
      <div className="space-y-6">
        <div className="animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">DeFi Learning Quiz</h1>
          <p className="text-subtitle">Master DeFi concepts and earn rewards</p>
        </div>

        <div className="card p-12 bg-accent-success/10 border-2 border-accent-success">
          <div className="text-center space-y-6">
            <div className="text-6xl">✅</div>
            <div>
              <h2 className="text-3xl font-bold mb-2">Quiz Already Completed</h2>
              <p className="text-slate-400 text-lg">
                You have already completed this quiz for your wallet address.
              </p>
              <p className="text-sm text-slate-500 mt-2">
                Each wallet address can only complete the quiz once. Tokens have been added to your balance.
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Quiz start state
  if (!isQuizStarted) {
    return (
      <div className="space-y-6">
        <div className="animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">DeFi Learning Quiz</h1>
          <p className="text-subtitle">Master DeFi concepts and earn rewards</p>
        </div>

        {errorMsg && (
          <div className="alert alert-error">
            <span>✕</span>
            <div>
              <p className="font-semibold">Error</p>
              <p className="text-sm">{errorMsg}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Info Card */}
          <div className="card p-8">
            <h3 className="text-2xl font-bold mb-4">📚 Quiz Overview</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">❓</span>
                <div>
                  <p className="font-semibold">Questions</p>
                  <p className="text-slate-400">{totalQuestions} questions covering DeFi fundamentals</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">⏱️</span>
                <div>
                  <p className="font-semibold">Duration</p>
                  <p className="text-slate-400">Approximately 5-10 minutes</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-2xl">🏆</span>
                <div>
                  <p className="font-semibold">Rewards</p>
                  <p className="text-slate-400">Up to {totalReward} {symbol} tokens</p>
                </div>
              </div>
            </div>
          </div>

          {/* Start Card */}
          <div className="card p-8 space-y-6">
            <div>
              <h3 className="text-2xl font-bold mb-2">Ready to Learn?</h3>
              <p className="text-slate-400">Test your DeFi knowledge and earn rewards. Each correct answer earns {REWARD_PER_CORRECT} {symbol}.</p>
            </div>

            <div className="bg-gradient-brand/10 border border-gradient-brand/30 rounded-lg p-4">
              <p className="text-sm font-semibold text-accent-primary">✓ Connected Wallet</p>
              <p className="text-xs text-slate-400 mt-1 font-mono break-all">{walletAddress}</p>
            </div>

            <button
              onClick={startQuiz}
              className="btn btn-primary btn-lg w-full"
            >
              🚀 Start Quiz
            </button>

            <div className="text-xs text-slate-500 text-center">
              ℹ️ You can only complete this quiz once per wallet address
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Quiz in progress state
  if (isQuizStarted && !isSubmitted) {
    const currentQuestion = QUESTIONS[currentQuestionIndex]
    const selectedAnswer = selectedAnswers[currentQuestionIndex]
    const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">DeFi Learning Quiz</h1>
          <p className="text-subtitle">Question {currentQuestionIndex + 1} of {totalQuestions}</p>
        </div>

        {errorMsg && (
          <div className="alert alert-error">
            <span>✕</span>
            <div>
              <p className="font-semibold">Error</p>
              <p className="text-sm">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Progress Bar */}
        <div className="card p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold">Progress</span>
            <span className="text-sm text-slate-400">{currentQuestionIndex + 1}/{totalQuestions}</span>
          </div>
          <div className="w-full h-2 bg-dark-border rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-brand transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="card p-8 space-y-6">
          {/* Question Number */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-brand flex items-center justify-center text-white font-bold">
              {currentQuestionIndex + 1}
            </div>
            <h2 className="text-2xl font-bold">{currentQuestion.question}</h2>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, optionIndex) => {
              const isSelected = selectedAnswer === optionIndex

              return (
                <button
                  key={optionIndex}
                  onClick={() => handleAnswerSelect(currentQuestionIndex, optionIndex)}
                  className={`
                    w-full p-4 text-left rounded-lg border-2 transition-all
                    ${isSelected
                      ? 'border-accent-primary bg-accent-primary/90'
                      : 'border-dark-border bg-dark-card hover:border-accent-primary/50'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className={`
                      w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
                      ${isSelected
                        ? 'border-accent-primary bg-green-500'
                        : 'border-slate-500'
                      }
                    `}>
                      {isSelected && <div className="w-3 h-3 rounded-full bg-accent-primary"></div>}
                    </div>
                    <span className="flex-1">{option}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Navigation Buttons */}
        <div className="flex gap-4">
          <button
            onClick={handlePreviousQuestion}
            disabled={currentQuestionIndex === 0}
            className="btn btn-ghost flex-1"
          >
            ← Previous
          </button>

          {currentQuestionIndex < totalQuestions - 1 ? (
            <button
              onClick={handleNextQuestion}
              className="btn btn-primary flex-1"
            >
              Next →
            </button>
          ) : (
            <button
              onClick={handleSubmitQuiz}
              disabled={isLoading || Object.keys(selectedAnswers).length !== totalQuestions}
              className="btn btn-success flex-1"
            >
              {isLoading ? '⏳ Submitting...' : '✓ Submit Quiz'}
            </button>
          )}
        </div>

        {/* Answer Status */}
        <div className="text-center text-sm text-slate-400">
          Answered: {Object.keys(selectedAnswers).length} / {totalQuestions}
        </div>
      </div>
    )
  }

  // Results state
  if (isSubmitted) {
    const percentage = (score / totalQuestions) * 100
    const reward = score * REWARD_PER_CORRECT
    const isPerfect = score === totalQuestions
    const isGreat = score >= totalQuestions - 1
    const isGood = score >= totalQuestions - 2

    let message = '💪 Keep learning! You can do better next time.'
    let borderColor = 'border-accent-primary'
    let bgColor = 'bg-accent-primary/10'

    if (isPerfect) {
      message = '🎉 Perfect Score! You are a DeFi expert!'
      borderColor = 'border-accent-success'
      bgColor = 'bg-accent-success/10'
    } else if (isGreat) {
      message = '🌟 Excellent work! You have strong DeFi knowledge!'
      borderColor = 'border-accent-warning'
      bgColor = 'bg-accent-warning/10'
    } else if (isGood) {
      message = '👍 Great job! Keep improving your skills!'
      borderColor = 'border-accent-primary'
      bgColor = 'bg-accent-primary/10'
    }

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="animate-fade-in">
          <h1 className="text-4xl md:text-5xl font-bold mb-2">Quiz Complete!</h1>
          <p className="text-subtitle">Here are your results</p>
        </div>

        {/* Results Card */}
        <div className={`card p-8 border-2 ${borderColor} ${bgColor} space-y-6`}>
          {/* Score */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">SCORE</p>
              <p className="text-4xl font-bold text-accent-primary">{score}/{totalQuestions}</p>
            </div>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">PERCENTAGE</p>
              <p className="text-4xl font-bold text-accent-primary">{percentage.toFixed(0)}%</p>
            </div>
            <div className="text-center">
              <p className="text-slate-400 text-sm mb-2">REWARDS EARNED</p>
              <p className="text-4xl font-bold text-accent-success">+{reward == 100 ? 100 : 0}</p>
              <p className="text-sm text-slate-400">{symbol}</p>
            </div>
          </div>

          {/* Message */}
          <div className="p-6 bg-dark-card rounded-lg border border-dark-border">
            <p className="text-lg font-semibold text-center mb-2">{message}</p>
          </div>
        </div>

        {/* Back Button */}
        <button
          onClick={resetQuiz}
          className="btn btn-ghost btn-lg w-full"
        >
          ← Back to Quiz Overview
        </button>
      </div>
    )
  }
}


