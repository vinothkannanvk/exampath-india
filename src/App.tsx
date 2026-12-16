import { Route, Routes } from 'react-router-dom'
import { Layout } from './layouts/Layout'
import ExamDetail from './pages/ExamDetail'
import Exams from './pages/Exams'
import Guide from './pages/Guide'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Saved from './pages/Saved'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="exams" element={<Exams />} />
        <Route path="exams/:id" element={<ExamDetail />} />
        <Route path="state" element={<Exams preset="state" />} />
        <Route path="central" element={<Exams preset="central" />} />
        <Route path="guide" element={<Guide />} />
        <Route path="saved" element={<Saved />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
