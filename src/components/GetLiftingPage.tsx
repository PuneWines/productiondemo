import React, { useState } from 'react';
import { Package, CheckCircle, X, Upload, User, Phone, Truck } from 'lucide-react';
import { IndentItem } from '../types';
import { storageUtils } from '../utils/storage';

interface LiftingFormData {
  transportCopy: File | null;
  qty: string;
  billCopy: File | null;
  driverName: string;
  driverWhatsapp: string;
  vehicleNo: string;
}

export const GetLiftingPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  const [showModal, setShowModal] = useState(false);
  const [selectedIndent, setSelectedIndent] = useState<IndentItem | null>(null);
  const [formData, setFormData] = useState<LiftingFormData>({
    transportCopy: null,
    qty: '',
    billCopy: null,
    driverName: '',
    driverWhatsapp: '',
    vehicleNo: ''
  });
  const [indents, setIndents] = useState<IndentItem[]>(storageUtils.getIndents());

  const pendingIndents = indents.filter(i => i.status === 'po_generated');
  const historyIndents = indents.filter(i => i.status === 'lifting');

  const handleOpenLiftingModal = (indent: IndentItem) => {
    setSelectedIndent(indent);
    setFormData({
      transportCopy: null,
      qty: '',
      billCopy: null,
      driverName: '',
      driverWhatsapp: '',
      vehicleNo: ''
    });
    setShowModal(true);
  };

  const handleFileChange = (field: 'transportCopy' | 'billCopy', file: File | null) => {
    setFormData(prev => ({ ...prev, [field]: file }));
  };

  const handleSubmitLifting = () => {
    if (selectedIndent && formData.qty && formData.driverName && formData.driverWhatsapp && formData.vehicleNo) {
      storageUtils.updateIndent(selectedIndent.id, {
        status: 'lifting',
        liftingData: {
          transportCopy: formData.transportCopy?.name || '',
          qty: formData.qty,
          billCopy: formData.billCopy?.name || '',
          driverName: formData.driverName,
          driverWhatsapp: formData.driverWhatsapp,
          vehicleNo: formData.vehicleNo,
          liftingCompletedAt: new Date().toISOString()
        }
      });
      setIndents(storageUtils.getIndents());
      setShowModal(false);
      setSelectedIndent(null);
    }
  };

  const TableHeader = () => (
    <thead className="bg-gray-50">
      <tr>
        {activeTab === 'pending' && (
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
        )}
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Indent Number</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Date</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor Name</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shop Name</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transporter Name</th>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item & Sizes</th>
        {activeTab === 'history' && (
          <>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">QTY</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver Name</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver WhatsApp</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle No</th>
          </>
        )}
      </tr>
    </thead>
  );

  const TableRow: React.FC<{ indent: IndentItem }> = ({ indent }) => (
    <tr className="hover:bg-gray-50">
      {activeTab === 'pending' && (
        <td className="px-6 py-4 whitespace-nowrap">
          <button
            onClick={() => handleOpenLiftingModal(indent)}
            className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1 rounded-lg hover:bg-blue-700 transition-colors duration-200 text-sm"
          >
            <Truck className="h-4 w-4" />
            <span>Start Lifting</span>
          </button>
        </td>
      )}
      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{indent.indentNumber}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(indent.orderDate).toLocaleDateString()}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.vendorName}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.shopName}</td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.transporterName || '-'}</td>
      <td className="px-6 py-4 text-sm text-gray-500">
        <div>
          <div className="font-medium">{indent.itemName}</div>
          <div className="text-xs text-gray-400">
            {indent.sizeQuantities?.map(sq => `${sq.size}: ${sq.quantity}`).join(', ') || (indent as any).sizes?.join(', ') || '-'}
          </div>
        </div>
      </td>
      {activeTab === 'history' && (
        <>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {(indent as any).liftingData?.qty || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {(indent as any).liftingData?.driverName || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {(indent as any).liftingData?.driverWhatsapp || '-'}
          </td>
          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
            {(indent as any).liftingData?.vehicleNo || '-'}
          </td>
        </>
      )}
    </tr>
  );

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Get Lifting</h1>
        <p className="text-gray-600 mt-1 text-sm md:text-base">Manage lifting process for purchase orders</p>
      </div>

      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button onClick={() => setActiveTab('pending')} className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${activeTab === 'pending' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <div className="flex items-center space-x-2">
                <Package className="h-4 w-4" />
                <span>Pending ({pendingIndents.length})</span>
              </div>
            </button>
            <button onClick={() => setActiveTab('history')} className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${activeTab === 'history' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4" />
                <span>History ({historyIndents.length})</span>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-xl shadow-lg overflow-hidden">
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
        {(activeTab === 'pending' ? pendingIndents : historyIndents).length === 0 && (
          <div className="text-center py-12">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">
              {activeTab === 'pending' ? 'No purchase orders ready for lifting' : 'No lifting history found'}
            </p>
          </div>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-4">
        {(activeTab === 'pending' ? pendingIndents : historyIndents).map((indent) => (
          <div key={indent.id} className="bg-white rounded-xl shadow-lg p-4 space-y-3">
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="text-sm font-semibold text-gray-900">{indent.indentNumber}</div>
                <div className="text-xs text-gray-500">{new Date(indent.orderDate).toLocaleDateString()}</div>
              </div>
              {activeTab === 'pending' && (
                <button onClick={() => handleOpenLiftingModal(indent)} className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 text-sm">
                  <Truck className="h-4 w-4" />
                  <span>Start</span>
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-gray-500">Vendor</div>
                <div className="font-medium text-gray-900">{indent.vendorName}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Shop</div>
                <div className="font-medium text-gray-900">{indent.shopName}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Transporter</div>
                <div className="font-medium text-gray-900">{indent.transporterName || '-'}</div>
              </div>
            </div>
            <div className="border-t border-gray-200 pt-3">
              <div className="text-xs text-gray-500 mb-1">Item & Sizes</div>
              <div className="font-medium text-gray-900">{indent.itemName}</div>
              <div className="text-xs text-gray-500 mt-1">
                {indent.sizeQuantities?.map(sq => `${sq.size}: ${sq.quantity}`).join(', ') || (indent as any).sizes?.join(', ') || '-'}
              </div>
            </div>
            {activeTab === 'history' && (indent as any).liftingData && (
              <div className="border-t border-gray-200 pt-3 space-y-2">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-xs text-gray-500">QTY</div>
                    <div className="font-medium text-gray-900">{(indent as any).liftingData.qty}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Vehicle No</div>
                    <div className="font-medium text-gray-900">{(indent as any).liftingData.vehicleNo}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Driver Name</div>
                    <div className="font-medium text-gray-900">{(indent as any).liftingData.driverName}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">Driver WhatsApp</div>
                    <div className="font-medium text-gray-900">{(indent as any).liftingData.driverWhatsapp}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lifting Modal */}
      {showModal && selectedIndent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 md:p-6 flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">Start Lifting</h2>
              <button onClick={() => { setShowModal(false); setSelectedIndent(null); }} className="text-gray-500 hover:text-gray-700 p-1">
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="p-4 md:p-6">
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Indent Number</label>
                    <input type="text" value={selectedIndent.indentNumber} readOnly className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-sm md:text-base" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Transporter</label>
                    <input type="text" value={selectedIndent.transporterName || '-'} readOnly className="mt-1 w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-sm md:text-base" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Upload className="h-4 w-4 inline mr-1" />Transport Copy
                  </label>
                  <input type="file" onChange={(e) => handleFileChange('transportCopy', e.target.files?.[0] || null)} className="w-full p-3 border border-gray-300 rounded-lg text-sm md:text-base" accept="image/*,.pdf" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">QTY *</label>
                  <input type="number" value={formData.qty} onChange={(e) => setFormData(prev => ({ ...prev, qty: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" placeholder="Enter quantity" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Upload className="h-4 w-4 inline mr-1" />Bill Copy
                  </label>
                  <input type="file" onChange={(e) => handleFileChange('billCopy', e.target.files?.[0] || null)} className="w-full p-3 border border-gray-300 rounded-lg text-sm md:text-base" accept="image/*,.pdf" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <User className="h-4 w-4 inline mr-1" />Driver Name *
                  </label>
                  <input type="text" value={formData.driverName} onChange={(e) => setFormData(prev => ({ ...prev, driverName: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" placeholder="Enter driver name" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Phone className="h-4 w-4 inline mr-1" />Driver WhatsApp No. *
                  </label>
                  <input type="tel" value={formData.driverWhatsapp} onChange={(e) => setFormData(prev => ({ ...prev, driverWhatsapp: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" placeholder="Enter WhatsApp number" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Truck className="h-4 w-4 inline mr-1" />Vehicle No. *
                  </label>
                  <input type="text" value={formData.vehicleNo} onChange={(e) => setFormData(prev => ({ ...prev, vehicleNo: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" placeholder="Enter vehicle number" required />
                </div>
              </div>
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
                <button onClick={() => { setShowModal(false); setSelectedIndent(null); }} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 w-full sm:w-auto">Cancel</button>
                <button onClick={handleSubmitLifting} disabled={!formData.qty || !formData.driverName || !formData.driverWhatsapp || !formData.vehicleNo} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto">Submit</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};