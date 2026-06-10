import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, 
  PieChart, Pie, CartesianGrid 
} from 'recharts';
import { Card } from '../components/Card';
import { Product, ProductStage } from '../types';

interface DashboardProps {
  products: Product[];
}

export const Dashboard: React.FC<DashboardProps> = ({ products }) => {
  // Calculate Stats
  const totalProducts = products.length;
  const stageCounts = products.reduce((acc, curr) => {
    const currentCount = acc[curr.currentStage] || 0;
    acc[curr.currentStage] = currentCount + 1;
    return acc;
  }, {} as Record<string, number>);

  const barData = [
    { name: '生产端', value: stageCounts[ProductStage.PRODUCTION] || 0 },
    { name: '物流端', value: stageCounts[ProductStage.DISTRIBUTION] || 0 },
    { name: '零售端', value: stageCounts[ProductStage.RETAIL] || 0 },
    { name: '已售出', value: stageCounts[ProductStage.CONSUMED] || 0 },
  ];

  const pieData = barData.filter(d => d.value > 0);
  const COLORS = ['#06b6d4', '#8b5cf6', '#f43f5e', '#10b981'];

  // Calculate Node Activity (Location Distribution)
  const allEvents = products.flatMap(p => p.history);
  const locationCounts = allEvents.reduce((acc, curr) => {
    const currentCount = acc[curr.location] || 0;
    acc[curr.location] = currentCount + 1;
    return acc;
  }, {} as Record<string, number>);

  const nodeData = Object.entries(locationCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Custom Tick for Y Axis
  const CustomYAxisTick = (props: { x: number; y: number; payload: { value: string } }) => {
    const { x, y, payload } = props;
    return (
      <g transform={`translate(${x},${y})`}>
        <text x={0} y={0} dy={4} textAnchor="end" fill="#94a3b8" fontSize={12} fontFamily="Noto Sans SC">
          {payload.value.length > 8 ? `${payload.value.substring(0, 8)}...` : payload.value}
        </text>
      </g>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="from-blue-500/10 to-transparent bg-gradient-to-br relative overflow-hidden group">
           <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full border border-blue-500/20 group-hover:scale-110 transition-transform duration-500"></div>
           <div className="text-slate-400 text-sm font-mono uppercase tracking-widest mb-2">上链数据总量</div>
           <div className="text-4xl font-bold text-white">{totalProducts * 142} <span className="text-sm font-normal text-slate-500">Block</span></div>
        </Card>
        <Card className="from-cyan-500/10 to-transparent bg-gradient-to-br relative overflow-hidden group">
           <div className="absolute right-2 top-2 w-2 h-2 bg-tech-cyan rounded-full animate-ping"></div>
           <div className="text-slate-400 text-sm font-mono uppercase tracking-widest mb-2">活跃批次</div>
           <div className="text-4xl font-bold text-tech-cyan">{totalProducts}</div>
        </Card>
        <Card className="from-purple-500/10 to-transparent bg-gradient-to-br relative overflow-hidden group">
           <svg className="absolute right-4 bottom-4 w-12 h-12 text-purple-500/10" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5zm0 9l2.5-1.25L12 8.5l-2.5 1.25L12 11zm0 2.5l-5-2.5-5 2.5L12 22l10-8.5-5-2.5-5 2.5z"/></svg>
           <div className="text-slate-400 text-sm font-mono uppercase tracking-widest mb-2">节点响应时间</div>
           <div className="text-4xl font-bold text-tech-purple">24<span className="text-lg">ms</span></div>
        </Card>
        <Card className="from-green-500/10 to-transparent bg-gradient-to-br relative overflow-hidden">
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
           <div className="text-slate-400 text-sm font-mono uppercase tracking-widest mb-2">系统状态</div>
           <div className="flex items-center gap-2">
             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
             <span className="text-xl font-bold text-green-400">运行中</span>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[400px]">
        {/* Golden Ratio Split approx 7/5 or 8/4 grid cols */}
        <Card className="lg:col-span-8 h-full" title="各阶段产品分布" subtitle="实时链上数据统计">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{fill: '#94a3b8'}} tickLine={false} axisLine={false} />
              <YAxis stroke="#94a3b8" tick={{fill: '#94a3b8'}} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px' }}
                cursor={{fill: 'rgba(34, 211, 238, 0.05)'}}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={40}>
                {barData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="lg:col-span-4 h-full relative" title="占比分析" subtitle="环节占比">
           {/* Geometric decoration */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 border border-white/5 rounded-full pointer-events-none"></div>
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 border border-white/5 rounded-full pointer-events-none border-dashed"></div>
           
           <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px' }} />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* New Section: Node Activity Topology */}
      <Card className="w-full h-[350px] relative overflow-hidden" title="供应链节点活跃热度" subtitle="TOPOLOGY ACTIVITY MONITOR">
        {/* Tech Geometric Background */}
        <div className="absolute top-0 right-0 w-64 h-full pointer-events-none opacity-20">
             <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
                <path d="M100 0 L50 100 L100 100 Z" fill="#06b6d4" />
                <line x1="0" y1="20" x2="100" y2="20" stroke="#06b6d4" strokeWidth="0.5" strokeDasharray="2 2" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="#06b6d4" strokeWidth="0.5" strokeDasharray="2 2" />
                <line x1="0" y1="80" x2="100" y2="80" stroke="#06b6d4" strokeWidth="0.5" strokeDasharray="2 2" />
             </svg>
        </div>

        <div className="w-full h-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={nodeData}
              margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
              <XAxis type="number" stroke="#94a3b8" tick={{fill: '#94a3b8'}} tickLine={false} axisLine={false} />
              <YAxis 
                dataKey="name" 
                type="category" 
                tick={<CustomYAxisTick />}
                width={100}
                stroke="#94a3b8" 
                tickLine={false} 
                axisLine={false} 
              />
              <Tooltip 
                 contentStyle={{ backgroundColor: '#0f172a', borderColor: '#06b6d4', color: '#f1f5f9', borderRadius: '8px', boxShadow: '0 0 20px rgba(6, 182, 212, 0.2)' }}
                 cursor={{fill: 'rgba(255, 255, 255, 0.05)'}}
              />
              <Bar dataKey="value" barSize={20} radius={[0, 4, 4, 0]}>
                {nodeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#22d3ee' : '#334155'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};