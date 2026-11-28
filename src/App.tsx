import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { CommunitiesPage } from './pages/CommunitiesPage'
import { CommunityPage } from './pages/CommunityPage'
import { ComposePage } from './pages/ComposePage'
import { HomePage } from './pages/HomePage'
import { MessagesPage } from './pages/MessagesPage'
import { PostDetailPage } from './pages/PostDetailPage'
import { ProfilePage } from './pages/ProfilePage'
import { OrbitProvider } from './store/OrbitContext'

export default function App() {
  return (
    <OrbitProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<HomePage />} />
            <Route path="communities" element={<CommunitiesPage />} />
            <Route path="community/:id" element={<CommunityPage />} />
            <Route path="compose" element={<ComposePage />} />
            <Route path="messages" element={<MessagesPage />} />
            <Route path="me" element={<ProfilePage />} />
            <Route path="post/:id" element={<PostDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </OrbitProvider>
  )
}
