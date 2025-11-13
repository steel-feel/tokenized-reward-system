import { ethers } from 'ethers'
import { SEPOLIA_PARAMS } from '../hooks/useEthereum.js'
 
const STORAGE_KEY = 'phillip_rewards_state_v1'
const DEFAULT_SYMBOL = 'PRT'
const ERC20_DECIMALS = 18
const ERC20_NAME = 'Philip Reward Token'
const TOKEN_CONTRACT_ADDRESS = '0xcad81fF9D82038903962223E0Fff1c8d14ac3759'


// Sepolia Testnet Configuration

// Minimal ERC20 ABI for balance checking
const ERC20_ABI = [
  {
    constant: true,
    inputs: [{ name: '_owner', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: 'balance', type: 'uint256' }],
    type: 'function'
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "to",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "value",
        "type": "uint256"
      }
    ],
    "name": "transfer",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    constant: true,
    inputs: [],
    name: 'decimals',
    outputs: [{ name: '', type: 'uint8' }],
    type: 'function'
  },
  {
    constant: true,
    inputs: [],
    name: 'symbol',
    outputs: [{ name: '', type: 'string' }],
    type: 'function'
  },
  {
    constant: true,
    inputs: [],
    name: 'name',
    outputs: [{ name: '', type: 'string' }],
    type: 'function'
  }
]

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { 
        currentAddress: '', 
        balances: {}, 
        quizCompletions: {},
        tokenInfo: {
          name: ERC20_NAME,
          symbol: DEFAULT_SYMBOL,
          decimals: ERC20_DECIMALS,
          contractAddress: TOKEN_CONTRACT_ADDRESS
        }
      }
    }
    return JSON.parse(raw)
  } catch {
    return { 
      currentAddress: '', 
      balances: {}, 
      quizCompletions: {},
      tokenInfo: {
        name: ERC20_NAME,
        symbol: DEFAULT_SYMBOL,
        decimals: ERC20_DECIMALS,
        contractAddress: TOKEN_CONTRACT_ADDRESS
      }
    }
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

// Get ethers provider for Sepolia
export function getProvider() {
  try {
    if (window.ethereum) {
      return new ethers.BrowserProvider(window.ethereum)
    }
    // Fallback to RPC provider
    return new ethers.JsonRpcProvider(SEPOLIA_PARAMS.rpcUrls[0])
  } catch (error) {
    console.error('Failed to initialize provider:', error)
    return null
  }
}

// Get ERC20 contract instance
function getTokenContract(provider) {
  if (!provider) {
    provider = getProvider()
    
  }
  if (!provider) {
    throw new Error('Provider not available')
  }
  return new ethers.Contract(TOKEN_CONTRACT_ADDRESS, ERC20_ABI, provider)
}

// Check ERC20 token balance on-chain
export async function getERC20Balance(address) {
  try {
    if (!address || !ethers.isAddress(address)) {
      throw new Error('Invalid Ethereum address')
    }

    const provider = getProvider()
    if (!provider) {
      throw new Error('Provider not available')
    }

    const contract = getTokenContract(provider)
    const balance = await contract.balanceOf(address)
    
    // Convert from wei to token (considering ERC20_DECIMALS)
    const formattedBalance = ethers.formatUnits(balance, ERC20_DECIMALS)
    
    return {
      raw: balance.toString(),
      formatted: formattedBalance,
      display: parseFloat(formattedBalance).toFixed(2)
    }
  } catch (error) {
    console.error('Failed to fetch ERC20 balance:', error)
    throw new Error(`Failed to fetch balance: ${error.message}`)
  }
}

// Get token info from smart contract
export async function getERC20TokenInfo() {
  try {
    const provider = getProvider()
    if (!provider) {
      throw new Error('Provider not available')
    }

    const contract = getTokenContract(provider)
    
    const [name, symbol, decimals] = await Promise.all([
      contract.name(),
      contract.symbol(),
      contract.decimals()
    ])

    return {
      name,
      symbol,
      decimals: Number(decimals),
      contractAddress: TOKEN_CONTRACT_ADDRESS,
      chainId: SEPOLIA_PARAMS.chainId,
      network: SEPOLIA_PARAMS.chainName
    }
  } catch (error) {
    console.error('Failed to fetch token info:', error)
    throw new Error(`Failed to fetch token info: ${error.message}`)
  }
}

// Verify token contract exists
export async function verifyTokenContract() {
  try {
    if (!ethers.isAddress(TOKEN_CONTRACT_ADDRESS)) {
      throw new Error('Invalid token contract address')
    }

    const provider = getProvider()
    if (!provider) {
      throw new Error('Provider not available')
    }

    // Check if contract code exists at address
    const code = await provider.getCode(TOKEN_CONTRACT_ADDRESS)
    if (code === '0x') {
      throw new Error('No contract found at this address on Sepolia')
    }

    return true
  } catch (error) {
    console.error('Token contract verification failed:', error)
    throw new Error(`Contract verification failed: ${error.message}`)
  }
}

// Watch token balance changes (for listening to transfers)
export function watchTokenBalance(address, callback) {
  try {
    const provider = getProvider()
    if (!provider) {
      throw new Error('Provider not available')
    }

    const contract = getTokenContract(provider)
    
    // Listen for Transfer events involving this address
    const filter = {
      address: TOKEN_CONTRACT_ADDRESS,
      topics: [
        ethers.id('Transfer(address,address,uint256)'),
        [ethers.zeroPadValue(address, 32)], // from
        [ethers.zeroPadValue(address, 32)]  // to
      ]
    }

    provider.on(filter, async (log) => {
      try {
        const balance = await getERC20Balance(address)
        callback(null, balance)
      } catch (error) {
        callback(error, null)
      }
    })

    return () => provider.off(filter)
  } catch (error) {
    console.error('Failed to setup token balance watcher:', error)
    throw error
  }
}

export function getSymbol() {
  return DEFAULT_SYMBOL
}

export function getTokenInfo() {
  const state = loadState()
  return state.tokenInfo || {
    name: ERC20_NAME,
    symbol: DEFAULT_SYMBOL,
    decimals: ERC20_DECIMALS,
    contractAddress: TOKEN_CONTRACT_ADDRESS
  }
}

export function getTokenDecimals() {
  return ERC20_DECIMALS
}

export function getTokenName() {
  return ERC20_NAME
}

export function getContractAddress() {
  return TOKEN_CONTRACT_ADDRESS
}

export function getSepoliaChainId() {
  return SEPOLIA_PARAMS.chainId
}

export function getSepoliaNetworkName() {
  return SEPOLIA_PARAMS.chainName
}

export function getSepoliaExplorerUrl(address) {
  return `https://sepolia.etherscan.io/address/${address}`
}

// Convert between wei and token (ERC20 decimals)
export function weiToToken(weiAmount) {
  const amount = BigInt(weiAmount || 0)
  const divisor = BigInt(10 ** ERC20_DECIMALS)
  return (amount / divisor).toString()
}

export function tokenToWei(tokenAmount) {
  const amount = BigInt(Math.floor(parseFloat(tokenAmount) || 0))
  const multiplier = BigInt(10 ** ERC20_DECIMALS)
  return (amount * multiplier).toString()
}

export function formatTokenAmount(balance) {
  const num = Number(balance) || 0
  return num.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })
}

export function getState() {
  return loadState()
}

export async function switchToSepolia() {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed. Please install MetaMask extension.')
    }

    // Try to switch to Sepolia
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_PARAMS.chainId }],
      })
    } catch (switchError) {
      // Network not added, add it
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: SEPOLIA_PARAMS.chainId,
              chainName: SEPOLIA_PARAMS.chainName,
              rpcUrls: [SEPOLIA_PARAMS.rpcUrls[0]],
              blockExplorerUrls: ['https://sepolia.etherscan.io'],
              nativeCurrency: {
                name: 'Sepolia ETH',
                symbol: 'ETH',
                decimals: 18,
              },
            },
          ],
        })
      } else {
        throw switchError
      }
    }
  } catch (error) {
    throw new Error(error.message || 'Failed to switch to Sepolia network')
  }
}

export async function getChainId() {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed.')
    }
    const chainId = await window.ethereum.request({ method: 'eth_chainId' })
    return chainId
  } catch (error) {
    throw new Error('Failed to get chain ID: ' + error.message)
  }
}

export async function isOnSepolia() {
  try {
    const chainId = await getChainId()
    return chainId === SEPOLIA_PARAMS.chainId
  } catch {
    return false
  }
}

export async function connectMetaMask() {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed. Please install MetaMask extension.')
    }

    // Request accounts
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
    if (!accounts || accounts.length === 0) {
      throw new Error('No accounts found. Please unlock MetaMask.')
    }

    // Switch to Sepolia
    await switchToSepolia()

    // Verify we're on Sepolia
    const onSepolia = await isOnSepolia()
    if (!onSepolia) {
      throw new Error('Failed to connect to Sepolia network. Please try again.')
    }

    const address = accounts[0]
    const state = loadState()
    state.currentAddress = address
    if (address && state.balances[address] == null) {
      state.balances[address] = 0
    }
    saveState(state)
    
    // Listen for account changes
    if (window.ethereum) {
      window.ethereum.on('accountsChanged', (newAccounts) => {
        if (newAccounts.length > 0) {
          const newState = loadState()
          newState.currentAddress = newAccounts[0]
          saveState(newState)
          window.dispatchEvent(new StorageEvent('storage'))
        }
      })

      // Listen for network changes
      window.ethereum.on('chainChanged', () => {
        window.dispatchEvent(new StorageEvent('storage'))
      })
    }

    return state
  } catch (error) {
    throw new Error(error.message || 'Failed to connect MetaMask')
  }
}

export async function disconnectMetaMask() {
  const state = loadState()
  state.currentAddress = ''
  saveState(state)
  return state
}

export function setCurrentAddress(address) {
  const addr = (address || '').trim()
  const state = loadState()
  state.currentAddress = addr
  if (addr && state.balances[addr] == null) {
    state.balances[addr] = 0
  }
  saveState(state)
  return state
}

export function getCurrentAddress() {
  return loadState().currentAddress
}

export function getBalance(address) {
  const state = loadState()
  return state.balances[address] || 0
}

// Get on-chain ERC20 balance and sync with local state
export async function getOnChainBalance(address) {
  try {
    if (!address || !ethers.isAddress(address)) {
      throw new Error('Invalid address')
    }

    const balanceData = await getERC20Balance(address)
    
    // Sync with local state
    const state = loadState()
    state.balances[address] = parseFloat(balanceData.formatted)
    saveState(state)
    
    return balanceData
  } catch (error) {
    console.error('Failed to get on-chain balance:', error)
    throw error
  }
}

// Sync all balances from on-chain
export async function syncAllBalances(addresses) {
  try {
    const results = {}
    for (const address of addresses) {
      try {
        const balanceData = await getERC20Balance(address)
        results[address] = {
          success: true,
          balance: parseFloat(balanceData.formatted),
          display: balanceData.display
        }
      } catch (error) {
        results[address] = {
          success: false,
          error: error.message
        }
      }
    }
    
    // Update state with successful syncs
    const state = loadState()
    Object.entries(results).forEach(([address, result]) => {
      if (result.success) {
        state.balances[address] = result.balance
      }
    })
    saveState(state)
    
    return results
  } catch (error) {
    console.error('Failed to sync balances:', error)
    throw error
  }
}

export function credit(address, amount) {
  if (!address) return
  const amt = Number(amount) || 0
  const state = loadState()
  state.balances[address] = (state.balances[address] || 0) + amt
  saveState(state)
  return state.balances[address]
}

export function debit(address, amount) {
  if (!address) return
  const amt = Number(amount) || 0
  const state = loadState()
  const current = state.balances[address] || 0
  if (amt > current) {
    throw new Error('Insufficient balance')
  }
  state.balances[address] = current - amt
  saveState(state)
  return state.balances[address]
}

export function transfer(from, to, amount) {
  const amt = Number(amount) || 0
  if (!from || !to) throw new Error('Both from and to addresses are required')
  if (amt <= 0) throw new Error('Amount must be greater than 0')
  const state = loadState()
  const fromBal = state.balances[from] || 0
  if (fromBal < amt) throw new Error('Insufficient balance')
  state.balances[from] = fromBal - amt
  state.balances[to] = (state.balances[to] || 0) + amt
  saveState(state)
  return { fromBalance: state.balances[from], toBalance: state.balances[to] }
}

export function hasCompletedQuiz(address) {
  const state = loadState()
  return Boolean(state.quizCompletions[address])
}

export function markQuizCompleted(address, scoreAward) {
  const state = loadState()
  state.quizCompletions[address] = true
  state.balances[address] = (state.balances[address] || 0) + (Number(scoreAward) || 0)
  saveState(state)
}

// ERC20 Approval tracking for transfers
export function setApproval(owner, spender, amount) {
  const state = loadState()
  if (!state.approvals) {
    state.approvals = {}
  }
  const key = `${owner.toLowerCase()}_${spender.toLowerCase()}`
  state.approvals[key] = Number(amount) || 0
  saveState(state)
  return state.approvals[key]
}

export function getAllowance(owner, spender) {
  const state = loadState()
  if (!state.approvals) return 0
  const key = `${owner.toLowerCase()}_${spender.toLowerCase()}`
  return state.approvals[key] || 0
}

export function increaseAllowance(owner, spender, addedValue) {
  const current = getAllowance(owner, spender)
  return setApproval(owner, spender, current + Number(addedValue) || 0)
}

export function decreaseAllowance(owner, spender, subtractedValue) {
  const current = getAllowance(owner, spender)
  const newAllowance = current - (Number(subtractedValue) || 0)
  if (newAllowance < 0) {
    throw new Error('Allowance cannot be negative')
  }
  return setApproval(owner, spender, newAllowance)
}

// ERC20 Transfer on-chain via MetaMask
export async function transferERC20(fromAddress, toAddress, amount) {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed')
    }

    if (!ethers.isAddress(fromAddress) || !ethers.isAddress(toAddress)) {
      throw new Error('Invalid Ethereum address')
    }

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      throw new Error('Invalid amount')
    }

    // Convert to wei
    const amountInWei = ethers.parseUnits(amount.toString(), ERC20_DECIMALS)

    // Get signer from MetaMask
    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()

    // Verify signer matches fromAddress
    const signerAddress = await signer.getAddress()
    if (signerAddress.toLowerCase() !== fromAddress.toLowerCase()) {
      throw new Error('Connected wallet does not match the sender address')
    }

    // Create contract instance with signer
    const contract = new ethers.Contract(TOKEN_CONTRACT_ADDRESS, ERC20_ABI, signer)

    // Execute transfer
    const tx = await contract.transfer(toAddress, amountInWei)
    
    // Wait for transaction to be mined
    const receipt = await tx.wait()

    if (!receipt || !receipt.hash) {
      throw new Error('Transaction failed')
    }

    return {
      success: true,
      txHash: tx.hash,
      blockNumber: receipt.blockNumber,
      from: signerAddress,
      to: toAddress,
      amount: amount,
      symbol: DEFAULT_SYMBOL
    }
  } catch (error) {
    console.error('ERC20 transfer failed:', error)
    
    // Handle specific errors
    if (error.code === 'ACTION_REJECTED') {
      throw new Error('Transaction rejected by user')
    }
    if (error.message?.includes('insufficient')) {
      throw new Error('Insufficient balance for transfer')
    }
    
    throw new Error(`Transfer failed: ${error.message}`)
  }
}

// Request approval for token spending
export async function approveERC20(owner, spender, amount) {
  try {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed')
    }

    const numAmount = parseFloat(amount)
    if (isNaN(numAmount) || numAmount <= 0) {
      throw new Error('Invalid amount')
    }

    const amountInWei = ethers.parseUnits(amount.toString(), ERC20_DECIMALS)

    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()

    const signerAddress = await signer.getAddress()
    if (signerAddress.toLowerCase() !== owner.toLowerCase()) {
      throw new Error('Connected wallet does not match the owner address')
    }

    const contract = new ethers.Contract(TOKEN_CONTRACT_ADDRESS, ERC20_ABI, signer)

    const tx = await contract.approve(spender, amountInWei)
    const receipt = await tx.wait()

    if (!receipt || !receipt.hash) {
      throw new Error('Approval failed')
    }

    return {
      success: true,
      txHash: receipt.hash,
      owner: signerAddress,
      spender,
      amount
    }
  } catch (error) {
    console.error('ERC20 approval failed:', error)
    
    if (error.code === 'ACTION_REJECTED') {
      throw new Error('Approval rejected by user')
    }
    
    throw new Error(`Approval failed: ${error.message}`)
  }
}


