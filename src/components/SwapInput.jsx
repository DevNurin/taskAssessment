import '../styles/SwapInput.css'

function SwapInput({ value, onChange, placeholder, disabled }) {
  const handleChange = (e) => {
    const inputValue = e.target.value

    // Allow empty string or valid decimal numbers
    if (inputValue === '' || /^\d*\.?\d*$/.test(inputValue)) {
      onChange(inputValue)
    }
  }

  return (
    <input
      type="text"
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      disabled={disabled}
      className="swap-input"
      inputMode="decimal"
    />
  )
}

export default SwapInput
