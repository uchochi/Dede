import { useTelegramAuth } from './hooks/useTelegramAuth'
import AuthScreen from './components/AuthScreen'
import ContentFeed from './components/ContentFeed'
import CreatePost from './components/CreatePost'
import AccountSettings from './components/AccountSettings'
import PerformanceStats from './components/PerformanceStats'

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="spinner" />
      <p>Loading DEDE...</p>
    </div>
  )
}

function MainApp({ telegramUser }: { telegramUser: any }) {
  const path = window.location.pathname

  if (path === '/create') return <CreatePost telegramUser={telegramUser} />
  if (path === '/account') return <AccountSettings telegramUser={telegramUser} />

  return (
    <div className="app">
      <ContentFeed telegramUser={telegramUser} />
      <PerformanceStats telegramUser={telegramUser} />
    </div>
  )
}

export default function App() {
  const { user, loading, error } = useTelegramAuth()

  if (loading) return <LoadingScreen />
  if (error || !user) return <AuthScreen error={error} />

  return <MainApp telegramUser={user} />
}
