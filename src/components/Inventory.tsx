import React, { useState, useEffect } from 'react';
import { 
  Package, 
  AlertCircle, 
  ArrowDown, 
  ArrowUp, 
  Plus, 
  MoreHorizontal,
  Layers,
  Zap,
  Battery,
  Sun,
  Workflow,
  X,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchInventory, addInventoryItem } from '../services/api';

interface Product {
  id: string | number;
  item_name: string;
  category: string;
  quantity: number;
  min_stock: number;
  price: number;
  unit: string;
}

export default function Inventory() {
  const [inventory, setInventory] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    category: 'Panels' as const,
    quantity: 0,
    minStock: 10,
    price: 0,
    unit: 'pcs'
  });

  const loadInventory = async () => {
    try {
      setLoading(true);
      const data = await fetchInventory();
      setInventory(data);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const itemData = {
        item_name: newProduct.name,
        category: newProduct.category,
        quantity: newProduct.quantity,
        price: newProduct.price,
        unit: newProduct.unit,
        min_stock: newProduct.minStock
      };
      
      const savedItem = await addInventoryItem(itemData);
      setInventory([savedItem, ...inventory]);
      setIsModalOpen(false);
      setNewProduct({ name: '', category: 'Panels', quantity: 0, minStock: 10, price: 0, unit: 'pcs' });
    } catch (err) {
      console.error('Failed to save product:', err);
      alert('Failed to sync with SQL database. Please check connection.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-2xl text-blue-600">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Total Items</p>
              <h3 className="text-2xl font-bold text-gray-900">{inventory.length} Units</h3>
            </div>
          </div>
          <button className="p-2 hover:bg-gray-50 rounded-xl text-gray-400 transition-all"><MoreHorizontal className="w-5 h-5" /></button>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-red-50 p-3 rounded-2xl text-red-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-gray-500 text-sm font-medium">Low Stock Alerts</p>
              <h3 className="text-2xl font-bold text-gray-900">{inventory.filter(i => i.stock < i.minStock).length} Products</h3>
            </div>
          </div>
          <button className="px-4 py-2 bg-red-50 text-red-700 text-xs font-bold rounded-xl hover:bg-red-100 transition-all">View List</button>
        </div>

        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-orange-500 p-6 rounded-3xl shadow-lg shadow-orange-500/20 flex items-center justify-between text-white text-left group"
        >
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-3 rounded-2xl text-white group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6" />
            </div>
            <div>
              <p className="text-white/70 text-sm font-medium">Inventory Tracking</p>
              <h3 className="text-2xl font-bold">Inward Stock</h3>
            </div>
          </div>
          <div className="bg-white/10 hover:bg-white/20 p-2 rounded-xl transition-all">
            <ArrowDown className="w-6 h-6" />
          </div>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-white border border-gray-100 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h3 className="text-lg font-bold text-gray-900">Product Catalog</h3>
          <div className="flex gap-2">
            {['All', 'Panel', 'Inverter', 'Battery', 'BOS'].map(cat => (
              <button 
                key={cat} 
                className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-all"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
             <div className="p-20 flex flex-col items-center justify-center gap-4">
               <Loader2 className="w-10 h-10 text-orange-500 animate-spin" />
               <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Syncing Catalog...</p>
             </div>
          ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-bottom border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Product Name</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Current Stock</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Price (Unit)</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/30 transition-all group">
                  <td className="px-6 py-5">
                    <div>
                      <p className="font-bold text-gray-900">{item.item_name}</p>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-gray-100 text-gray-500">
                        {item.category === 'Panels' && <Sun className="w-3.5 h-3.5" />}
                        {item.category === 'Inverters' && <Zap className="w-3.5 h-3.5" />}
                        {item.category === 'Battery' && <Battery className="w-3.5 h-3.5" />}
                        {item.category === 'BOS' && <Workflow className="w-3.5 h-3.5" />}
                      </div>
                      <span className="text-sm font-medium text-gray-600">{item.category}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`text-sm font-bold ${item.quantity < item.min_stock ? 'text-red-500' : 'text-gray-900'}`}>
                      {item.quantity} {item.unit}
                    </span>
                    <p className="text-[10px] text-gray-400 uppercase font-black mt-0.5">Min: {item.min_stock}</p>
                  </td>
                  <td className="px-6 py-5">
                    <p className="text-sm font-bold text-gray-900">₹{item.price?.toLocaleString()}</p>
                    <p className="text-[10px] text-gray-400 font-black uppercase">per {item.unit}</p>
                  </td>
                  <td className="px-6 py-5">
                    <div className={`w-2 h-2 rounded-full ${item.quantity < item.min_stock ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]'}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          )}
        </div>
      </div>

      {/* Add Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900">Add Inventory</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <form onSubmit={handleAddProduct} className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Product Name</label>
                    <input 
                      required
                      value={newProduct.name}
                      onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                      type="text" 
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                      placeholder="e.g. Tata 550W Panel"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Category</label>
                      <select 
                        value={newProduct.category}
                        onChange={e => setNewProduct({...newProduct, category: e.target.value as any})}
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium appearance-none"
                      >
                        <option value="Panels">Panels</option>
                        <option value="Inverters">Inverters</option>
                        <option value="Battery">Battery</option>
                        <option value="BOS">BOS / Component</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Unit Type</label>
                      <input 
                        required
                        value={newProduct.unit}
                        onChange={e => setNewProduct({...newProduct, unit: e.target.value})}
                        type="text" 
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                        placeholder="pcs, meters, etc."
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Stock Quantity</label>
                      <input 
                        required
                        value={newProduct.quantity}
                        onChange={e => setNewProduct({...newProduct, quantity: parseInt(e.target.value) || 0})}
                        type="number" 
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Unit Price (₹)</label>
                      <input 
                        required
                        value={newProduct.price}
                        onChange={e => setNewProduct({...newProduct, price: parseInt(e.target.value) || 0})}
                        type="number" 
                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-orange-500/20 transition-all font-medium" 
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 text-gray-500 font-bold hover:bg-gray-50 rounded-2xl">Cancel</button>
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="flex-1 py-4 bg-gray-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                    {saving ? 'Syncing...' : 'Save Product'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
