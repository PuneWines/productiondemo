import React, { useState } from 'react';
import { Package, CheckCircle, XCircle, FileText } from 'lucide-react';
import { IndentItem } from '../types';
import { storageUtils } from '../utils/storage';

export const CrossCheckPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [showModal, setShowModal] = useState(false);
  const [selectedIndent, setSelectedIndent] = useState<IndentItem | null>(null);
  const [receiveData, setReceiveData] = useState({
    receiveStatus: 'All Okay' as 'All Okay' | 'Not Okay',
    receivedQty: '',
    receiveRemarks: ''
  });
  const [indents, setIndents] = useState<IndentItem[]>(storageUtils.getIndents());

  const pendingIndents = indents.filter(i => i.status === 'lifting');
  const historyIndents = indents.filter(i => i.status === 'received');

  const handleCrossCheck = (indent: IndentItem) => {
    setSelectedIndent(indent);
    setReceiveData({
      receiveStatus: 'All Okay',
      receivedQty: indent.qty || '',
      receiveRemarks: ''
    });
    setShowModal(true);
  };

  const handleSubmitReceive = () => {
    if (selectedIndent && receiveData.receivedQty.trim()) {
      storageUtils.updateIndent(selectedIndent.id, {
        status: 'received',
        ...receiveData
      });
      setIndents(storageUtils.getIndents());
      setShowModal(false);
      setSelectedIndent(null);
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
          Item & Sizes
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Transporter
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Transport Details
        </th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
          Driver & Vehicle
        </th>
        {activeTab === 'history' && (
          <>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Receive Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Received Qty
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Remarks
            </th>
          </>
        )}
      </tr>
    </thead>
  );

  const TableRow: React.FC<{ indent: IndentItem }> = ({ indent }) => (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        {activeTab === 'pending' ? (
          <button
            onClick={() => handleCrossCheck(indent)}
            className="flex items-center space-x-1 bg-purple-600 text-white px-3 py-1 rounded-lg hover:bg-purple-700 transition-colors duration-200 text-sm"
          >
            <Package className="h-4 w-4" />
            <span>Receive</span>
          </button>
        ) : (
          <span className="text-sm text-gray-500">Received</span>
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
      <td className="px-6 py-4 text-sm text-gray-500">
        <div>
          <div className="font-medium">{indent.itemName}</div>
          <div className="text-xs text-gray-400">
            {indent.sizes.join(', ')}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {indent.transporterName}
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        <div>
          <div className="text-xs">TC: {indent.transportCopy}</div>
          <div className="text-xs">Qty: {indent.qty}</div>
          <div className="text-xs">BC: {indent.billCopy}</div>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        <div>
          <div className="font-medium">{indent.driverName}</div>
          <div className="text-xs">{indent.driverWhatsapp}</div>
          <div className="text-xs">{indent.vehicleNo}</div>
        </div>
      </td>
      {activeTab === 'history' && (
        <>
          <td className="px-6 py-4 whitespace-nowrap">
            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
              indent.receiveStatus === 'All Okay' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {indent.receiveStatus}
            </span>
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {indent.receivedQty}
          </td>
          <td className="px-6 py-4 text-sm text-gray-500">
            {indent.receiveRemarks}
          </td>
        </>
      )}
    </tr>
  );

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Cross Check & Receive</h1>
        <p className="text-gray-600 mt-1">Cross check and receive shipped items</p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'pending'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending ({pendingIndents.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'history'
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              History ({historyIndents.length})
            </button>
          </nav>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <TableHeader />
            <tbody className="bg-white divide-y divide-gray-200">
              {(activeTab === 'pending' ? pendingIndents : historyIndents).map((indent) => (
                <TableRow key={indent.id} indent={indent} />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-4 sm:hidden">
        {(activeTab === 'pending' ? pendingIndents : historyIndents).map((indent) => (
          <div key={indent.id} className="bg-white rounded-xl shadow p-4 space-y-3">
            <div className="flex justify-between items-center">
              <span className="font-semibold text-gray-900">{indent.indentNumber}</span>
              {activeTab === 'pending' ? (
                <button
                  onClick={() => handleCrossCheck(indent)}
                  className="flex items-center space-x-1 bg-purple-600 text-white px-3 py-1 rounded-lg hover:bg-purple-700 transition-colors duration-200 text-sm"
                >
                  <Package className="h-4 w-4" />
                  <span>Receive</span>
                </button>
              ) : (
                <span className="text-sm text-green-600">Received</span>
              )}
            </div>

            <div className="text-sm text-gray-600">
              <p><span className="font-medium">Order Date:</span> {new Date(indent.orderDate).toLocaleDateString()}</p>
              <p><span className="font-medium">Vendor:</span> {indent.vendorName}</p>
              <p><span className="font-medium">Shop:</span> {indent.shopName}</p>
              <p><span className="font-medium">Item:</span> {indent.itemName} ({indent.sizes.join(', ')})</p>
              <p><span className="font-medium">Transporter:</span> {indent.transporterName}</p>
              <p><span className="font-medium">Driver:</span> {indent.driverName} ({indent.vehicleNo})</p>
            </div>

            {activeTab === 'history' && (
              <div className="pt-2 border-t">
                <p>
                  <span className="font-medium">Status:</span>{" "}
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    indent.receiveStatus === 'All Okay' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {indent.receiveStatus}
                  </span>
                </p>
                <p><span className="font-medium">Received Qty:</span> {indent.receivedQty}</p>
                <p><span className="font-medium">Remarks:</span> {indent.receiveRemarks || "-"}</p>
              </div>
            )}
          </div>
        ))}

        {(activeTab === 'pending' ? pendingIndents : historyIndents).length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No {activeTab === 'pending' ? 'pending' : 'received'} items found
          </div>
        )}
      </div>

      {/* Receive Modal */}
      {showModal && selectedIndent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Cross Check & Receive</h2>
              
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-4">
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
                    <label className="block text-sm font-medium text-gray-700">Expected Qty</label>
                    <input
                      type="text"
                      value={selectedIndent.qty || ''}
                      readOnly
                      className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Receive Status *
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="All Okay"
                        checked={receiveData.receiveStatus === 'All Okay'}
                        onChange={(e) => setReceiveData(prev => ({ 
                          ...prev, 
                          receiveStatus: e.target.value as 'All Okay' | 'Not Okay' 
                        }))}
                        className="mr-3"
                      />
                      <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                      <span className="text-green-700">All Okay</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="Not Okay"
                        checked={receiveData.receiveStatus === 'Not Okay'}
                        onChange={(e) => setReceiveData(prev => ({ 
                          ...prev, 
                          receiveStatus: e.target.value as 'All Okay' | 'Not Okay' 
                        }))}
                        className="mr-3"
                      />
                      <XCircle className="h-5 w-5 text-red-600 mr-2" />
                      <span className="text-red-700">Not Okay</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Received Qty *
                  </label>
                  <input
                    type="number"
                    value={receiveData.receivedQty}
                    onChange={(e) => setReceiveData(prev => ({ ...prev, receivedQty: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter received quantity"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FileText className="h-4 w-4 inline mr-1" />
                    Remarks
                  </label>
                  <textarea
                    value={receiveData.receiveRemarks}
                    onChange={(e) => setReceiveData(prev => ({ ...prev, receiveRemarks: e.target.value }))}
                    rows={3}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Enter any remarks about the received items"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3">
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
                  onClick={handleSubmitReceive}
                  disabled={!receiveData.receivedQty.trim()}
                  className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Submit Receive
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
