import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { TopicPage } from './pages/Topic'
import { Practice } from './pages/Practice'
import { Converse } from './pages/Converse'
import { Homework } from './pages/Homework'
import { Review } from './pages/Review'
import { Reference } from './pages/Reference'
import { Clinic } from './pages/Clinic'

export default function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/topic/:topicId" element={<Navigate to="1" replace />} />
          <Route path="/topic/:topicId/:step" element={<TopicPage />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/practice/:exerciseId" element={<Practice />} />
          <Route path="/converse" element={<Converse />} />
          <Route path="/clinic" element={<Clinic />} />
          <Route path="/homework" element={<Homework />} />
          <Route path="/review" element={<Review />} />
          <Route path="/reference" element={<Reference />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  )
}
