import { useState } from 'react'

interface AuthScreenProps {
  error?: string | null
}

export default function AuthScreen({ error }: AuthScreenProps) {
  const [agreedToTerms, setAgreedToTerms] = useState(false)

  return (
    <div className="auth-container">
      <div className="auth-header">
        <h1>Welcome to DEDE 🚀</h1>
        <p>Create and share Nigerian vibes to your WhatsApp & Telegram</p>
      </div>

      <div className="auth-body">
        {error && <div className="error-banner">{error}</div>}

        <div className="info-box">
          <h3>What DEDE Does:</h3>
          <ul>
            <li>✅ Access 500+ daily Nigerian-vibe posts</li>
            <li>✅ Create custom posts with AI help</li>
            <li>✅ Auto-post to your WhatsApp & Telegram status</li>
            <li>✅ Track post performance</li>
          </ul>
        </div>

        <div className="pricing-preview">
          <h3>Plans Start at ₦10,000/month</h3>
          <p>14-day free trial • No credit card needed</p>
        </div>

        <label className="terms-checkbox">
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => setAgreedToTerms(e.target.checked)}
          />
          <span>I agree to Terms & Privacy Policy</span>
        </label>

        <button
          className="continue-btn"
          disabled={!agreedToTerms}
          onClick={() => {
            const webApp = window.Telegram?.WebApp
            if (webApp) {
              webApp.sendData(JSON.stringify({ action: 'continue' }))
            }
            window.location.href = '/setup'
          }}
        >
          Continue with Telegram
        </button>
      </div>
    </div>
  )
}
