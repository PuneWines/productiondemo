import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { IndentPage } from './components/IndentPage';
import { ApprovalPage } from './components/ApprovalPage';
import { PurchaseOrderPage } from './components/PurchaseOrderPage';
import { GetLiftingPage } from './components/GetLiftingPage';
import { CrossCheckPage } from './components/CrossCheckPage';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { User } from './types';
import { storageUtils } from './utils/storage';
import { initializeDummyData } from './utils/dummyData';

function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Initialize dummy data on first load
    initializeDummyData();
    
    // Check for existing user session
    const user = storageUtils.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    }
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    storageUtils.clearCurrentUser();
    setCurrentUser(null);
    setCurrentPage('dashboard');
    setSidebarOpen(false);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'indent':
        return <IndentPage />;
      case 'approval':
        return <ApprovalPage />;
      case 'purchase-order':
        return <PurchaseOrderPage />;
      case 'get-lifting':
        return <GetLiftingPage />;
      case 'cross-check':
        return <CrossCheckPage />;
      default:
        return <Dashboard />;
    }
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Hamburger Menu Button - Only visible on mobile */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded-lg shadow-lg hover:bg-slate-800 transition-colors"
        aria-label="Toggle menu"
      >
        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar */}
      <Sidebar 
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onLogout={handleLogout}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      
      {/* Main Content */}
      <div className="flex-1 lg:ml-64 flex flex-col">
        <main className="flex-1 pb-16">
          <div className="pt-16 lg:pt-0">
            {renderPage()}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App;