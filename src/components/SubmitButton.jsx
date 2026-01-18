import '../styles/SubmitButton.css'

function SubmitButton({ isLoading, disabled }) {
  return (
    <button
      type="submit"
      className="submit-button"
      disabled={disabled}
    >
      {isLoading ? (
        <span className="button-content">
          <span className="spinner"></span>
          Processing...
        </span>
      ) : (
        'CONFIRM SWAP'
      )}
    </button>
  )
}

export default SubmitButton
