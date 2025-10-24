import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  CheckCircle, 
  Send, 
  Truck, 
  Package,
  LogOut,
  User
} from 'lucide-react';
import { storageUtils } from '../utils/storage';

interface SidebarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
  onLogout: () => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentPage, 
  onPageChange, 
  onLogout, 
  isOpen = false, 
  onClose 
}) => {
  const user = storageUtils.getCurrentUser();
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'indent', label: 'Indent', icon: FileText },
    { id: 'approval', label: 'Approval', icon: CheckCircle },
    { id: 'purchase-order', label: 'Generate & Send PO', icon: Send },
    { id: 'get-lifting', label: 'Get Lifting', icon: Truck },
    { id: 'cross-check', label: 'Cross Check & Receive', icon: Package },
  ];

  const handleMenuClick = (page: string) => {
    onPageChange(page);
    if (onClose) {
      onClose(); // Close sidebar on mobile after selection
    }
  };

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full w-64 bg-slate-900 text-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Package className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Purchase App</h1>
              <p className="text-sm text-slate-300">Management System</p>
            </div>
          </div>
        </div>

        <div className="p-4 h-[calc(100%-180px)] overflow-y-auto">
          <div className="flex items-center space-x-3 bg-slate-800 p-3 rounded-lg mb-6">
            <div className="bg-green-600 p-2 rounded-full">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium">{user?.username}</p>
              <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
            </div>
          </div>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleMenuClick(item.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                    currentPage === item.id
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700 bg-slate-900">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 p-3 rounded-lg bg-red-600 hover:bg-red-700 transition-colors duration-200"
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};