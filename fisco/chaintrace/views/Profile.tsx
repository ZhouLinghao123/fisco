import React from 'react';
import { Card } from '../components/Card';
import { User, UserRole } from '../types';

interface ProfileProps {
  user: User;
  onSwitchUser: (role: UserRole) => void;
  onLogout: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ user, onSwitchUser, onLogout }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Profile Header */}
      <div className="relative h-48 rounded-3xl overflow-hidden bg-gradient-to-r from-blue-900 to-slate-900">
        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="absolute -bottom-10 left-10">
          <div className="w-32 h-32 rounded-full border-4 border-tech-900 overflow-hidden bg-slate-800">
            <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>

      <div className="pt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Info */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">{user.name}</h1>
            <span className="bg-tech-cyan/20 text-tech-cyan px-3 py-1 rounded-full text-sm font-semibold border border-tech-cyan/30">
              {user.role}
            </span>
          </div>

          <Card title="数字身份信息" className="border-t-2 border-t-tech-purple">
             <div className="space-y-4">
               <div>
                 <label className="text-xs text-slate-500 uppercase font-mono">User ID</label>
                 <div className="text-white font-mono">{user.id}</div>
               </div>
               <div>
                 <label className="text-xs text-slate-500 uppercase font-mono">Wallet Address</label>
                 <div className="text-tech-cyan font-mono text-sm break-all flex items-center gap-2">
                   {user.walletAddress}
                   <button className="text-slate-500 hover:text-white"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg></button>
                 </div>
               </div>
               <div>
                 <label className="text-xs text-slate-500 uppercase font-mono">Security Level</label>
                 <div className="flex gap-1 mt-1">
                   <div className="h-2 w-8 bg-green-500 rounded-full"></div>
                   <div className="h-2 w-8 bg-green-500 rounded-full"></div>
                   <div className="h-2 w-8 bg-green-500 rounded-full"></div>
                   <div className="h-2 w-8 bg-green-900 rounded-full"></div>
                 </div>
               </div>
             </div>
          </Card>
        </div>

        {/* Right Actions - Role Switcher for Demo */}
        <div className="md:col-span-1 space-y-6">
           <Card title="切换身份 (演示用)" subtitle="模拟不同角色的操作视图">
             <div className="space-y-3 mt-4">
                <button onClick={() => onSwitchUser(UserRole.PRODUCER)} className={`w-full p-3 rounded-xl border text-left transition-all ${user.role === UserRole.PRODUCER ? 'bg-tech-cyan/20 border-tech-cyan text-white' : 'border-slate-700 text-slate-400 hover:bg-slate-800'}`}>
                  <div className="font-bold">生产者</div>
                  <div className="text-xs opacity-70">源头录入权限</div>
                </button>
                <button onClick={() => onSwitchUser(UserRole.DISTRIBUTOR)} className={`w-full p-3 rounded-xl border text-left transition-all ${user.role === UserRole.DISTRIBUTOR ? 'bg-tech-cyan/20 border-tech-cyan text-white' : 'border-slate-700 text-slate-400 hover:bg-slate-800'}`}>
                  <div className="font-bold">分销商</div>
                  <div className="text-xs opacity-70">物流节点更新权限</div>
                </button>
                <button onClick={() => onSwitchUser(UserRole.RETAILER)} className={`w-full p-3 rounded-xl border text-left transition-all ${user.role === UserRole.RETAILER ? 'bg-tech-cyan/20 border-tech-cyan text-white' : 'border-slate-700 text-slate-400 hover:bg-slate-800'}`}>
                  <div className="font-bold">零售商</div>
                  <div className="text-xs opacity-70">终端销售记录权限</div>
                </button>
             </div>
           </Card>

           {/* Logout Button */}
           <Card title="安全操作">
             <div className="mt-4">
               <button 
                 onClick={onLogout}
                 className="w-full p-3 rounded-xl bg-red-900/20 border border-red-800 text-red-300 hover:bg-red-900/30 transition-all"
               >
                 <div className="flex items-center justify-center gap-2 font-medium">
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                   退出登录
                 </div>
               </button>
             </div>
           </Card>
        </div>
      </div>
    </div>
  );
};