import React, { useState } from 'react';
import { Plus, Calendar, User, Building, Package, FileText, X } from 'lucide-react';

interface SizeQuantity {
  size: string;
  quantity: number;
}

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
  sizeQuantities: SizeQuantity[];
  remarks: string;
  status: string;
  createdAt: string;
}

interface ItemEntry {
  itemName: string;
  sizeQuantities: SizeQuantity[];
}

const storageUtils = {
  getIndents: (): IndentItem[] => {
    const stored = JSON.parse(localStorage.getItem('purchase_app_indents') || '[]');
    return stored;
  },
  saveIndents: (indents: IndentItem[]): void => {
    localStorage.setItem('purchase_app_indents', JSON.stringify(indents));
  },
  addIndent: (indent: IndentItem): void => {
    const indents = storageUtils.getIndents();
    indents.push(indent);
    storageUtils.saveIndents(indents);
  },
  generateIndentNumber: (): string => {
    const indents = storageUtils.getIndents();
    const year = new Date().getFullYear();
    const count = indents.length + 1;
    return `IND${year}${count.toString().padStart(4, '0')}`;
  },
  getNextSerialNumber: (): number => {
    const indents = storageUtils.getIndents();
    return indents.length + 1;
  }
};

// Changed from default export to named export
export const IndentPage: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    orderDate: new Date().toISOString().split('T')[0],
    shopName: '',
    vendorName: '',
    orderPreparedBy: '',
    orderSubmittedBy: '',
    remarks: ''
  });
  const [items, setItems] = useState<ItemEntry[]>([{ itemName: '', sizeQuantities: [] }]);
  const [indents, setIndents] = useState<IndentItem[]>(storageUtils.getIndents());

  const sizeOptions = [
    '2L', '1L', 'QRT', '700ml', '375ml', '200ml', 
    '180ml', '90ml', '60ml', '50ml', '650ml', '500ml', '330ml', '275ml'
  ];

  const shopVendorMap: Record<string, string[]> = {
    'Downtown Store': ['ABC Corp', 'XYZ Ltd', 'Global Supplies'],
    'Mall Branch': ['Metro Distributors', 'Prime Vendors', 'ABC Corp'],
    'Airport Outlet': ['Global Supplies', 'XYZ Ltd', 'Fast Traders'],
    'City Center': ['Prime Vendors', 'Metro Distributors', 'Quick Supply'],
    'Suburban Branch': ['ABC Corp', 'Fast Traders', 'Global Supplies']
  };

  const shops = Object.keys(shopVendorMap);
  
  const itemOptions = [
    'Beverages', 'Snacks', 'Water Bottles', 'Energy Drinks', 
    'Soft Drinks', 'Juice', 'Coffee', 'Tea', 'Milk Products', 'Confectionery'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    items.forEach((item, index) => {
      if (item.itemName && item.sizeQuantities.length > 0) {
        const newIndent: IndentItem = {
          id: `indent-${Date.now()}-${index}`,
          indentNumber: storageUtils.generateIndentNumber(),
          serialNumber: storageUtils.getNextSerialNumber(),
          orderDate: formData.orderDate,
          shopName: formData.shopName,
          vendorName: formData.vendorName,
          orderPreparedBy: formData.orderPreparedBy,
          orderSubmittedBy: formData.orderSubmittedBy,
          itemName: item.itemName,
          sizeQuantities: item.sizeQuantities,
          remarks: formData.remarks,
          status: 'pending',
          createdAt: new Date().toISOString()
        };
        storageUtils.addIndent(newIndent);
      }
    });
    
    setIndents(storageUtils.getIndents());
    setShowModal(false);
    setFormData({
      orderDate: new Date().toISOString().split('T')[0],
      shopName: '',
      vendorName: '',
      orderPreparedBy: '',
      orderSubmittedBy: '',
      remarks: ''
    });
    setItems([{ itemName: '', sizeQuantities: [] }]);
  };

  const handleItemChange = (index: number, field: keyof ItemEntry, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleSizeQuantityChange = (itemIndex: number, size: string, quantity: number) => {
    const newItems = [...items];
    const currentSizeQuantities = [...newItems[itemIndex].sizeQuantities];
    
    const existingIndex = currentSizeQuantities.findIndex(sq => sq.size === size);
    
    if (quantity > 0) {
      if (existingIndex >= 0) {
        currentSizeQuantities[existingIndex].quantity = quantity;
      } else {
        currentSizeQuantities.push({ size, quantity });
      }
    } else {
      if (existingIndex >= 0) {
        currentSizeQuantities.splice(existingIndex, 1);
      }
    }
    
    newItems[itemIndex].sizeQuantities = currentSizeQuantities;
    setItems(newItems);
  };

  const getSizeQuantity = (itemIndex: number, size: string): number => {
    const item = items[itemIndex];
    const sizeQuantity = item.sizeQuantities.find(sq => sq.size === size);
    return sizeQuantity ? sizeQuantity.quantity : 0;
  };

  const addItem = () => {
    setItems([...items, { itemName: '', sizeQuantities: [] }]);
  };

  const removeItem = (index: number) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const handleShopChange = (shopName: string) => {
    setFormData(prev => ({
      ...prev,
      shopName,
      vendorName: ''
    }));
  };

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Indent Management</h1>
          <p className="text-gray-600 mt-1 text-sm md:text-base">Create and manage purchase indents</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 w-full sm:w-auto justify-center"
        >
          <Plus className="h-5 w-5" />
          <span>Add Indent</span>
        </button>
      </div>

      {/* Desktop Table View */}
      <div className="hidden lg:block bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Indent Number</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shop Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prepared By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Submitted By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item & Quantities</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {indents.map((indent) => (
                <tr key={indent.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{indent.indentNumber}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(indent.orderDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.vendorName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.shopName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.orderPreparedBy}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{indent.orderSubmittedBy}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <div>
                      <div className="font-medium">{indent.itemName}</div>
                      <div className="text-xs text-gray-400 mt-1">
                        {indent.sizeQuantities?.map(sq => `${sq.size}: ${sq.quantity}`).join(', ') || 
                         (indent as any).sizes?.join(', ') || 'No sizes specified'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                      {indent.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="lg:hidden space-y-4">
        {indents.map((indent) => (
          <div key={indent.id} className="bg-white rounded-xl shadow-lg p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <div className="text-sm font-semibold text-gray-900">{indent.indentNumber}</div>
                <div className="text-xs text-gray-500">{new Date(indent.orderDate).toLocaleDateString()}</div>
              </div>
              <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                {indent.status.replace('_', ' ').toUpperCase()}
              </span>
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
                <div className="text-xs text-gray-500">Prepared By</div>
                <div className="font-medium text-gray-900">{indent.orderPreparedBy}</div>
              </div>
              <div>
                <div className="text-xs text-gray-500">Submitted By</div>
                <div className="font-medium text-gray-900">{indent.orderSubmittedBy}</div>
              </div>
            </div>
            
            <div className="border-t border-gray-200 pt-3">
              <div className="text-xs text-gray-500 mb-1">Item & Quantities</div>
              <div className="font-medium text-gray-900">{indent.itemName}</div>
              <div className="text-xs text-gray-500 mt-1">
                {indent.sizeQuantities?.map(sq => `${sq.size}: ${sq.quantity}`).join(', ') || 
                 (indent as any).sizes?.join(', ') || 'No quantities specified'}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 md:p-6 flex justify-between items-center">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900">Add New Indent</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700 p-1">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-4 md:p-6">
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="h-4 w-4 inline mr-1" />Order Date
                    </label>
                    <input type="date" value={formData.orderDate} onChange={(e) => setFormData(prev => ({ ...prev, orderDate: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" required />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Building className="h-4 w-4 inline mr-1" />Shop Name
                    </label>
                    <select value={formData.shopName} onChange={(e) => handleShopChange(e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" required>
                      <option value="">Select Shop</option>
                      {shops.map((shop) => (
                        <option key={shop} value={shop}>{shop}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Building className="h-4 w-4 inline mr-1" />Vendor Name
                    </label>
                    <select value={formData.vendorName} onChange={(e) => setFormData(prev => ({ ...prev, vendorName: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base disabled:bg-gray-100" required disabled={!formData.shopName}>
                      <option value="">Select Vendor</option>
                      {formData.shopName && shopVendorMap[formData.shopName]?.map((vendor) => (
                        <option key={vendor} value={vendor}>{vendor}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="h-4 w-4 inline mr-1" />Order Prepared By
                    </label>
                    <input type="text" value={formData.orderPreparedBy} onChange={(e) => setFormData(prev => ({ ...prev, orderPreparedBy: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" placeholder="Enter preparer name" required />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <User className="h-4 w-4 inline mr-1" />Order Submitted By
                    </label>
                    <input type="text" value={formData.orderSubmittedBy} onChange={(e) => setFormData(prev => ({ ...prev, orderSubmittedBy: e.target.value }))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" placeholder="Enter submitter name" required />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-gray-700">
                      <Package className="h-4 w-4 inline mr-1" />Items & Quantities
                    </label>
                  </div>

                  {items.map((item, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-3 md:p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-3 sm:gap-4">
                        <div className="flex-1 w-full">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Item Name</label>
                          <select value={item.itemName} onChange={(e) => handleItemChange(index, 'itemName', e.target.value)} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" required>
                            <option value="">Select Item</option>
                            {itemOptions.map((itemOption) => (
                              <option key={itemOption} value={itemOption}>{itemOption}</option>
                            ))}
                          </select>
                        </div>
                        {items.length > 1 && (
                          <button type="button" onClick={() => removeItem(index)} className="sm:mt-8 text-red-600 hover:text-red-800 text-sm font-medium">
                            Remove
                          </button>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">Sizes & Quantities</label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {sizeOptions.map((size) => (
                            <div key={size} className="border border-gray-200 rounded-lg p-3">
                              <label className="block text-xs font-medium text-gray-600 mb-1">{size}</label>
                              <input 
                                type="text" 
                                inputMode="numeric"
                                pattern="[0-9]*"
                                value={getSizeQuantity(index, size) || ''} 
                                onChange={(e) => {
                                  const value = e.target.value.replace(/[^0-9]/g, '');
                                  handleSizeQuantityChange(index, size, parseInt(value) || 0);
                                }}
                                className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="0"
                              />
                            </div>
                          ))}
                        </div>
                        {item.sizeQuantities.length > 0 && (
                          <div className="mt-3 p-2 bg-blue-50 rounded-lg">
                            <p className="text-sm text-blue-800">
                              Selected: {item.sizeQuantities.map(sq => `${sq.size}: ${sq.quantity}`).join(', ')}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Updated Add Item Button - Now at the bottom */}
                  <div className="flex justify-center pt-2">
                    <button 
                      type="button" 
                      onClick={addItem}
                      className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition-colors duration-200 w-full sm:w-auto justify-center"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Item</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <FileText className="h-4 w-4 inline mr-1" />Remarks
                  </label>
                  <textarea value={formData.remarks} onChange={(e) => setFormData(prev => ({ ...prev, remarks: e.target.value }))} rows={3} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm md:text-base" placeholder="Enter any remarks" />
                </div>

                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200 w-full sm:w-auto">
                    Cancel
                  </button>
                  <button type="button" onClick={handleSubmit} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 w-full sm:w-auto">
                    Submit Indent
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};