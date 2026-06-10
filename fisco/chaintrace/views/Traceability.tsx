import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Product, ProductStage, HistoryEvent } from '../types';
import { getTraceInfo } from '../services/api';

interface TraceabilityProps {
  products: Product[];
  token: string;
}

// Sub-component for Product List
const ProductList: React.FC<{ products: Product[], onSelect: (p: Product) => void }> = ({ products, onSelect }) => {
  const [search, setSearch] = useState('');

  const filtered = products.filter(p => 
    p.name.includes(search) || p.id.includes(search) || p.batchNumber.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex gap-4">
        <div className="relative flex-1">
          <input 
            type="text" 
            placeholder="搜索溯源编码 / 批次号 / 产品名" 
            className="w-full bg-white/5 border border-white/10 rounded-xl px-5 py-4 pl-12 text-white focus:ring-2 focus:ring-tech-cyan outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <svg className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map(product => (
          <div 
            key={product.id}
            onClick={() => onSelect(product)}
            className="group cursor-pointer bg-slate-800/40 border border-slate-700/50 hover:border-tech-cyan/50 hover:bg-slate-800/80 backdrop-blur-sm rounded-2xl overflow-hidden transition-all duration-300 flex flex-col"
          >
            <div className="h-48 overflow-hidden relative">
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono text-tech-cyan border border-tech-cyan/30">
                {product.currentStage}
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="text-lg font-bold text-white mb-1 group-hover:text-tech-cyan transition-colors">{product.name}</h3>
              <p className="text-slate-400 text-sm font-mono mb-4">{product.batchNumber}</p>
              
              <div className="mt-auto flex justify-between items-center text-sm border-t border-white/5 pt-4">
                <span className="text-slate-500">ID: {product.id}</span>
                <span className="text-tech-cyan flex items-center gap-1">
                  查看详情 
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Sub-component for Product Detail
const ProductDetail: React.FC<{ product: Product, onBack: () => void, token: string }> = ({ product, onBack, token }) => {
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<HistoryEvent[]>(product.history);
  
  // Fetch trace info from API when product changes
  useEffect(() => {
    const fetchTraceInfo = async () => {
      if (!product || !token) return;
      
      try {
        setLoading(true);
        const traceNumberStr = product.id.replace('prod_', '');
        const traceNumber = parseInt(traceNumberStr) || 0;
        if (isNaN(traceNumber)) {
          console.error('Invalid traceNumber:', traceNumberStr);
          return;
        }
        const traceHistory = await getTraceInfo(token, traceNumber);
        
        if (traceHistory && traceHistory.length > 0) {
          setHistory(traceHistory);
        }
      } catch (error) {
        console.error('Failed to fetch trace info:', error);
        // Keep existing history if API fails
      } finally {
        setLoading(false);
      }
    };
    
    fetchTraceInfo();
  }, [product, token]);
  
  return (
    <div className="space-y-8 animate-fade-in">
      <button onClick={onBack} className="flex items-center text-slate-400 hover:text-white transition-colors mb-4">
        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        返回列表
      </button>

      {/* Header Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
            <img src={product.imageUrl} alt={product.name} className="w-full h-auto object-cover" />
          </div>
        </div>
        <div className="lg:col-span-2">
          <Card className="h-full flex flex-col justify-center border-l-4 border-l-tech-cyan">
             <h1 className="text-4xl font-bold text-white mb-2">{product.name}</h1>
             <div className="flex items-center gap-4 mb-6">
                <span className="bg-tech-cyan/20 text-tech-cyan px-3 py-1 rounded text-sm font-mono border border-tech-cyan/20">{product.batchNumber}</span>
                <span className="text-slate-400 text-sm">{product.origin}</span>
             </div>
             
             <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <span className="block text-slate-500 mb-1">当前状态</span>
                  <span className="text-lg font-semibold text-white">{product.currentStage}</span>
                </div>
                <div className="p-4 bg-slate-900/50 rounded-lg border border-slate-700">
                  <span className="block text-slate-500 mb-1">最新更新时间</span>
                  <span className="text-lg font-semibold text-white">{history.length > 0 ? history[history.length - 1].timestamp.split(' ')[0] : '无记录'}</span>
                </div>
             </div>
          </Card>
        </div>
      </div>

      {/* Timeline */}
      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="w-10 h-10 animate-spin rounded-full border-4 border-white border-t-transparent"></div>
        </div>
      ) : (
        <div className="relative pl-8 border-l border-white/10 space-y-12 py-4">
          {history.map((event, index) => (
            <div key={event.id} className="relative group">
              {/* Dot */}
              <div className={`absolute -left-[39px] top-0 w-5 h-5 rounded-full border-4 border-tech-900 ${index === history.length - 1 ? 'bg-tech-cyan animate-pulse' : 'bg-slate-600'}`}></div>
              
              <Card className="bg-gradient-to-r from-slate-800/40 to-transparent hover:from-slate-800/60 transition-colors">
                <div className="flex flex-col md:flex-row justify-between md:items-start gap-4 mb-4">
                  <div>
                    <h4 className="text-xl font-bold text-white flex items-center gap-3">
                      {event.stage}
                      {event.temperature && (
                        <span className="text-xs font-normal px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 flex items-center gap-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                          {event.temperature}
                        </span>
                      )}
                    </h4>
                    <p className="text-slate-400 text-sm mt-1">{event.timestamp}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-slate-300"><span className="text-slate-500">操作人:</span> {event.operator}</div>
                    <div className="text-sm text-slate-300"><span className="text-slate-500">地点:</span> {event.location}</div>
                  </div>
                </div>
                
                <div className="bg-black/30 p-4 rounded-lg mb-4 text-slate-300 text-sm border-l-2 border-slate-600">
                  {event.details}
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-slate-600 break-all bg-black/20 p-2 rounded">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                  Block Hash: {event.hash}
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const Traceability: React.FC<TraceabilityProps> = ({ products, token }) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="w-full">
      {selectedProduct ? (
        <ProductDetail product={selectedProduct} onBack={() => setSelectedProduct(null)} token={token} />
      ) : (
        <ProductList products={products} onSelect={setSelectedProduct} />
      )}
    </div>
  );
};