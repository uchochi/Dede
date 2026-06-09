import { useEffect, useState } from 'react'
import { api } from '../services/backend-api'

interface AccountSettingsProps {
  telegramUser: any
}

export default function AccountSettings({ telegramUser }: AccountSettingsProps) {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    try {
      const data = await api.user.profile()
      setProfile(data.user)
    } catch (err) {
      console.error('Failed to load profile:', err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading-screen"><div className="spinner" /><p>Loading account...</p></div>
  }

  return (
    <div className="account-settings">
      <h2>Account</h2>

      <div className="profile-section">
        <div className="profile-header">
          <div className="avatar">
            {profile?.telegram_photo_url ? (
              <img src={profile.telegram_photo_url} alt="Avatar" />
            ) : (
              <div className="avatar-placeholder">
                {profile?.telegram_first_name?.[0] || 'U'}
              </div>
            )}
          </div>
          <div className="profile-info">
            <h3>{profile?.telegram_first_name || 'User'}</h3>
            <p>@{profile?.telegram_username || 'username'}</p>
          </div>
        </div>
      </div>

      <div className="connections-section">
        <h3>Connected Platforms</h3>
        <div className="connection-card">
          <span>WhatsApp</span>
          <span className={`status ${profile?.whatsapp_connected ? 'connected' : 'disconnected'}`}>
            {profile?.whatsapp_connected ? 'Connected' : 'Not Connected'}
          </span>
        </div>
        <div className="connection-card">
          <span>Telegram</span>
          <span className={`status ${profile?.telegram_connected ? 'connected' : 'disconnected'}`}>
            {profile?.telegram_connected ? 'Connected' : 'Not Connected'}
          </span>
        </div>
      </div>

      <div className="subscription-section">
        <h3>Subscription</h3>
        <p>Plan: <strong>{profile?.subscription_tier || 'trial'}</strong></p>
        {profile?.trial_end_date && (
          <p>Trial ends: {new Date(profile.trial_end_date).toLocaleDateString()}</p>
        )}
      </div>

      <div className="manage-desktop">
        <p>For advanced settings, open DEDE on desktop.</p>
        <a href="https://dede-frontend.vercel.app" target="_blank" rel="noopener noreferrer">
          Manage on Desktop →
        </a>
      </div>
    </div>
  )
}
