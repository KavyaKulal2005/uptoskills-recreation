import { describe, expect, it } from 'vitest';
import fs from 'fs';
import path from 'path';

const source = (relativePath: string) => fs.readFileSync(path.resolve(__dirname, '..', relativePath), 'utf8');

describe('assistant portal navigation regressions', () => {
  it('keeps the public AI assistant as an authenticated lazy route from the dashboard', () => {
    const app = source('App.tsx');
    const dashboard = source('pages/public/UserDashboardPage.tsx');
    const assistant = source('pages/public/PublicAssistantPage.tsx');

    expect(app).toContain('const PublicAssistantPage = React.lazy(');
    expect(app).toContain('path="/assistant" element={<ProtectedRoute><PublicAssistantPage /></ProtectedRoute>}');
    expect(dashboard).toContain('to="/assistant"');
    expect(assistant).toContain('<PublicAIAssistant initiallyOpen />');
  });

  it('keeps the Interns OS assistant visible in the intern portal navigation and role protected', () => {
    const app = source('App.tsx');
    const sidebar = source('components/interns-os/InternsOSSidebar.tsx');
    const dashboard = source('pages/public/UserDashboardPage.tsx');

    expect(app).toContain('<ProtectedRoute requiredRole="intern">{layout}</ProtectedRoute>');
    expect(app).toContain('<Route path="assistant" element={<InternsAssistantPage />} />');
    // Assert the user-visible assistant entry and route instead of depending on
    // the sidebar's internal data shape.
    expect(sidebar).toContain("item('/interns-os/assistant', 'Interns OS AI Assistant', Bot)");
    expect(dashboard).toContain('to="/interns-os/assistant"');
  });

  it('loads the intern portal and both RAG services only when their route or assistant is used', () => {
    const app = source('App.tsx');
    const publicAssistant = source('components/ai/PublicAIAssistant.tsx');
    const internsAssistant = source('components/ai/InternsOSAIAssistant.tsx');

    expect(app).toContain('const InternsOSLayout = React.lazy(');
    expect(app).not.toContain("import { InternsOSLayout } from './components/interns-os/InternsOSLayout'");
    expect(publicAssistant).toContain("await import('../../services/publicRagService')");
    expect(internsAssistant).toContain("import('../../services/internsRagService')");
  });
});
