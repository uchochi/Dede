import { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function AccountPage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'profile' | 'brand' | 'connections' | 'automation'>('profile')
  const [whatsappPhone, setWhatsappPhone] = useState('')
  const [automationForm, setAutomationForm] = useState({
    posting_frequency: 'daily',
    vibe_preference: 'mix',
    auto_post_platform: 'both',
    category_filters: [] as string[],
    include_trending_only: false,
    preferred_time_of_day: { hour: 21, minute: 0, timezone: 'Africa/Lagos' },
  })

  useEffect(() => { loadProfile() }, [])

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

  async function handleConnectWhatsApp() {
    if (!whatsappPhone.trim()) return
    try {
      await api.user.connectWhatsApp({ phone_number: whatsappPhone })
      alert('✅ WhatsApp connected!')
      loadProfile()
    } catch (err: any) {
      alert(err.message || 'Failed to connect WhatsApp')
    }
  }

  async function handleSaveAutomation() {
    try {
      await api.user.saveAutomationRule(automationForm)
      alert('✅ Automation rules saved!')
    } catch (err: any) {
      alert(err.message || 'Failed to save automation rules')
    }
  }

  if (loading) return <div className="loading-page"><div className="spinner" /></div>

  return (
    <div className="account-page">
      <h1>Account Settings</h1>

      <div className="profile-summary">
        <div className="avatar-large">
          {profile?.brand_logo_url ? (
            <img src={profile.brand_logo_url} alt="Brand" />
          ) : (
            <div className="avatar-placeholder">{profile?.username?.[0]?.toUpperCase() || 'U'}</div>
          )}
        </div>
        <div>
          <h2>{profile?.username || 'User'}</h2>
          <p>{profile?.email}</p>
          <p className="subscription-badge">{profile?.subscription_tier?.toUpperCase()}</p>
        </div>
      </div>

      <div className="account-tabs">
        {(['profile', 'brand', 'connections', 'automation'] as const).map((tab) => (
          <button key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'connections' && (
          <div className="connections-panel">
            <h3>Connected Accounts</h3>
            <div className="connection-row">
              <div>
                <strong>WhatsApp</strong>
                <span className={`status ${profile?.whatsapp_connected ? 'connected' : ''}`}>
                  {profile?.whatsapp_connected ? 'Connected' : 'Not connected'}
                </span>
              </div>
              {!profile?.whatsapp_connected && (
                <div className="connect-form">
                  <input type="tel" placeholder="+2348012345678" value={whatsappPhone} onChange={(e) => setWhatsappPhone(e.target.value)} />
                  <button className="btn-sm primary" onClick={handleConnectWhatsApp}>Connect</button>
                </div>
              )}
            </div>
            <div className="connection-row">
              <div>
                <strong>Telegram</strong>
                <span className={`status ${profile?.telegram_connected ? 'connected' : ''}`}>
                  {profile?.telegram_connected ? 'Connected' : 'Not connected'}
                </span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'automation' && (
          <div className="automation-panel">
            <h3>Auto-Publish Rules</h3>
            <div className="form-group">
              <label>Posting Frequency</label>
              <select value={automationForm.posting_frequency} onChange={(e) => setAutomationForm(f => ({ ...f, posting_frequency: e.target.value }))}>
                <option value="daily">Daily</option>
                <option value="twice_daily">Twice Daily</option>
                <option value="every_3_hours">Every 3 Hours</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div className="form-group">
              <label>Vibe Preference</label>
              <select value={automationForm.vibe_preference} onChange={(e) => setAutomationForm(f => ({ ...f, vibe_preference: e.target.value }))}>
                <option value="mix">Mix</option>
                <option value="pidgin">Pidgin</option>
                <option value="english">English</option>
                <option value="random">Random</option>
              </select>
            </div>
            <div className="form-group">
              <label>Target Platform</label>
              <select value={automationForm.auto_post_platform} onChange={(e) => setAutomationForm(f => ({ ...f, auto_post_platform: e.target.value }))}>
                <option value="both">Both WhatsApp & Telegram</option>
                <option value="whatsapp">WhatsApp Only</option>
                <option value="telegram">Telegram Only</option>
              </select>
            </div>
            <div className="form-group">
              <label>Preferred Time</label>
              <div className="form-row">
                <input type="number" min={0} max={23} value={automationForm.preferred_time_of_day.hour} onChange={(e) => setAutomationForm(f => ({ ...f, preferred_time_of_day: { ...f.preferred_time_of_day, hour: Number(e.target.value) } }))} />
                <span>:</span>
                <input type="number" min={0} max={59} value={automationForm.preferred_time_of_day.minute} onChange={(e) => setAutomationForm(f => ({ ...f, preferred_time_of_day: { ...f.preferred_time_of_day, minute: Number(e.target.value) } }))} />
                <span>(WAT)</span>
              </div>
            </div>
            <button className="btn-primary" onClick={handleSaveAutomation}>Save Rules</button>
          </div>
        )}

        {(activeTab === 'profile' || activeTab === 'brand') && (
          <p className="placeholder-text">Coming soon in the next iteration.</p>
        )}
      </div>

      <div className="subscription-info">
        <h3>Subscription</h3>
        <p>Plan: <strong>{profile?.subscription_tier}</strong></p>
        {profile?.trial_end_date && <p>Trial ends: {new Date(profile.trial_end_date).toLocaleDateString()}</p>}
        {profile?.subscription_end_date && <p>Renews: {new Date(profile.subscription_end_date).toLocaleDateString()}</p>}
      </div>
    </div>
  )
}
