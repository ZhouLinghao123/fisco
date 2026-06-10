import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Nav } from './components/Nav';
import { Dashboard } from './views/Dashboard';
import { FormView } from './views/FormViews';
import { Traceability } from './views/Traceability';
import { Profile } from './views/Profile';
import { Login } from './views/Login';
import { Product, User, UserRole, NavItem, HistoryEvent, ProductStage } from './types';
import { getFoods } from './services/api';



// Icons
const Icons = {
  Dashboard: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>,
  Create: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
  Truck: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17a2 2 0 11-4 0 2 2 0 014 0zM19 17a2 2 0 11-4 0 2 2 0 014 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 001 1h1M5 17a2 2 0 012-2h5a2 2 0 012 2m0 0a2 2 0 01-2 2H7a2 2 0 01-2-2z" /></svg>,
  Cart: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
  Search: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
  User: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
};

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: '系统概览', icon: Icons.Dashboard, allowedRoles: [UserRole.PRODUCER, UserRole.DISTRIBUTOR, UserRole.RETAILER] },
  { id: 'produce', label: '食品录入', icon: Icons.Create, allowedRoles: [UserRole.PRODUCER] },
  { id: 'distribute', label: '分销物流', icon: Icons.Truck, allowedRoles: [UserRole.DISTRIBUTOR] },
  { id: 'sell', label: '终端出售', icon: Icons.Cart, allowedRoles: [UserRole.RETAILER] },
  { id: 'trace', label: '溯源查询', icon: Icons.Search, allowedRoles: [UserRole.PRODUCER, UserRole.DISTRIBUTOR, UserRole.RETAILER] },
  { id: 'profile', label: '个人信息', icon: Icons.User, allowedRoles: [UserRole.PRODUCER, UserRole.DISTRIBUTOR, UserRole.RETAILER] },
];

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [token, setToken] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  // Check if user is logged in (from localStorage or other storage)
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Handle login
  const handleLogin = (user: User, token: string) => {
    setCurrentUser(user);
    setToken(token);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  };

  // Handle logout
  const handleLogout = () => {
    setCurrentUser(null);
    setToken('');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // Fetch products from API when user is logged in and token changes
  useEffect(() => {
    if (!token) return;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        const fetchedProducts = await getFoods(token);
        setProducts(fetchedProducts);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        // If API fails, fall back to mock data for demo purposes
        setProducts([
          {
            id: 'prod_9821',
            name: '有机红富士苹果',
            batchNumber: 'AP-2023-001',
            origin: '烟台栖霞种植基地',
            currentStage: ProductStage.RETAIL,
            imageUrl: 'https://picsum.photos/400/300?random=1',
            history: [
              {
                id: 'evt_1',
                stage: ProductStage.PRODUCTION,
                timestamp: '2023-10-12 08:30:00',
                location: '烟台栖霞基地',
                operator: '李农艺师',
                hash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random() * 16).toString(16)).join(''),
                details: '采摘完成，质检合格，农药残留检测通过。',
                temperature: '15°C'
              }
            ]
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [token]);


  // Helper to update product state (simulating blockchain append)
  const handleAddProduct = (newProduct: Product) => {
    setProducts(prev => [newProduct, ...prev]);
    setActiveTab('trace');
  };

  const handleUpdateProduct = (id: string, event: HistoryEvent, newStage: ProductStage) => {
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          currentStage: newStage,
          history: [...p.history, event]
        };
      }
      return p;
    }));
    setActiveTab('trace');
  };

  const handleSwitchUser = (role: UserRole) => {
    setCurrentUser(prev => ({
      ...prev,
      role: role,
      name: role === UserRole.PRODUCER ? '张伟 (生产者)' : role === UserRole.DISTRIBUTOR ? '顺丰冷链 (分销商)' : '盒马鲜生 (零售商)'
    }));
    // Reset to dashboard when role changes to avoid accessing unauthorized pages
    setActiveTab('dashboard');
  };

  const renderContent = () => {
    if (loading) {
      return <div className="flex justify-center items-center h-screen text-white">加载中...</div>;
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard products={products} />;
      case 'produce':
        return <FormView 
          currentUser={currentUser!} 
          addProduct={handleAddProduct} 
          updateProduct={handleUpdateProduct} 
          products={products} 
          mode="create" 
          token={token} 
        />;
      case 'distribute':
        return <FormView 
          currentUser={currentUser!} 
          addProduct={handleAddProduct} 
          updateProduct={handleUpdateProduct} 
          products={products} 
          mode="distribute" 
          token={token} 
        />;
      case 'sell':
        return <FormView 
          currentUser={currentUser!} 
          addProduct={handleAddProduct} 
          updateProduct={handleUpdateProduct} 
          products={products} 
          mode="sell" 
          token={token} 
        />;
      case 'trace':
        return <Traceability products={products} token={token} />;
      case 'profile':
        return <Profile user={currentUser!} onSwitchUser={handleSwitchUser} onLogout={handleLogout} />;
      default:
        return <Dashboard products={products} />;
    }
  };

  // If user is not logged in, show login page
  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <Layout 
      sidebar={
        <Nav 
          currentUser={currentUser} 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          items={NAV_ITEMS} 
        />
      }
    >
      {renderContent()}
    </Layout>
  );
}

export default App;