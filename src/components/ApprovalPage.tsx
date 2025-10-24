import React, { useState } from 'react';
import { Eye, CheckCircle, XCircle, X } from 'lucide-react';

interface IndentItem {
  id: string;
  indentNumber: string;
  serialNumber: number;
  orderDate: string;
  vendorName: string;
  shopName: string;
  orderPreparedBy: string;
  orderSubmittedBy: string;
  itemName: string;
  sizes: string[];
  remarks: string;
  status: string;
  createdAt: string;
  approvalStatus?: string;
  quantities?: Record<string, string>;
}

const storageUtils = {
  getIndents: (): IndentItem[] => {
    const indents = localStorage.getItem('purchase_app_indents');
    return indents ? JSON.parse(indents) : [];
  },
  updateIndent: (indentId: string, updates: Partial<IndentItem>): void => {
    const indents = storageUtils.getIndents();
    const index = indents.findIndex(indent => indent.id === indentId);
    if (index !== -1) {
      indents[index] = { ...indents[index], ...updates };
      localStorage.setItem('purchase_app_indents', JSON.stringify(indents));
    }
  }
};

export const ApprovalPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [showModal, setShowModal] = useState(false);
  const [selectedIndent, setSelectedIndent] = useState<IndentItem | null>(null);
  const [approvalStatus, setApprovalStatus] = useState<'approved' | 'rejected'>('approved');
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  const [indents, setIndents] = useState<IndentItem[]>(storageUtils.getIndents());

  const pendingIndents = indents.filter(i => i.status === 'pending');
  const historyIndents = indents.filter(i => i.status !== 'pending');

  const handleApproval = (indent: IndentItem) => {
    setSelectedIndent(indent);
    setApprovalStatus('approved');
    
    // Initialize quantities for each size
    const initialQuantities: Record<string, string> = {};
    indent.sizes.forEach(size => {
      initialQuantities[size] = indent.quantities?.[size] || '0';
    });
    setQuantities(initialQuantities);
    setShowModal(true);
  };

  const handleQuantityChange = (size: string, value: string) => {
    setQuantities(prev => ({
      ...prev,
      [size]: value
    }));
  };

  const handleSubmitApproval = () => {
    if (selectedIndent) {
      const newStatus = approvalStatus === 'approved' ? 'approved' : 'rejected';
      storageUtils.updateIndent(selectedIndent.id, {
        status: newStatus,
        approvalStatus,
        quantities: approvalStatus === 'approved' ? quantities : undefined
      });
      setIndents(storageUtils.getIndents());
      setShowModal(false);
      setSelectedIndent(null);
      setQuantities({});
    }
  };

  return (
    <div className="p-4 md:p-6 pb-20 md:pb-6">
      <div className="mb-4 md:mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Approval Management</h1>
        <p className="text-sm md:text-base text-gray-600 mt-1">Review and approve purchase indents</p>
      </div>

      {/* Tabs */}
      <div className="mb-4 md:mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-4 md:space-x-8">
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'pending'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending ({pendingIndents.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'history'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              History ({historyIndents.length})
            </button>
          </nav>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden lg:block bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Indent Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shop Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prepared By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item & Sizes</th>
                {activeTab === 'history' && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(activeTab === 'pending' ? pendingIndents : historyIndents).map((indent) => (
                <tr key={indent.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {activeTab === 'pending' ? (
                      <button
                        onClick={() => handleApproval(indent)}
                        className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Review</span>
                      </button>
                    ) : (
                      <span className="text-sm text-gray-500">Completed</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{indent.indentNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(indent.orderDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.vendorName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.shopName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.orderPreparedBy}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.orderSubmittedBy}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <div>
                      <div className="font-medium">{indent.itemName}</div>
                      <div className="text-xs text-gray-400">{indent.sizes.join(', ')}</div>
                    </div>
                  </td>
                  {activeTab === 'history' && (
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        indent.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {indent.status.toUpperCase()}
                      </span>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(activeTab === 'pending' ? pendingIndents : historyIndents).length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No {activeTab === 'pending' ? 'pending' : 'history'} items found</p>
          </div>
        )}
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden space-y-4">
        {(activeTab === 'pending' ? pendingIndents : historyIndents).map((indent) => (
          <div key={indent.id} className="bg-white rounded-xl shadow-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="text-sm font-semibold text-gray-900">{indent.indentNumber}</div>
                <div className="text-xs text-gray-500">{new Date(indent.orderDate).toLocaleDateString()}</div>
              </div>
              {activeTab === 'history' && (
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                  indent.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {indent.status.toUpperCase()}
                </span>
              )}
            </div>
            
            <div className="space-y-2 text-sm mb-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Vendor:</span>
                <span className="font-medium text-gray-900">{indent.vendorName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shop:</span>
                <span className="font-medium text-gray-900">{indent.shopName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Prepared By:</span>
                <span className="font-medium text-gray-900">{indent.orderPreparedBy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Submitted By:</span>
                <span className="font-medium text-gray-900">{indent.orderSubmittedBy}</span>
              </div>
            </div>
            
            <div className="border-t border-gray-200 pt-3 mb-3">
              <div className="text-xs text-gray-500 mb-1">Item & Sizes</div>
              <div className="font-medium text-gray-900">{indent.itemName}</div>
              <div className="text-xs text-gray-500 mt-1">{indent.sizes.join(', ')}</div>
            </div>

            {activeTab === 'pending' && (
              <button
                onClick={() => handleApproval(indent)}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                <Eye className="h-4 w-4" />
                <span>Review</span>
              </button>
            )}
          </div>
        ))}
        {(activeTab === 'pending' ? pendingIndents : historyIndents).length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-gray-500">No {activeTab === 'pending' ? 'pending' : 'history'} items found</p>
          </div>
        )}
      </div>

      {/* Approval Modal */}
      {showModal && selectedIndent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 md:p-6 flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">Review Indent</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-4 md:p-6">
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Indent Number</label>
                    <input
                      type="text"
                      value={selectedIndent.indentNumber}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Order Date</label>
                    <input
                      type="date"
                      value={selectedIndent.orderDate}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Vendor Name</label>
                    <input
                      type="text"
                      value={selectedIndent.vendorName}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Shop Name</label>
                    <input
                      type="text"
                      value={selectedIndent.shopName}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-sm"
                    />
                  </div>
                </div>

                {/* Quantities Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Item: {selectedIndent.itemName}
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {selectedIndent.sizes.map((size) => (
                      <div key={size}>
                        <label className="block text-xs font-medium text-gray-600 mb-1">{size}</label>
                        <input
                          type="number"
                          value={quantities[size] || '0'}
                          onChange={(e) => handleQuantityChange(size, e.target.value)}
                          className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          min="0"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Manager Backoffice Status</label>
                  <div className="space-y-2">
                    <label className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        value="approved"
                        checked={approvalStatus === 'approved'}
                        onChange={(e) => setApprovalStatus(e.target.value as 'approved' | 'rejected')}
                        className="mr-3"
                      />
                      <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                      <span className="text-green-700">Approved</span>
                    </label>
                    <label className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
                      <input
                        type="radio"
                        value="rejected"
                        checked={approvalStatus === 'rejected'}
                        onChange={(e) => setApprovalStatus(e.target.value as 'approved' | 'rejected')}
                        className="mr-3"
                      />
                      <XCircle className="h-5 w-5 text-red-600 mr-2" />
                      <span className="text-red-700">Rejected</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse md:flex-row justify-end gap-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedIndent(null);
                  }}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitApproval}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Submit Approval
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};