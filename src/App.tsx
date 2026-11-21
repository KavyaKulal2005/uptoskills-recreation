import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Public pages
import { HomePage } from './pages/public/HomePage';
import { InternshipsPage } from './pages/public/InternshipsPage';
import { JobDetailPage } from './pages/public/JobDetailPage';
import { HomeJobsPage } from './pages/public/HomeJobsPage';
import { JobFlowPage } from './pages/public/JobFlowPage';
import { AIInterviewPage } from './pages/public/AIInterviewPage';
import { AIAssessmentPage } from './pages/public/AIAssessmentPage';
import { AIResumeBuilderPage } from './pages/public/AIResumeBuilderPage';
import { LeaguesPage } from './pages/public/LeaguesPage';
import { ArenaPage } from './pages/public/ArenaPage';
import { StartupthonPage } from './pages/public/StartupthonPage';
import {
  ForCollegePage,
  ForCorporatePage,
  HireBetterPage,
  CampusCollaborationPage,
  CollegeServicesPage,
  PartnerWithUsPage,
  CampusAmbassadorPage,
  ReferAndEarnPage,
  SubscriptionPage,
  EventsPage,
  HackathonsPage,
  AwardsPage,
  ThrillPage
} from './pages/public/CorporateCollegePages';
import {
  BlogPage,
  BlogPostPage,
  BlogShortsPage,
  HelpCenterPage,
  SupportPage,
  LegalPage
} from './pages/public/ContentPages';
import { LoginPage, RegisterPage } from './pages/public/AuthPages';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Interns OS Layout & Pages
import { InternsOSLayout } from './components/interns-os/InternsOSLayout';
import { InternsDashboardPage } from './pages/interns-os/InternsDashboardPage';
import { InternsTasksPage } from './pages/interns-os/InternsTasksPage';
import { InternsAttendancePage } from './pages/interns-os/InternsAttendancePage';
import { InternsRatingsPage } from './pages/interns-os/InternsRatingsPage';
import { InternsCertificatesPage } from './pages/interns-os/InternsCertificatesPage';
import { InternsTeamPage } from './pages/interns-os/InternsTeamPage';
import { InternsNoticesPage } from './pages/interns-os/InternsNoticesPage';
import { InternsProfilePage } from './pages/interns-os/InternsProfilePage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Website Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/intern-with-uptoskills" element={<InternshipsPage />} />
        <Route path="/homejobs" element={<HomeJobsPage />} />
        <Route path="/jobflow" element={<JobFlowPage />} />
        <Route path="/jobdetail/:jobId" element={<JobDetailPage />} />
        <Route path="/ai-interview" element={<AIInterviewPage />} />
        <Route path="/ai-assessment" element={<AIAssessmentPage />} />
        <Route path="/ai-resume-builder" element={<AIResumeBuilderPage />} />
        <Route path="/leagues" element={<LeaguesPage />} />
        <Route path="/arena" element={<ArenaPage />} />
        <Route path="/startupthon" element={<StartupthonPage />} />
        <Route path="/forcollege" element={<ForCollegePage />} />
        <Route path="/forcorporate" element={<ForCorporatePage />} />
        <Route path="/hire-better" element={<HireBetterPage />} />
        <Route path="/campus-collaboration" element={<CampusCollaborationPage />} />
        <Route path="/college-services" element={<CollegeServicesPage />} />
        <Route path="/partner-with-us" element={<PartnerWithUsPage />} />
        <Route path="/campus-ambassador" element={<CampusAmbassadorPage />} />
        <Route path="/refer-and-earn" element={<ReferAndEarnPage />} />
        <Route path="/subscription" element={<SubscriptionPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/hackathons" element={<HackathonsPage />} />
        <Route path="/awards" element={<AwardsPage />} />
        <Route path="/thrill" element={<ThrillPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/blog-shorts" element={<BlogShortsPage />} />
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/help/category/:id" element={<HelpCenterPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/terms" element={<LegalPage policyType="terms" />} />
        <Route path="/privacy-policy" element={<LegalPage policyType="privacy" />} />
        <Route path="/shipping-policy" element={<LegalPage policyType="shipping" />} />
        <Route path="/cancellation-refunds" element={<LegalPage policyType="cancellation" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* UpToSkills Interns OS Routes */}
        <Route path="/interns-os" element={<InternsOSLayout />}>
          <Route index element={<Navigate to="/interns-os/dashboard" replace />} />
          <Route path="dashboard" element={<InternsDashboardPage />} />
          <Route path="tasks" element={<InternsTasksPage />} />
          <Route path="attendance" element={<InternsAttendancePage />} />
          <Route path="ratings" element={<InternsRatingsPage />} />
          <Route path="certificates" element={<InternsCertificatesPage />} />
          <Route path="team" element={<InternsTeamPage />} />
          <Route path="notices" element={<InternsNoticesPage />} />
          <Route path="profile" element={<InternsProfilePage />} />
        </Route>

        {/* Authenticated / Protected Route Fallbacks */}
        <Route path="/dashboard" element={<Navigate to="/interns-os/dashboard" replace />} />
        <Route path="/my-internships" element={<Navigate to="/interns-os/tasks" replace />} />
        <Route path="/profile" element={<Navigate to="/interns-os/profile" replace />} />
        <Route path="/admin" element={<NotFoundPage isUnknownProtected />} />
        <Route path="/recruiter" element={<NotFoundPage isUnknownProtected />} />
        <Route path="/verify" element={<NotFoundPage isUnknownProtected />} />

        {/* Global 404 Catch-All */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
