import React from 'react';
import { 
  FileText, 
  CheckCircle, 
  Send, 
  Package, 
  Clock, 
  TrendingUp,
  Users,
  Truck,
  DollarSign
} from 'lucide-react';

interface DashboardStats {
  totalIndents: number;
  totalApprovals: number;
  totalPOSent: number;
  totalQty: number;
  totalReceived: number;
  totalPending: number;
  vendorEfficiency: number;
  productEfficiency: number;
  transporterAmount: number;
  transporterPendingAmount: number;
}

// Mock storage for demo
const storageUtils = {
  getIndents: () => [
    { id: '1', indentNumber: 'IND20250001', itemName: 'Beverages', vendorName: 'ABC Corp', shopName: 'Downtown Store', status: 'pending', qty: '100' },
    { id: '2', indentNumber: 'IND20250002', itemName: 'Snacks', vendorName: 'XYZ Ltd', shopName: 'Mall Branch', status: 'approved', qty: '150' },
    { id: '3', indentNumber: 'IND20250003', itemName: 'Water', vendorName: 'Global Supplies', shopName: 'Airport Outlet', status: 'po_generated', qty: '200' },
    { id: '4', indentNumber: 'IND20250004', itemName: 'Energy Drinks', vendorName: 'Prime Vendors', shopName: 'City Center', status: 'lifting', qty: '75' },
    { id: '5', indentNumber: 'IND20250005', itemName: 'Soft Drinks', vendorName: 'Metro Distributors', shopName: 'Suburban Branch', status: 'received', qty: '120' }
  ]
};

export const Dashboard: React.FC = () => {
  const indents = storageUtils.getIndents();
  
  const stats: DashboardStats = {
    totalIndents: indents.length,
    totalApprovals: indents.filter(i => i.status !== 'pending').length,
    totalPOSent: indents.filter(i => ['po_generated', 'lifting', 'received'].includes(i.status)).length,
    totalQty: indents.reduce((sum, i) => sum + (parseInt(i.qty || '0') || 0), 0),
    totalReceived: indents.filter(i => i.status === 'received').length,
    totalPending: indents.filter(i => i.status === 'pending').length,
    vendorEfficiency: 85,
    productEfficiency: 92,
    transporterAmount: 125000,
    transporterPendingAmount: 35000
  };

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: React.ElementType;
    color: string;
    bgColor: string;
    change?: string;
  }> = ({ title, value, icon: Icon, color, bgColor, change }) => (
    <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs md:text-sm font-medium text-gray-600 truncate">{title}</p>
          <p className="text-xl md:text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <p className="text-xs md:text-sm text-green-600 mt-1">
              <TrendingUp className="h-3 w-3 md:h-4 md:w-4 inline mr-1" />
              {change}
            </p>
          )}
        </div>
        <div className={`p-2 md:p-3 rounded-full ${bgColor} flex-shrink-0 ml-2`}>
          <Icon className={`h-6 w-6 md:h-8 md:w-8 ${color}`} />
        </div>
      </div>
    </div>
  );

  const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white rounded-xl shadow-lg p-4 md:p-6">
      <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      {children}
    </div>
  );

  const ProgressBar: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => (
    <div className="mb-4">
      <div className="flex justify-between text-xs md:text-sm font-medium text-gray-700 mb-1">
        <span>{label}</span>
        <span>{value}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className={`h-2 rounded-full ${color}`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="p-4 md:p-6 space-y-4 md:space-y-6 pb-20 md:pb-6">
      <div className="mb-4 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm md:text-base text-gray-600 mt-1">Purchase management overview</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <StatCard
          title="Total Indents"
          value={stats.totalIndents}
          icon={FileText}
          color="text-blue-600"
          bgColor="bg-blue-100"
          change="+12%"
        />
        <StatCard
          title="Approvals"
          value={stats.totalApprovals}
          icon={CheckCircle}
          color="text-green-600"
          bgColor="bg-green-100"
          change="+8%"
        />
        <StatCard
          title="PO Sent"
          value={stats.totalPOSent}
          icon={Send}
          color="text-purple-600"
          bgColor="bg-purple-100"
          change="+15%"
        />
        <StatCard
          title="Received"
          value={stats.totalReceived}
          icon={Package}
          color="text-emerald-600"
          bgColor="bg-emerald-100"
          change="+10%"
        />
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
        <StatCard
          title="Total Quantity"
          value={stats.totalQty.toLocaleString()}
          icon={Package}
          color="text-orange-600"
          bgColor="bg-orange-100"
        />
        <StatCard
          title="Pending Items"
          value={stats.totalPending}
          icon={Clock}
          color="text-red-600"
          bgColor="bg-red-100"
        />
        <StatCard
          title="Transporter Amount"
          value={`₹${stats.transporterAmount.toLocaleString()}`}
          icon={DollarSign}
          color="text-indigo-600"
          bgColor="bg-indigo-100"
        />
        <StatCard
          title="Pending Amount"
          value={`₹${stats.transporterPendingAmount.toLocaleString()}`}
          icon={Truck}
          color="text-yellow-600"
          bgColor="bg-yellow-100"
        />
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <ChartCard title="Efficiency Metrics">
          <div className="space-y-4">
            <ProgressBar 
              label="Vendor Efficiency" 
              value={stats.vendorEfficiency} 
              color="bg-blue-600" 
            />
            <ProgressBar 
              label="Product Efficiency" 
              value={stats.productEfficiency} 
              color="bg-green-600" 
            />
            <ProgressBar 
              label="Overall Performance" 
              value={88} 
              color="bg-purple-600" 
            />
          </div>
        </ChartCard>

        <ChartCard title="Status Distribution">
          <div className="space-y-2 md:space-y-3">
            {[
              { status: 'Pending', count: indents.filter(i => i.status === 'pending').length, color: 'bg-red-500' },
              { status: 'Approved', count: indents.filter(i => i.status === 'approved').length, color: 'bg-green-500' },
              { status: 'PO Generated', count: indents.filter(i => i.status === 'po_generated').length, color: 'bg-blue-500' },
              { status: 'In Transit', count: indents.filter(i => i.status === 'lifting').length, color: 'bg-yellow-500' },
              { status: 'Received', count: indents.filter(i => i.status === 'received').length, color: 'bg-emerald-500' },
            ].map((item) => (
              <div key={item.status} className="flex items-center justify-between p-2 md:p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-2 md:space-x-3">
                  <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full ${item.color}`} />
                  <span className="text-xs md:text-sm font-medium text-gray-700">{item.status}</span>
                </div>
                <span className="text-sm md:text-base font-bold text-gray-900">{item.count}</span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-lg p-4 md:p-6">
        <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-3 md:mb-4">Recent Activity</h3>
        <div className="space-y-2 md:space-y-3">
          {indents.slice(0, 5).map((indent) => (
            <div key={indent.id} className="flex items-center space-x-3 md:space-x-4 p-2 md:p-3 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full ${
                  indent.status === 'received' ? 'bg-green-500' :
                  indent.status === 'lifting' ? 'bg-yellow-500' :
                  indent.status === 'po_generated' ? 'bg-blue-500' :
                  indent.status === 'approved' ? 'bg-green-400' : 'bg-red-500'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs md:text-sm font-medium text-gray-900 truncate">
                  {indent.indentNumber} - {indent.itemName}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {indent.vendorName} • {indent.shopName}
                </p>
              </div>
              <div className="flex-shrink-0">
                <span className={`px-1.5 md:px-2 py-0.5 md:py-1 text-xs font-medium rounded-full ${
                  indent.status === 'received' ? 'bg-green-100 text-green-800' :
                  indent.status === 'lifting' ? 'bg-yellow-100 text-yellow-800' :
                  indent.status === 'po_generated' ? 'bg-blue-100 text-blue-800' :
                  indent.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {indent.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};