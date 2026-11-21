import React from 'react';
import { Outlet } from 'react-router-dom';
import { InternsOSSidebar } from './InternsOSSidebar';
import { InternsOSHeader } from './InternsOSHeader';
import { InternsOSAIAssistant } from '../ai/InternsOSAIAssistant';

export const InternsOSLayout: React.FC = () => {
  return (
    <div className="flex min-h-screen bg-[#111827] text-gray-100 overflow-x-hidden">
      {/* Sidebar (Desktop) */}
      <div className="hidden lg:block shrink-0">
        <InternsOSSidebar />
      </div>

      {/* Main stage */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <InternsOSHeader />
        <main className="flex-1 p-3 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Dedicated Interns OS AI Assistant */}
      <InternsOSAIAssistant />
    </div>
  );
};
