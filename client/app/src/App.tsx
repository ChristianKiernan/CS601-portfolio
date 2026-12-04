// Routes. GitHub Pages serves the app as 404.html, so unknown URLs land on NotFound.
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import AuthProvider from './auth/AuthProvider';
import Layout from './components/Layout';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import LearningLog from './pages/LearningLog';
import NotFound from './pages/NotFound';
import SignIn from './pages/SignIn';

// BASE_URL is "/CS601-portfolio/"; the router wants it without the trailing slash
const basename = import.meta.env.BASE_URL.replace(/\/$/, '');

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename={basename}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="app">
              <Route index element={<Navigate to="/app/projects" replace />} />
              <Route path="projects" element={<Projects />} />
              <Route path="projects/:id" element={<ProjectDetail />} />
              <Route path="log" element={<LearningLog />} />
              <Route path="login" element={<SignIn />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
