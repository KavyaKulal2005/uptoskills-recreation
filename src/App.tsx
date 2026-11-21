import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Public pages
import { HomePage } from './pages/public/HomePage';
import { InternshipsPage } from './pages/public/InternshipsPage';
import { JobDetailPage } from './pages/public/JobDetailPage';
import { HomeJobsPage } from './pages/public/HomeJobsPage';
import { JobFlowPage } from './pages/public/JobFlowPage';
import { JobFairsPage } from './pages/public/JobFairsPage';
import { AIInterviewPage } from './pages/public/AIInterviewPage';
import { AIAssessmentPage } from './pages/public/AIAssessmentPage';
import { AIResumeBuilderPage } from './pages/public/AIResumeBuilderPage';
import { LeaguesPage } from './pages/public/LeaguesPage';
import {
  LeaguesAllPage,
  LeaguesHallOfFamePage,
  LeaguesHowItWorksPage,
  LeaguesClaimPage,
  LeaguesProRewardsPage,
  LeaguesCommunityPage,
  LeagueDetailViewPage
} from './pages/public/LeaguesSubPages';
import { ArenaPage } from './pages/public/ArenaPage';
import {
  ArenaTopicsPage,
  ArenaLeetCodeAlternativePage,
  ArenaProblemWorkspacePage
} from './pages/public/ArenaSubPages';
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
  EventCommunityPage,
  EventDetailPage
} from './pages/public/EventSubPages';
import {
  BlogPage,
  BlogPostPage,
  BlogShortsPage,
  HelpCenterPage,
  SupportPage,
  LegalPage
} from './pages/public/ContentPages';
import {
  HelpSearchPage,
  HelpGuidesPage,
  HelpFaqsPage
} from './pages/public/HelpSubPages';
import { RssFeedsPage } from './pages/public/RssFeedsPage';
import { CertificateVerifyPage } from './pages/public/CertificateVerifyPage';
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
import { InternsAssistantPage } from './pages/interns-os/InternsAssistantPage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Website Routes (Core 45 Static Routes) */}
        <Route path="/" element={<HomePage />} />
        <Route path="/forcorporate" element={<ForCorporatePage />} />
        <Route path="/forcollege" element={<ForCollegePage />} />
        <Route path="/homejobs" element={<HomeJobsPage />} />
        <Route path="/jobflow" element={<JobFlowPage />} />
        <Route path="/intern-with-uptoskills" element={<InternshipsPage />} />
        <Route path="/job-fairs" element={<JobFairsPage />} />
        <Route path="/partner-with-us" element={<PartnerWithUsPage />} />
        <Route path="/refer-and-earn" element={<ReferAndEarnPage />} />
        <Route path="/campus-ambassador" element={<CampusAmbassadorPage />} />
        
        {/* Leagues Ecosystem */}
        <Route path="/leagues" element={<LeaguesPage />} />
        <Route path="/leagues/all" element={<LeaguesAllPage />} />
        <Route path="/leagues/hall-of-fame" element={<LeaguesHallOfFamePage />} />
        <Route path="/leagues/how-it-works" element={<LeaguesHowItWorksPage />} />
        <Route path="/leagues/claim" element={<LeaguesClaimPage />} />
        <Route path="/leagues/pro-rewards" element={<LeaguesProRewardsPage />} />
        <Route path="/leagues/community" element={<LeaguesCommunityPage />} />
        <Route path="/leagues/:leagueId/view" element={<LeagueDetailViewPage />} />
        <Route path="/leagues/:leagueId" element={<LeagueDetailViewPage />} />

        {/* Subscription & Arena */}
        <Route path="/subscription" element={<SubscriptionPage />} />
        <Route path="/arena" element={<ArenaPage />} />
        <Route path="/arena/topics" element={<ArenaTopicsPage />} />
        <Route path="/arena/topics/:slug" element={<ArenaTopicsPage />} />
        <Route path="/arena/leetcode-alternative" element={<ArenaLeetCodeAlternativePage />} />
        <Route path="/arena/:slug" element={<ArenaProblemWorkspacePage />} />
        <Route path="/arena/problem/:slug" element={<ArenaProblemWorkspacePage />} />

        {/* Events & Competitions */}
        <Route path="/events" element={<EventsPage />} />
        <Route path="/events/community" element={<EventCommunityPage />} />
        <Route path="/events/:id" element={<EventDetailPage />} />
        <Route path="/hackathons" element={<HackathonsPage />} />
        <Route path="/startupthon" element={<StartupthonPage />} />
        <Route path="/thrill" element={<ThrillPage />} />

        {/* AI Solutions */}
        <Route path="/ai-interview" element={<AIInterviewPage />} />
        <Route path="/ai-assessment" element={<AIAssessmentPage />} />
        <Route path="/ai-resume-builder" element={<AIResumeBuilderPage />} />

        {/* Corporate & Campus Solutions */}
        <Route path="/campus-collaboration" element={<CampusCollaborationPage />} />
        <Route path="/hire-better" element={<HireBetterPage />} />
        <Route path="/college-services" element={<CollegeServicesPage />} />
        <Route path="/awards" element={<AwardsPage />} />

        {/* Help & Support */}
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/help/search" element={<HelpSearchPage />} />
        <Route path="/help/guides" element={<HelpGuidesPage />} />
        <Route path="/help/faqs" element={<HelpFaqsPage />} />
        <Route path="/help/category/:id" element={<HelpCenterPage />} />
        <Route path="/support" element={<SupportPage />} />

        {/* Editorial & Feeds */}
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/blog-shorts" element={<BlogShortsPage />} />
        <Route path="/blog-shorts/:id" element={<BlogShortsPage />} />
        <Route path="/rss" element={<RssFeedsPage />} />

        {/* Legal Policies */}
        <Route path="/privacy-policy" element={<LegalPage policyType="privacy" />} />
        <Route path="/terms" element={<LegalPage policyType="terms" />} />
        <Route path="/shipping-policy" element={<LegalPage policyType="shipping" />} />
        <Route path="/cancellation-refunds" element={<LegalPage policyType="cancellation" />} />

        {/* Verification & Dynamic Profile */}
        <Route path="/verify" element={<CertificateVerifyPage />} />
        <Route path="/verify/certificate/:token" element={<CertificateVerifyPage />} />
        <Route path="/jobdetail/:jobId" element={<JobDetailPage />} />
        <Route path="/profile/:slug" element={<NotFoundPage isUnknownProtected />} />

        {/* Authentication Routes */}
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
          <Route path="assistant" element={<InternsAssistantPage />} />
        </Route>

        {/* Authenticated / Protected Route Fallbacks */}
        <Route path="/dashboard" element={<Navigate to="/interns-os/dashboard" replace />} />
        <Route path="/my-internships" element={<Navigate to="/interns-os/tasks" replace />} />
        <Route path="/profile" element={<Navigate to="/interns-os/profile" replace />} />
        <Route path="/admin" element={<NotFoundPage isUnknownProtected />} />
        <Route path="/recruiter" element={<NotFoundPage isUnknownProtected />} />
        <Route path="/messages" element={<NotFoundPage isUnknownProtected />} />
        <Route path="/linkedin-callback" element={<NotFoundPage isUnknownProtected />} />

        {/* Global 404 Catch-All */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};
export default App;
