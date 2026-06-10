import React from 'react';
import { UserRole, NavItem } from '../types';

interface NavProps {
  currentUser: any;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  items: NavItem[];
}

export const Nav: React.FC<NavProps> = ({ currentUser, activeTab, setActiveTab, items }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-2xl font-bold font-mono tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-tech-cyan to-tech-purple">
          CHAIN<span className="text-white">TRACE</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-[0.2em]">Blockchain Food Safety</p>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2">
        {items.map((item) => {
          if (!item.allowedRoles.includes(currentUser.role)) return null;
          
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-300 group ${
                isActive 
                  ? 'bg-gradient-to-r from-tech-cyan/20 to-transparent text-tech-cyan border-l-2 border-tech-cyan' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className={`mr-3 transition-colors ${isActive ? 'text-tech-cyan' : 'text-slate-500 group-hover:text-white'}`}>
                {item.icon}
              </span>
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="flex items-center gap-3">
          <div className="relative">
             <img src={currentUser.avatar} alt="User" className="w-10 h-10 rounded-full border border-tech-cyan/30" />
             <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-tech-900"></div>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-white">{currentUser.name}</span>
            <span className="text-xs text-tech-cyan px-1.5 py-0.5 bg-tech-cyan/10 rounded border border-tech-cyan/20 w-fit">
              {currentUser.role}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};