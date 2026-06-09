import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function OnboardingPage() {
  const [step, setStep] = useState(0)
  const navigate = useNavigate()

  const steps = [
    { title: 'Welcome to DEDE!', description: 'Your platform for creating and sharing Nigerian-vibe content to WhatsApp and Telegram.', icon: '🚀' },
    { title: 'Browse 500+ Posts', description: 'Scroll through our daily library of culturally-resonant posts in Pidgin and English.', icon: '📱' },
    { title: 'Create with AI', description: 'Describe what you want, pick your vibe, and let AI generate beautiful posts for you.', icon: '🤖' },
    { title: 'Post & Track', description: 'Share to WhatsApp and Telegram instantly. Track views, shares, and engagement.', icon: '📊' },
  ]

  function handleNext() {
    if (step < steps.length - 1) {
      setStep(step + 1)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="onboarding-page">
      <div className="onboarding-card">
        <div className="onboarding-icon">{steps[step].icon}</div>
        <h1>{steps[step].title}</h1>
        <p>{steps[step].description}</p>
        <div className="onboarding-dots">
          {steps.map((_, i) => (
            <div key={i} className={`dot ${i === step ? 'active' : ''}`} />
          ))}
        </div>
        <button className="btn-primary" onClick={handleNext}>
          {step < steps.length - 1 ? 'Next' : 'Get Started'}
        </button>
      </div>
    </div>
  )
}
