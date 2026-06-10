import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children, sidebar }) => {
  return (
    <div className="flex h-screen w-full bg-tech-900 text-slate-100 overflow-hidden font-sans bg-grid-pattern relative">
      {/* Decorative Geometric Elements */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-tech-cyan/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-tech-purple/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />
      
      {/* Sidebar Area */}
      <aside className="w-64 flex-shrink-0 z-20 border-r border-white/5 bg-tech-900/80 backdrop-blur-xl h-full flex flex-col">
        {sidebar}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative z-10 scroll-smooth p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};