import { Navigate, BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import { About } from './pages/About';
import { ImpersonationCheck } from './pages/ImpersonationCheck';
import { ImpersonationThanks } from './pages/ImpersonationThanks';
import { Operator } from './pages/Operator';
import { InsightArticle } from './pages/InsightArticle';
import { Insights } from './pages/Insights';
import { Community } from './pages/Community';
import { DefenceDrill } from './pages/DefenceDrill';
import { VerifyBadge } from './pages/VerifyBadge';
import { Daily } from './pages/Daily';
import { GiveBack } from './pages/GiveBack';
import { LandingPage } from './pages/LandingPage';
import { ScamCheckTool } from './pages/ScamCheckTool';
import { Sponsor } from './pages/Sponsor';
import { MarketingShell } from './components/marketing/MarketingShell';
import { RouteMeta } from './components/marketing/RouteMeta';
import { ScrollToHash } from './components/marketing/ScrollToHash';

function App() {
  return (
    <Router>
      <RouteMeta />
      <ScrollToHash />
      <Routes>
        <Route element={<MarketingShell />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/daily" element={<Daily />} />
          <Route path="/about" element={<About />} />
          <Route path="/scamcheck" element={<ScamCheckTool />} />
          <Route path="/impersonation-check" element={<ImpersonationCheck />} />
          <Route path="/impersonation-check/thanks" element={<ImpersonationThanks />} />
          <Route path="/operator" element={<Operator />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/insights/:slug" element={<InsightArticle />} />
          <Route path="/sponsor" element={<Sponsor />} />
          <Route path="/give-back" element={<GiveBack />} />
          <Route path="/community" element={<Community />} />
          <Route path="/defence-drill" element={<DefenceDrill />} />
          <Route path="/badge" element={<VerifyBadge />} />
          <Route path="/badge/:id" element={<VerifyBadge />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
