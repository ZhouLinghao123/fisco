import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Product, ProductStage, User, HistoryEvent } from '../types';
import { newFood, addTraceByDistributor, addTraceByRetailer } from '../services/api';

interface FormViewProps {
  currentUser: User;
  addProduct: (product: Product) => void;
  updateProduct: (id: string, event: HistoryEvent, newStage: ProductStage) => void;
  products: Product[]; // For selection in distribution/sales
  mode: 'create' | 'distribute' | 'sell';
  token: string; // Add token for API calls
}

export const FormView: React.FC<FormViewProps> = ({ currentUser, addProduct, updateProduct, products, mode, token }) => {
  const [formData, setFormData] = useState({
    name: '',
    batchNumber: '',
    origin: '',
    productId: '',
    location: '',
    details: '',
    temperature: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const timestamp = new Date().toLocaleString('zh-CN');
    
    setLoading(true);
    
    try {
      if (mode === 'create') {
        // Call API to create new food
        // 后端会自动生成traceNumber，前端不需要传递
        const traceRequest = {
          name: formData.name,
          quality: 1, // 使用默认质量等级，1表示优质
          // Other fields as needed by backend API
        };
        
        const result = await newFood(token, traceRequest);
        
        // Create new product locally
        const newProduct: Product = {
          id: `prod_${result}`,
          name: formData.name,
          batchNumber: formData.batchNumber,
          origin: formData.origin,
          currentStage: ProductStage.PRODUCTION,
          imageUrl: `https://picsum.photos/400/300?random=${Math.random()}`,
          history: [{
            id: `evt_${Date.now()}`,
            stage: ProductStage.PRODUCTION,
            timestamp,
            location: formData.location || formData.origin,
            operator: currentUser.name,
            hash: `0x${Math.random().toString(16).substring(2, 34)}`, // Generate dummy hash for UI
            details: formData.details,
            temperature: formData.temperature
          }]
        };
        
        addProduct(newProduct);
        alert('食品信息已上链录入！');
      } else {
        // Logic for Distribute or Sell
        if (!formData.productId) return;
        
        const product = products.find(p => p.id === formData.productId);
        if (!product) return;
        
        const traceNumberStr = product.id.replace('prod_', '');
        const traceNumber = parseInt(traceNumberStr) || 0;
        if (isNaN(traceNumber)) {
          console.error('Invalid traceNumber:', traceNumberStr);
          alert('无效的溯源码，请重新选择产品');
          return;
        }
        const newStage = mode === 'distribute' ? ProductStage.DISTRIBUTION : ProductStage.RETAIL;
        
        // Call appropriate API based on mode
        let result;
        if (mode === 'distribute') {
          result = await addTraceByDistributor(token, traceNumber, 2); // 2表示分销质量等级
        } else {
          result = await addTraceByRetailer(token, traceNumber, 3); // 3表示零售质量等级
        }
        
        // Update local state
        const event: HistoryEvent = {
          id: `evt_${Date.now()}`,
          stage: newStage,
          timestamp,
          location: formData.location,
          operator: currentUser.name,
          hash: `0x${Math.random().toString(16).substring(2, 34)}`, // Generate dummy hash for UI
          details: formData.details,
          temperature: formData.temperature
        };
        
        updateProduct(formData.productId, event, newStage);
        alert('状态更新已广播至区块链！');
      }
      
      // Reset form
      setFormData({ name: '', batchNumber: '', origin: '', productId: '', location: '', details: '', temperature: '' });
    } catch (error) {
      console.error('API call failed:', error);
      alert('操作失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const getTitle = () => {
    if (mode === 'create') return '源头录入';
    if (mode === 'distribute') return '物流分销录入';
    return '终端销售录入';
  };

  const getSubtitle = () => {
    if (mode === 'create') return '生成创世区块信息，确立产品数字身份';
    if (mode === 'distribute') return '更新物流节点信息，确保冷链完整性';
    return '记录终端销售数据，完成溯源闭环';
  };

  // Filter products relevant to the current action
  const availableProducts = products.filter(p => {
    if (mode === 'distribute') return p.currentStage === ProductStage.PRODUCTION || p.currentStage === ProductStage.DISTRIBUTION;
    if (mode === 'sell') return p.currentStage === ProductStage.DISTRIBUTION || p.currentStage === ProductStage.RETAIL;
    return false;
  });

  return (
    <div className="flex justify-center items-start pt-10">
      <Card className="w-full max-w-2xl border-t-4 border-t-tech-cyan" title={getTitle()} subtitle={getSubtitle()}>
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          
          {mode === 'create' ? (
            <>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">产品名称</label>
                  <input required type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-tech-cyan focus:border-transparent outline-none transition-all" 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="例如: 烟台红富士" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">批次号</label>
                  <input required type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-tech-cyan focus:border-transparent outline-none transition-all font-mono"
                    value={formData.batchNumber} onChange={e => setFormData({...formData, batchNumber: e.target.value})} placeholder="BATCH-2023-X" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-300">原产地</label>
                <input required type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-tech-cyan focus:border-transparent outline-none transition-all"
                  value={formData.origin} onChange={e => setFormData({...formData, origin: e.target.value})} />
              </div>
            </>
          ) : (
            <div className="space-y-2">
               <label className="text-sm font-medium text-slate-300">选择产品 (ID / 名称)</label>
               <select required className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-tech-cyan outline-none text-slate-300"
                value={formData.productId} onChange={e => setFormData({...formData, productId: e.target.value})}>
                 <option value="">-- 请选择 --</option>
                 {availableProducts.map(p => (
                   <option key={p.id} value={p.id}>{p.name} ({p.batchNumber}) - 当前状态: {p.currentStage}</option>
                 ))}
               </select>
            </div>
          )}

          {/* Common Fields */}
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">当前位置/节点</label>
              <input required type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-tech-cyan outline-none transition-all"
                value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} placeholder="例如: 青岛中转仓" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-300">环境温度 (选填)</label>
              <input type="text" className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-tech-cyan outline-none transition-all"
                value={formData.temperature} onChange={e => setFormData({...formData, temperature: e.target.value})} placeholder="例如: 4°C" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300">备注详情</label>
            <textarea required rows={3} className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-3 focus:ring-2 focus:ring-tech-cyan outline-none transition-all"
              value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} placeholder="操作细节描述..." />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full bg-gradient-to-r from-tech-cyan to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-cyan-500/20 transform transition-all active:scale-[0.98] mt-4 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                <span>处理中...</span>
              </div>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                写入区块链
              </>
            )}
          </button>
        </form>
      </Card>
    </div>
  );
};