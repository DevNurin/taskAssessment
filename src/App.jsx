import { useState, useEffect } from 'react'
import './style.css'

function App() {
  const [fromToken, setFromToken] = useState('')
  const [toToken, setToToken] = useState('')
  const [fromAmount, setFromAmount] = useState('')
  const [toAmount, setToAmount] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [tokens, setTokens] = useState([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showFromDropdown, setShowFromDropdown] = useState(false)
  const [showToDropdown, setShowToDropdown] = useState(false)
  const [fromSearch, setFromSearch] = useState('')
  const [toSearch, setToSearch] = useState('')

  // Get token image URL
  const getTokenImageUrl = (symbol) => {
    return `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg`
  }

  // Initialize tokens from API
  useEffect(() => {
    const fetchTokens = async () => {
      try {
        const response = await fetch('https://interview.switcheo.com/prices.json')
        const data = await response.json()

        // Get unique currencies with valid prices (price > 0)
        const uniqueCurrencies = {}
        data.forEach(item => {
          // Only include items with valid prices
          if (item.price && item.price > 0) {
            // Keep the latest price for each currency
            if (!uniqueCurrencies[item.currency] || new Date(item.date) > new Date(uniqueCurrencies[item.currency].date)) {
              uniqueCurrencies[item.currency] = item
            }
          }
        })

        const tokenList = Object.values(uniqueCurrencies)
          .sort((a, b) => a.currency.localeCompare(b.currency))

        console.log(`Loaded ${tokenList.length} tokens with valid prices`)
        console.log('Tokens:', tokenList.map(t => `${t.currency}($${t.price})`).join(', '))

        setTokens(tokenList)

        // Set default tokens
        if (tokenList.length >= 2) {
          setFromToken(tokenList[0].currency)
          setToToken(tokenList[1].currency)
        }

        setLoading(false)
      } catch (err) {
        console.error('Failed to fetch tokens:', err)
        setError('Failed to load tokens. Please refresh the page.')
        setLoading(false)
      }
    }

    fetchTokens()
  }, [])

  // Get price for a token
  const getPrice = (tokenSymbol) => {
    const token = tokens.find(t => t.currency === tokenSymbol)
    return token ? token.price : 0
  }

  // Calculate exchange rate and update to amount
  const handleFromAmountChange = (value) => {
    // Only allow numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '')
    // Prevent multiple decimal points
    const sanitized = numericValue.split('.').slice(0, 2).join('.')
    
    setFromAmount(sanitized)
    setError('')
    
    if (sanitized && !isNaN(sanitized)) {
      if (fromToken === toToken) {
        setToAmount(sanitized)
      } else {
        const fromPrice = getPrice(fromToken)
        const toPrice = getPrice(toToken)
        if (fromPrice > 0 && toPrice > 0) {
          const rate = toPrice / fromPrice
          const calculated = (parseFloat(sanitized) * rate).toFixed(6)
          setToAmount(calculated)
        }
      }
    } else {
      setToAmount('')
    }
  }

  const handleToAmountChange = (value) => {
    // Only allow numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '')
    // Prevent multiple decimal points
    const sanitized = numericValue.split('.').slice(0, 2).join('.')
    
    setToAmount(sanitized)
    setError('')
    
    if (sanitized && !isNaN(sanitized)) {
      if (fromToken === toToken) {
        setFromAmount(sanitized)
      } else {
        const fromPrice = getPrice(fromToken)
        const toPrice = getPrice(toToken)
        if (fromPrice > 0 && toPrice > 0) {
          const rate = fromPrice / toPrice
          const calculated = (parseFloat(sanitized) * rate).toFixed(6)
          setFromAmount(calculated)
        }
      }
    } else {
      setFromAmount('')
    }
  }

  const handleSwap = () => {
    const temp = fromToken
    setFromToken(toToken)
    setToToken(temp)
    setFromAmount('')
    setToAmount('')
    setError('')
    setSuccess('')
  }

  const handleConfirmSwap = () => {
    setError('')
    setSuccess('')

    // Validation
    if (!fromAmount || fromAmount.trim() === '') {
      setError('Please enter an amount to send')
      return
    }

    if (parseFloat(fromAmount) <= 0) {
      setError('Amount must be greater than 0')
      return
    }

    if (!toAmount || parseFloat(toAmount) <= 0) {
      setError('Please enter a valid amount to receive')
      return
    }

    // Start loading
    setIsSubmitting(true)

    // Simulate backend processing with 2 second delay
    setTimeout(() => {
      // Success
      setSuccess(`✓ Swapped ${fromAmount} ${fromToken} for ${toAmount} ${toToken}!`)
      setFromAmount('')
      setToAmount('')
      setIsSubmitting(false)

      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess('')
      }, 3000)
    }, 2000)
  }

  const handleSelectFromToken = (currency) => {
    setFromToken(currency)
    setFromAmount('')
    setToAmount('')
    setError('')
    setShowFromDropdown(false)
    setFromSearch('')
  }

  const handleSelectToToken = (currency) => {
    setToToken(currency)
    setFromAmount('')
    setToAmount('')
    setError('')
    setShowToDropdown(false)
    setToSearch('')
  }

  const filteredFromTokens = tokens.filter(t => 
    t.currency.toLowerCase().includes(fromSearch.toLowerCase())
  )

  const filteredToTokens = tokens.filter(t => 
    t.currency.toLowerCase().includes(toSearch.toLowerCase())
  )

  return (
    <div className="app-container">
      <div style={{
        background: '#ffffff',
        borderRadius: '16px',
        padding: '40px',
        maxWidth: '500px',
        margin: '0 auto',
        boxShadow: '0 2px 8px rgba(122, 107, 93, 0.08)'
      }}>
        <div style={{ marginBottom: '32px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '28px', color: '#4a3728', marginBottom: '4px', fontWeight: '600' }}>
            Swap Assets
          </h1>
          <p style={{ fontSize: '13px', color: '#8b7d6b', margin: 0 }}>
            Exchange cryptocurrencies instantly
          </p>
        </div>
        
        {loading && (
          <div style={{
            background: '#f5ede0',
            border: '1px solid #e8ddd0',
            color: '#7a6b5d',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '20px',
            fontWeight: '500',
            textAlign: 'center',
            fontSize: '14px'
          }}>
            ⏳ Loading tokens...
          </div>
        )}

        {error && (
          <div style={{
            background: '#fff5f5',
            border: '1px solid #ead1d1',
            color: '#a0522d',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '20px',
            fontWeight: '500',
            fontSize: '14px'
          }}>
            ⚠ {error}
          </div>
        )}

        {success && (
          <div style={{
            background: '#f0fdf4',
            border: '1px solid #dcf4de',
            color: '#6b8e23',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '20px',
            fontWeight: '500',
            fontSize: '14px'
          }}>
            {success}
          </div>
        )}
        
        {/* FROM TOKEN SECTION */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: '#7a6b5d', fontWeight: '600', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            You Send
          </label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              value={fromAmount}
              onChange={(e) => handleFromAmountChange(e.target.value)}
              placeholder="0.00"
              style={{
                flex: 1,
                padding: '14px',
                borderRadius: '10px',
                border: '1px solid #e8ddd0',
                fontSize: '16px',
                fontWeight: '500',
                background: '#fafaf8',
                color: '#4a3728',
                outline: 'none',
                transition: 'all 0.2s'
              }}
            />
            
            {/* Custom Dropdown for From Token */}
            <div style={{ position: 'relative', minWidth: '140px' }}>
              <button
                onClick={() => {
                  setShowFromDropdown(!showFromDropdown)
                  setShowToDropdown(false)
                }}
                style={{
                  width: '100%',
                  padding: '14px 12px',
                  borderRadius: '10px',
                  border: '1px solid #e8ddd0',
                  background: '#fafaf8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  justifyContent: 'space-between',
                  fontWeight: '600',
                  color: '#4a3728',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                {fromToken && (
                  <img
                    src={getTokenImageUrl(fromToken)}
                    alt={fromToken}
                    style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                    onError={(e) => e.target.style.display = 'none'}
                  />
                )}
                <span style={{ flex: 1, textAlign: 'left' }}>{fromToken || 'Select'}</span>
                <span style={{ fontSize: '10px' }}>▼</span>
              </button>

              {showFromDropdown && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: '#ffffff',
                  border: '1px solid #e8ddd0',
                  borderRadius: '10px',
                  marginTop: '8px',
                  zIndex: 1000,
                  boxShadow: '0 4px 12px rgba(122, 107, 93, 0.1)',
                  maxHeight: '300px',
                  overflowY: 'auto'
                }}>
                  <input
                    type="text"
                    placeholder="Search tokens..."
                    value={fromSearch}
                    onChange={(e) => setFromSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: 'none',
                      borderBottom: '1px solid #e8ddd0',
                      borderRadius: '10px 10px 0 0',
                      boxSizing: 'border-box',
                      fontSize: '14px',
                      color: '#4a3728'
                    }}
                    autoFocus
                  />
                  {filteredFromTokens.map(token => (
                    <button
                      key={token.currency}
                      onClick={() => handleSelectFromToken(token.currency)}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        border: 'none',
                        background: fromToken === token.currency ? '#f5ede0' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        borderLeft: fromToken === token.currency ? '3px solid #a0826d' : '3px solid transparent',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#f5ede0'}
                      onMouseLeave={(e) => e.target.style.background = fromToken === token.currency ? '#f5ede0' : 'transparent'}
                    >
                      <img
                        src={getTokenImageUrl(token.currency)}
                        alt={token.currency}
                        style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#f5ede0' }}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                      <div>
                        <div style={{ fontWeight: '600', color: '#4a3728', fontSize: '14px' }}>{token.currency}</div>
                        <div style={{ fontSize: '12px', color: '#a0826d' }}>${token.price.toFixed(2)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* USD Equivalent for From Amount */}
          {fromAmount && fromToken && (
            <div style={{
              marginTop: '8px',
              fontSize: '12px',
              color: '#a0826d',
              animation: 'fadeIn 0.4s ease-out'
            }} className="fade-in">
              ≈ ${(parseFloat(fromAmount) * getPrice(fromToken)).toFixed(2)} USD
            </div>
          )}
        </div>

        {/* EXCHANGE RATE CARD */}
        {fromToken && toToken && fromAmount && toAmount && (
          <div style={{
            marginBottom: '24px',
            padding: '16px',
            background: 'linear-gradient(135deg, #f5ede0 0%, #ede4d8 100%)',
            borderRadius: '12px',
            border: '1px solid #e8ddd0',
            animation: 'slideUp 0.4s ease-out'
          }} className="slide-up">
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#7a6b5d', marginBottom: '6px', fontWeight: '500' }}>
                Exchange Rate
              </div>
              <div style={{
                fontSize: '16px',
                color: '#4a3728',
                fontWeight: '600',
                letterSpacing: '0.5px'
              }}>
                1 {fromToken} = {(getPrice(toToken) / getPrice(fromToken)).toFixed(6)} {toToken}
              </div>
            </div>
          </div>
        )}

        {/* SWAP BUTTON */}
        <button 
          onClick={handleSwap}
          style={{
            width: '100%',
            padding: '12px',
            marginBottom: '24px',
            background: '#a0826d',
            color: '#ffffff',
            border: 'none',
            borderRadius: '10px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '16px',
            transition: 'all 0.3s',
            boxShadow: '0 2px 4px rgba(160, 130, 109, 0.15)'
          }}
          onMouseEnter={(e) => {
            e.target.style.background = '#8b7564'
            e.target.style.boxShadow = '0 4px 8px rgba(160, 130, 109, 0.25)'
          }}
          onMouseLeave={(e) => {
            e.target.style.background = '#a0826d'
            e.target.style.boxShadow = '0 2px 4px rgba(160, 130, 109, 0.15)'
          }}
        >
          ⇅ SWAP
        </button>

        {/* TO TOKEN SECTION */}
        <div style={{ marginBottom: '28px' }}>
          <label style={{ display: 'block', fontSize: '12px', color: '#7a6b5d', fontWeight: '600', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            You Receive
          </label>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              value={toAmount}
              onChange={(e) => handleToAmountChange(e.target.value)}
              placeholder="0.00"
              style={{
                flex: 1,
                padding: '14px',
                borderRadius: '10px',
                border: '1px solid #e8ddd0',
                fontSize: '16px',
                fontWeight: '500',
                background: '#fafaf8',
                color: '#4a3728',
                outline: 'none',
                transition: 'all 0.2s'
              }}
            />
            
            {/* Custom Dropdown for To Token */}
            <div style={{ position: 'relative', minWidth: '140px' }}>
              <button
                onClick={() => {
                  setShowToDropdown(!showToDropdown)
                  setShowFromDropdown(false)
                }}
                style={{
                  width: '100%',
                  padding: '14px 12px',
                  borderRadius: '10px',
                  border: '1px solid #e8ddd0',
                  background: '#fafaf8',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  justifyContent: 'space-between',
                  fontWeight: '600',
                  color: '#4a3728',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
              >
                {toToken && (
                  <img
                    src={getTokenImageUrl(toToken)}
                    alt={toToken}
                    style={{ width: '20px', height: '20px', borderRadius: '50%' }}
                    onError={(e) => e.target.style.display = 'none'}
                  />
                )}
                <span style={{ flex: 1, textAlign: 'left' }}>{toToken || 'Select'}</span>
                <span style={{ fontSize: '10px' }}>▼</span>
              </button>

              {showToDropdown && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  background: '#ffffff',
                  border: '1px solid #e8ddd0',
                  borderRadius: '10px',
                  marginTop: '8px',
                  zIndex: 1000,
                  boxShadow: '0 4px 12px rgba(122, 107, 93, 0.1)',
                  maxHeight: '300px',
                  overflowY: 'auto'
                }}>
                  <input
                    type="text"
                    placeholder="Search tokens..."
                    value={toSearch}
                    onChange={(e) => setToSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: 'none',
                      borderBottom: '1px solid #e8ddd0',
                      borderRadius: '10px 10px 0 0',
                      boxSizing: 'border-box',
                      fontSize: '14px',
                      color: '#4a3728'
                    }}
                    autoFocus
                  />
                  {filteredToTokens.map(token => (
                    <button
                      key={token.currency}
                      onClick={() => handleSelectToToken(token.currency)}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        border: 'none',
                        background: toToken === token.currency ? '#f5ede0' : 'transparent',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        borderLeft: toToken === token.currency ? '3px solid #a0826d' : '3px solid transparent',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.target.style.background = '#f5ede0'}
                      onMouseLeave={(e) => e.target.style.background = toToken === token.currency ? '#f5ede0' : 'transparent'}
                    >
                      <img
                        src={getTokenImageUrl(token.currency)}
                        alt={token.currency}
                        style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#f5ede0' }}
                        onError={(e) => e.target.style.display = 'none'}
                      />
                      <div>
                        <div style={{ fontWeight: '600', color: '#4a3728', fontSize: '14px' }}>{token.currency}</div>
                        <div style={{ fontSize: '12px', color: '#a0826d' }}>${token.price.toFixed(2)}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {/* USD Equivalent for To Amount */}
          {toAmount && toToken && (
            <div style={{
              marginTop: '8px',
              fontSize: '12px',
              color: '#a0826d',
              animation: 'fadeIn 0.4s ease-out'
            }} className="fade-in">
              ≈ ${(parseFloat(toAmount) * getPrice(toToken)).toFixed(2)} USD
            </div>
          )}
        </div>

        {/* CONFIRM BUTTON */}
        <button 
          onClick={handleConfirmSwap}
          disabled={isSubmitting}
          style={{
            width: '100%',
            padding: '14px',
            background: isSubmitting ? '#a69788' : '#8b7564',
            color: '#ffffff',
            border: 'none',
            borderRadius: '10px',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            fontSize: '15px',
            fontWeight: '600',
            transition: 'all 0.3s',
            boxShadow: '0 2px 4px rgba(139, 117, 100, 0.15)',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            opacity: isSubmitting ? 0.8 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px'
          }}
          onMouseEnter={(e) => {
            if (!isSubmitting) {
              e.target.style.background = '#7a6450'
              e.target.style.boxShadow = '0 4px 8px rgba(139, 117, 100, 0.25)'
            }
          }}
          onMouseLeave={(e) => {
            if (!isSubmitting) {
              e.target.style.background = '#8b7564'
              e.target.style.boxShadow = '0 2px 4px rgba(139, 117, 100, 0.15)'
            }
          }}
        >
          {isSubmitting ? (
            <>
              <span style={{
                display: 'inline-block',
                width: '14px',
                height: '14px',
                border: '2px solid #ffffff',
                borderTop: '2px solid transparent',
                borderRadius: '50%',
                animation: 'spin 0.8s linear infinite'
              }}></span>
              <span>Processing...</span>
            </>
          ) : (
            'Confirm Swap'
          )}
        </button>
        
        <style>{`
          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}</style>
      </div>
    </div>
  )
}

export default App
