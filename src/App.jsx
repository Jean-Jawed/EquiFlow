import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import GroupDashboard from './pages/GroupDashboard';
import NotFound from './pages/NotFound';
import Application from './pages/Application';
import Privacy from './pages/Privacy';

// Version anglaise (copie traduite des pages, chargée à la demande)
const GroupDashboardEn = lazy(() => import('./en/pages/GroupDashboard'));
const PrivacyEn = lazy(() => import('./en/pages/Privacy'));
const NotFoundEn = lazy(() => import('./en/pages/NotFound'));

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="spinner"></div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/group/:groupId" element={<GroupDashboard />} />
        <Route path="/application" element={<Application />} />
        <Route path="/confidentialite" element={<Privacy />} />
        <Route path="/en/group/:groupId" element={<Suspense fallback={<Loading />}><GroupDashboardEn /></Suspense>} />
        <Route path="/en/privacy" element={<Suspense fallback={<Loading />}><PrivacyEn /></Suspense>} />
        <Route path="/en/*" element={<Suspense fallback={<Loading />}><NotFoundEn /></Suspense>} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
