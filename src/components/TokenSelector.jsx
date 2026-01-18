import { useState, useRef, useEffect } from 'react'
import '../styles/TokenSelector.css'

function TokenSelector({ tokens, selectedToken, onSelect }) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const dropdownRef = useRef(null)

  const getTokenImageUrl = (symbol) => {
    return `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${symbol}.svg`
  }

  const filteredTokens = tokens.filter(token =>
    token.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSelect = (token) => {
    console.log('Selected token:', token)
    onSelect(token)
    setIsOpen(false)
    setSearchTerm('')
  }

  const handleButtonClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    console.log('Button clicked, isOpen:', isOpen, 'tokens:', tokens.length)
    setIsOpen(!isOpen)
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  return (
    <div className="token-selector" ref={dropdownRef}>
      <button
        type="button"
        className="token-button"
        onClick={handleButtonClick}
        disabled={tokens.length === 0}
      >
        {selectedToken ? (
          <div className="token-display">
            <img
              src={getTokenImageUrl(selectedToken.symbol)}
              alt={selectedToken.symbol}
              className="token-icon"
              onError={(e) => {
                e.target.style.display = 'none'
              }}
            />
            <span className="token-symbol">{selectedToken.symbol}</span>
          </div>
        ) : (
          <span className="token-placeholder">Select token</span>
        )}
        <span className="dropdown-arrow">▼</span>
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Search tokens..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="token-search"
              autoFocus
            />
          </div>
          <div className="token-list">
            {filteredTokens.length > 0 ? (
              filteredTokens.map(token => (
                <button
                  key={token.symbol}
                  type="button"
                  className={`token-option ${selectedToken?.symbol === token.symbol ? 'selected' : ''}`}
                  onClick={() => handleSelect(token)}
                >
                  <img
                    src={getTokenImageUrl(token.symbol)}
                    alt={token.symbol}
                    className="token-icon-small"
                    onError={(e) => {
                      e.target.style.display = 'none'
                    }}
                  />
                  <div className="token-info">
                    <span className="token-symbol">{token.symbol}</span>
                    <span className="token-price">${token.price.toFixed(2)}</span>
                  </div>
                </button>
              ))
            ) : (
              <div className="no-tokens">No tokens found</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default TokenSelector
