import React, { useState } from 'react';
import { Send, Truck } from 'lucide-react';
import { IndentItem } from '../types';
import { storageUtils } from '../utils/storage';

export const PurchaseOrderPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [showModal, setShowModal] = useState(false);
  const [selectedIndent, setSelectedIndent] = useState<IndentItem | null>(null);
  const [transporterName, setTransporterName] = useState('');
  const [indents, setIndents] = useState<IndentItem[]>(storageUtils.getIndents());

  const pendingIndents = indents.filter(i => i.status === 'approved');
  const historyIndents = indents.filter(i => ['po_generated', 'lifting', 'received'].includes(i.status));

  const handleGeneratePO = (indent: IndentItem) => {
    setSelectedIndent(indent);
    setTransporterName('');
    setShowModal(true);
  };

  const handleSubmitPO = () => {
    if (selectedIndent && transporterName.trim()) {
      storageUtils.updateIndent(selectedIndent.id, {
        status: 'po_generated',
        transporterName: transporterName.trim()
      });
      setIndents(storageUtils.getIndents());
      setShowModal(false);
      setSelectedIndent(null);
      setTransporterName('');
    }
  };

  const TableHeader = () => (
    <thead className="bg-gray-50">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Action
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Indent Number
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Order Date
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Vendor Name
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Shop Name
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Prepared By
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Submitted By
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Item & Sizes
        </th>
        {activeTab === 'history' && (
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Transporter Name
          </th>
        )}
      </tr>
    </thead>
  );

  const TableRow: React.FC<{ indent: IndentItem }> = ({ indent }) => (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        {activeTab === 'pending' ? (
          <button
            onClick={() => handleGeneratePO(indent)}
            className="flex items-center space-x-1 bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition-colors duration-200 text-sm"
          >
            <Send className="h-4 w-4" />
            <span>Generate PO</span>
          </button>
        ) : (
          <span className="text-sm text-gray-500">PO Generated</span>
        )}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
        {indent.indentNumber}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {new Date(indent.orderDate).toLocaleDateString()}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {indent.vendorName}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {indent.shopName}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {indent.orderPreparedBy}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {indent.orderSubmittedBy}
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        <div>
          <div className="font-medium">{indent.itemName}</div>
          <div className="text-xs text-gray-400">
            {indent.sizes.join(', ')}
          </div>
        </div>
      </td>
      {activeTab === 'history' && (
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {indent.transporterName || '-'}
        </td>
      )}
    </tr>
  );

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Generate & Send Purchase Order</h1>
        <p className="text-sm md:text-base text-gray-600 mt-1">Generate purchase orders for approved indents</p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-4 md:space-x-8">
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'pending'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending ({pendingIndents.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'history'
                  ? 'border-green-500 text-green-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              History ({historyIndents.length})
            </button>
          </nav>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <TableHeader />
            <tbody className="bg-white divide-y divide-gray-200">
              {(activeTab === 'pending' ? pendingIndents : historyIndents).map((indent) => (
                <TableRow key={indent.id} indent={indent} />
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-gray-200">
          {(activeTab === 'pending' ? pendingIndents : historyIndents).map((indent) => (
            <div key={indent.id} className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-gray-900">{indent.indentNumber}</div>
                  <div className="text-sm text-gray-500">{new Date(indent.orderDate).toLocaleDateString()}</div>
                </div>
                {activeTab === 'pending' ? (
                  <button
                    onClick={() => handleGeneratePO(indent)}
                    className="flex items-center space-x-1 bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition-colors duration-200 text-sm"
                  >
                    <Send className="h-3 w-3" />
                    <span>Generate PO</span>
                  </button>
                ) : (
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">PO Generated</span>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <div className="text-gray-500 text-xs">Vendor</div>
                  <div className="text-gray-900">{indent.vendorName}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">Shop</div>
                  <div className="text-gray-900">{indent.shopName}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">Prepared By</div>
                  <div className="text-gray-900">{indent.orderPreparedBy}</div>
                </div>
                <div>
                  <div className="text-gray-500 text-xs">Submitted By</div>
                  <div className="text-gray-900">{indent.orderSubmittedBy}</div>
                </div>
              </div>

              <div>
                <div className="text-gray-500 text-xs mb-1">Item & Sizes</div>
                <div className="font-medium text-gray-900">{indent.itemName}</div>
                <div className="text-xs text-gray-400">{indent.sizes.join(', ')}</div>
              </div>

              {activeTab === 'history' && indent.transporterName && (
                <div>
                  <div className="text-gray-500 text-xs">Transporter</div>
                  <div className="text-gray-900">{indent.transporterName}</div>
                </div>
              )}
            </div>
          ))}
        </div>
        
        {(activeTab === 'pending' ? pendingIndents : historyIndents).length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No {activeTab === 'pending' ? 'approved indents' : 'purchase orders'} found</p>
          </div>
        )}
      </div>

      {/* Generate PO Modal */}
      {showModal && selectedIndent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4 md:mb-6">Generate Purchase Order</h2>
              
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Indent Number</label>
                    <input
                      type="text"
                      value={selectedIndent.indentNumber}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Order Date</label>
                    <input
                      type="date"
                      value={selectedIndent.orderDate}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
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
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Shop Name</label>
                    <input
                      type="text"
                      value={selectedIndent.shopName}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Truck className="h-4 w-4 inline mr-1" />
                    Transporter Name *
                  </label>
                  <input
                    type="text"
                    value={transporterName}
                    onChange={(e) => setTransporterName(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter transporter name"
                    required
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse md:flex-row justify-end gap-3">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedIndent(null);
                    setTransporterName('');
                  }}
                  className="w-full md:w-auto px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitPO}
                  disabled={!transporterName.trim()}
                  className="w-full md:w-auto px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Generate & Send PO
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};