import { useState, useEffect } from 'react'
import TokenSelector from './TokenSelector'
import SwapInput from './SwapInput'
import SubmitButton from './SubmitButton'
import '../styles/CurrencySwapForm.css'

function CurrencySwapForm() {
  const [tokens, setTokens] = useState([])
  const [prices, setPrices] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [fromToken, setFromToken] = useState(null)
  const [toToken, setToToken] = useState(null)
  const [fromAmount, setFromAmount] = useState('')
  const [toAmount, setToAmount] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [swapSuccess, setSwapSuccess] = useState(false)
  
  // Fetch token prices and metadata
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const response = await fetch('https://interview.switcheo.com/prices.json')
        if (!response.ok) throw new Error('Failed to fetch')
        const data = await response.json()
        return data
      } catch (err) {
        console.error('Failed to fetch prices from API:', err)
        // Fallback with mock data
        console.log('Using mock data for development')
        return {
          'SWTH-USDC': { symbol: 'SWTH', price: '0.25' },
          'BTC-USDC': { symbol: 'BTC', price: '42000' },
          'ETH-USDC': { symbol: 'ETH', price: '2500' },
          'USDC-USDC': { symbol: 'USDC', price: '1' },
          'USDT-USDC': { symbol: 'USDT', price: '1.01' },
          'SOL-USDC': { symbol: 'SOL', price: '200' },
          'DOGE-USDC': { symbol: 'DOGE', price: '0.42' },
          'XRP-USDC': { symbol: 'XRP', price: '3.20' },
          'ADA-USDC': { symbol: 'ADA', price: '1.05' },
          'POLKA-USDC': { symbol: 'POLKA', price: '8.50' },
        }
      }
    }

    const initializeTokens = async () => {
      try {
        const pricesData = await fetchPrices()
        setPrices(pricesData)
        
        // Extract unique tokens
        const uniqueTokens = {}
        Object.entries(pricesData).forEach(([key, value]) => {
          if (value.symbol && !uniqueTokens[value.symbol]) {
            uniqueTokens[value.symbol] = {
              symbol: value.symbol,
              price: parseFloat(value.price),
            }
          }
        })
        
        const tokenList = Object.values(uniqueTokens)
          .filter(token => token.price > 0)
          .sort((a, b) => a.symbol.localeCompare(b.symbol))
        
        console.log('Loaded tokens:', tokenList.length, tokenList.slice(0, 5))
        setTokens(tokenList)
        
        // Set default tokens
        if (tokenList.length >= 2) {
          console.log('Setting default tokens:', tokenList[0].symbol, tokenList[1].symbol)
          setFromToken(tokenList[0])
          setToToken(tokenList[1])
        } else if (tokenList.length === 1) {
          setFromToken(tokenList[0])
          setToToken(tokenList[0])
        }
        
        setLoading(false)
      } catch (err) {
        console.error('Error initializing tokens:', err)
        setError('Failed to load tokens. Please refresh the page.')
        setLoading(false)
      }
    }

    initializeTokens()
  }, [])

  // Handle amount input change
  const handleFromAmountChange = (value) => {
    setFromAmount(value)
    
    if (value && fromToken && toToken && fromToken.symbol !== toToken.symbol) {
      const rate = toToken.price / fromToken.price
      const calculated = (parseFloat(value) * rate).toFixed(6)
      setToAmount(isNaN(calculated) ? '' : calculated)
    } else if (fromToken.symbol === toToken.symbol) {
      setToAmount(value)
    } else {
      setToAmount('')
    }
  }

  const handleToAmountChange = (value) => {
    setToAmount(value)
    
    if (value && fromToken && toToken && fromToken.symbol !== toToken.symbol) {
      const rate = fromToken.price / toToken.price
      const calculated = (parseFloat(value) * rate).toFixed(6)
      setFromAmount(isNaN(calculated) ? '' : calculated)
    } else if (fromToken.symbol === toToken.symbol) {
      setFromAmount(value)
    } else {
      setFromAmount('')
    }
  }

  // Swap from and to tokens
  const handleSwapTokens = () => {
    console.log('Swapping tokens:', fromToken?.symbol, '<->', toToken?.symbol)
    setFromToken(toToken)
    setToToken(fromToken)
    setFromAmount('')
    setToAmount('')
  }

  // Validate form
  const isFormValid = () => {
    return fromToken && toToken && fromAmount && parseFloat(fromAmount) > 0
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!isFormValid()) {
      return
    }

    setIsSubmitting(true)
    setSwapSuccess(false)

    // Simulate backend call with timeout
    setTimeout(() => {
      setIsSubmitting(false)
      setSwapSuccess(true)
      
      // Reset form after 2 seconds
      setTimeout(() => {
        setFromAmount('')
        setToAmount('')
        setSwapSuccess(false)
      }, 2000)
    }, 1500)
  }

  if (loading) {
    return (
      <div className="swap-container">
        <div className="loading">Loading tokens...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="swap-container">
        <div className="error">{error}</div>
      </div>
    )
  }

  const exchangeRate = fromToken && toToken && fromToken.symbol !== toToken.symbol
    ? (toToken.price / fromToken.price).toFixed(6)
    : null

  return (
    <div className="swap-container">
      <div className="swap-card">
        <div className="swap-header">
          <h1>Swap Assets</h1>
          <p className="subtitle">Exchange cryptocurrencies instantly</p>
        </div>

        {swapSuccess && (
          <div className="success-message">
            ✓ Swap completed successfully!
          </div>
        )}

        <form onSubmit={handleSubmit} className="swap-form">
          {/* From Token Section */}
          <div className="swap-section">
            <div className="section-label">
              <label>You send</label>
            </div>
            <div className="token-input-wrapper">
              <SwapInput
                value={fromAmount}
                onChange={handleFromAmountChange}
                placeholder="0.00"
                // disabled={!fromToken}
              />
              <TokenSelector
                tokens={tokens}
                selectedToken={fromToken}
                onSelect={setFromToken}
              />
            </div>
            {fromToken && (
              <div className="token-price">
                ≈ ${(parseFloat(fromAmount || 0) * fromToken.price).toFixed(2)} USD
              </div>
            )}
          </div>

          {/* Swap Button */}
          <button
            type="button"
            className="swap-button"
            onClick={handleSwapTokens}
            // disabled={!fromToken || !toToken}
            title="Swap tokens"
          >
            ⇅
          </button>

          {/* To Token Section */}
          <div className="swap-section">
            <div className="section-label">
              <label>You receive</label>
            </div>
            <div className="token-input-wrapper">
              <SwapInput
                value={toAmount}
                onChange={handleToAmountChange}
                placeholder="0.00"
                // disabled={!toToken}
              />
              <TokenSelector
                tokens={tokens}
                selectedToken={toToken}
                onSelect={setToToken}
              />
            </div>
            {toToken && (
              <div className="token-price">
                ≈ ${(parseFloat(toAmount || 0) * toToken.price).toFixed(2)} USD
              </div>
            )}
          </div>

          {/* Exchange Rate */}
          {exchangeRate && (
            <div className="exchange-rate">
              1 {fromToken.symbol} = {exchangeRate} {toToken.symbol}
            </div>
          )}

          {/* Submit Button */}
          <SubmitButton
            isLoading={isSubmitting}
            disabled={!isFormValid() || isSubmitting}
          />
        </form>

        {/* Error Messages */}
        {fromAmount && parseFloat(fromAmount) <= 0 && (
          <div className="error-message">Amount must be greater than 0</div>
        )}
      </div>
    </div>
  )
}

export default CurrencySwapForm
