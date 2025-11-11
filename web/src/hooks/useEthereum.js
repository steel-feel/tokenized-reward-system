import { useCallback, useEffect, useMemo, useState } from 'react'
import { setCurrentAddress } from '../state/wallet.js'

const SEPOLIA_CHAIN_ID = '0x7A69' // 11155111 in decimal
const SEPOLIA_RPC_URL =  "http://localhost:8545" //'https://0xrpc.io/sep'
const SEPOLIA_NETWORK_NAME = 'Ethereum Sepolia'

export const SEPOLIA_PARAMS = {
  chainId: '0x7a69', //'0xaa36a7', // 11155111
  chainName: 'Sepolia',
  nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: ['http://localhost:8545'],
  blockExplorerUrls: ['https://sepolia.etherscan.io'],
}

export function useEthereum() {
  const ethereum = typeof window !== 'undefined' ? window.ethereum : undefined
  const isAvailable = Boolean(ethereum && ethereum.request)

  const [account, setAccount] = useState('')
  const [chainId, setChainId] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState('')

  const isSepolia = useMemo(() => chainId?.toLowerCase() === SEPOLIA_PARAMS.chainId, [chainId])

  const refresh = useCallback(async () => {
    if (!isAvailable) return
    try {
      const [cid, accs] = await Promise.all([
        ethereum.request({ method: 'eth_chainId' }),
        ethereum.request({ method: 'eth_accounts' }),
      ])
      setChainId(cid)
      const first = accs?.[0] || ''
      setAccount(first)
      if (first) {
        setCurrentAddress(first)
        window.dispatchEvent(new StorageEvent('storage'))
      }
    } catch (e) {
      // ignore
    }
  }, [ethereum, isAvailable])

  const addOrSwitchToSepolia = useCallback(async () => {
    if (!isAvailable) throw new Error('Wallet not available')
    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_PARAMS.chainId }],
      })
    } catch (switchError) {
      if (switchError?.code === 4902) {
        await ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [SEPOLIA_PARAMS],
        })
      } else {
        throw switchError
      }
    }
    await refresh()
  }, [ethereum, isAvailable, refresh])

  const connect = useCallback(async () => {
    if (!isAvailable) throw new Error('Wallet not available')
    setConnecting(true)
    setError('')
    try {
      await addOrSwitchToSepolia()
      const accs = await ethereum.request({ method: 'eth_requestAccounts' })
      const first = accs?.[0] || ''
      setAccount(first)
      if (first) {
        setCurrentAddress(first)
        window.dispatchEvent(new StorageEvent('storage'))
      }
      const cid = await ethereum.request({ method: 'eth_chainId' })
      setChainId(cid)
    } catch (e) {
      setError(e?.message || 'Failed to connect')
    } finally {
      setConnecting(false)
    }
  }, [ethereum, isAvailable, addOrSwitchToSepolia])

  useEffect(() => {
    if (!isAvailable) return
    refresh()
    const onAccountsChanged = (accs) => {
      const first = accs?.[0] || ''
      setAccount(first)
      if (first) {
        setCurrentAddress(first)
      }
      window.dispatchEvent(new StorageEvent('storage'))
    }
    const onChainChanged = (cid) => {
      setChainId(cid)
      window.location.reload()
    }
    ethereum.on?.('accountsChanged', onAccountsChanged)
    ethereum.on?.('chainChanged', onChainChanged)
    return () => {
      ethereum.removeListener?.('accountsChanged', onAccountsChanged)
      ethereum.removeListener?.('chainChanged', onChainChanged)
    }
  }, [isAvailable, ethereum, refresh])

  return {
    isAvailable,
    account,
    chainId,
    isSepolia,
    connecting,
    error,
    connect,
    addOrSwitchToSepolia,
    refresh,
  }
}


