import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { CalendarPage } from './pages/CalendarPage'
import { ChatPage } from './pages/ChatPage'
import { CommunitiesPage } from './pages/CommunitiesPage'
import { CommunityPage } from './pages/CommunityPage'
import { ComposePage } from './pages/ComposePage'
import { EditPostPage } from './pages/EditPostPage'
import { EventDetailPage } from './pages/EventDetailPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MessagesPage } from './pages/MessagesPage'
import { PostDetailPage } from './pages/PostDetailPage'
import { ProfilePage } from './pages/ProfilePage'
import { RulesPage } from './pages/RulesPage'
import { UserPage } from './pages/UserPage'
import { OrbitProvider } from './store/OrbitContext'

export default function App() {
  return (
    <OrbitProvider>
      <HashRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="communities" element={<CommunitiesPage />} />
            <Route path="community/:id/rules" element={<RulesPage />} />
            <Route path="community/:id" element={<CommunityPage />} />
            <Route path="compose" element={<ComposePage />} />
            <Route path="messages/:conversationId" element={<ChatPage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="me" element={<ProfilePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="calendar" element={<CalendarPage />} />
            <Route path="event/:id" element={<EventDetailPage />} />
            <Route path="user/:id" element={<UserPage />} />
            <Route path="post/:id/edit" element={<EditPostPage />} />
            <Route path="post/:id" element={<PostDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </OrbitProvider>
  )
}
