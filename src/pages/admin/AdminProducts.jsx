import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import api from '../../services/api';
import Loader from '../../components/ui/Loader';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import ImageUpload from '../../components/admin/ImageUpload'; // NEW
import { 
  Search, Plus, Edit, Trash2, Image as ImageIcon, 
  AlertTriangle, X, Settings
} from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [teams, setTeams] = useState([]);
  const [leagues, setLeagues] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [productModalMode, setProductModalMode] = useState('add');
  const [currentProductId, setCurrentProductId] = useState(null);
  const [productFormData, setProductFormData] = useState({
    name: '', price: '', images: [], description: '', team: '', category: 'Men', type: 'Home', countInStock: 0,
  });
  const [savingProduct, setSavingProduct] = useState(false);

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [teamFormData, setTeamFormData] = useState({ name: '', image: '', league: '' });
  const [savingTeam, setSavingTeam] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [productsRes, teamsRes, leaguesRes] = await Promise.all([
        api.get('/products'),
        api.get('/teams'),
        api.get('/leagues')
      ]);
      setProducts(productsRes.data);
      setTeams(teamsRes.data);
      setLeagues(leaguesRes.data);
    } catch (err) {
      setError("Failed to load data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!searchTerm) {
      setFilteredProducts(products);
    } else {
      const lower = searchTerm.toLowerCase();
      const filtered = products.filter(p => 
        p.name.toLowerCase().includes(lower) || 
        (p.team?.name && p.team.name.toLowerCase().includes(lower))
      );
      setFilteredProducts(filtered);
    }
  }, [searchTerm, products]);

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Are you sure? This will permanently delete the product.")) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p._id !== id));
    } catch (err) {
      alert("Failed to delete product.");
    }
  };

  const openAddProductModal = () => {
    setProductModalMode('add');
    setProductFormData({
      name: '', price: '', images: [], description: '', 
      team: teams.length > 0 ? teams[0]._id : '', 
      category: 'Men', type: 'Home', countInStock: 10,
    });
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (product) => {
    setProductModalMode('edit');
    setCurrentProductId(product._id);
    setProductFormData({
      name: product.name,
      price: product.price,
      images: Array.isArray(product.images) ? product.images : [product.images || product.image],
      description: product.description,
      team: product.team?._id || product.team,
      category: product.category || 'Men',
      type: product.type || 'Home',
      countInStock: product.countInStock,
    });
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    
    if (!productFormData.images || productFormData.images.length === 0) {
      alert("Please add at least one image.");
      return;
    }

    setSavingProduct(true);
    try {
      if (productModalMode === 'add') {
        const { data } = await api.post('/products', productFormData);
        setProducts([...products, data]);
        alert("Product Created!");
      } else {
        const { data } = await api.put(`/products/${currentProductId}`, productFormData);
        setProducts(prev => prev.map(p => p._id === currentProductId ? data : p));
        alert("Product Updated!");
      }
      setIsProductModalOpen(false);
    } catch (err) {
      alert(`Failed to ${productModalMode} product.`);
    } finally {
      setSavingProduct(false);
    }
  };

  const openTeamModal = () => {
    setTeamFormData({ name: '', image: '', league: leagues.length > 0 ? leagues[0]._id : '' });
    setIsTeamModalOpen(true);
  };

  const handleTeamSubmit = async (e) => {
    e.preventDefault();
    setSavingTeam(true);
    try {
        const { data } = await api.post('/teams', teamFormData);
        setTeams([...teams, data]);
        setProductFormData(prev => ({ ...prev, team: data._id }));
        setIsTeamModalOpen(false);
        alert("Team Created Successfully!");
    } catch (err) {
        alert("Failed to create team.");
    } finally {
        setSavingTeam(false);
    }
  };

  if (loading) return <AdminLayout><div className="h-[50vh] flex items-center justify-center"><Loader /></div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-oswald font-bold uppercase italic text-white mb-1">Products</h1>
          <p className="text-gray-400 text-sm">Manage inventory, prices, and details</p>
        </div>
        <Button variant="primary" onClick={openAddProductModal} className="flex items-center gap-2">
          <Plus size={18} /> Add New Product
        </Button>
      </div>

      <div className="bg-white/5 border border-white/10 p-4 rounded-sm mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <Input 
            placeholder="Search products by name or team..." 
            className="pl-10 bg-black/50 border-white/10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white/5 border border-white/10 rounded-sm overflow-hidden min-h-[400px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-black/40 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
              <tr>
                <th className="p-4">Image</th>
                <th className="p-4">Name</th>
                <th className="p-4">Team</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm text-gray-300">
              {filteredProducts.map((product) => {
                const firstImage = Array.isArray(product.images) ? product.images[0] : product.image;
                return (
                  <tr key={product._id} className="hover:bg-white/5 transition-colors group">
                    <td className="p-4">
                      <div className="w-12 h-12 bg-black border border-white/10 rounded-sm p-1 relative">
                        <img src={firstImage} alt="" className="w-full h-full object-contain" />
                        {Array.isArray(product.images) && product.images.length > 1 && (
                          <span className="absolute -top-1 -right-1 bg-white text-black text-[8px] font-bold px-1 rounded-full">
                            +{product.images.length - 1}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 font-bold text-white">
                      {product.name}
                      <span className="block text-[10px] text-gray-500 font-normal uppercase">{product.type} Kit</span>
                    </td>
                    <td className="p-4 text-xs uppercase tracking-wide">
                      {product.team?.name || 'No Team'}
                    </td>
                    <td className="p-4 font-mono text-green-400">
                      ${product.price}
                    </td>
                    <td className="p-4">
                      {product.countInStock > 0 ? (
                        <div className={`flex items-center gap-2 text-xs font-bold ${product.countInStock < 10 ? 'text-yellow-500' : 'text-gray-400'}`}>
                          {product.countInStock < 10 && <AlertTriangle size={12} />}
                          {product.countInStock} Left
                        </div>
                      ) : (
                        <span className="text-xs text-red-500 font-bold uppercase bg-red-500/10 px-2 py-1 rounded">Out of Stock</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => openEditProductModal(product)}
                          className="p-2 hover:bg-white text-gray-400 hover:text-black transition-colors rounded-full"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(product._id)}
                          className="p-2 hover:bg-red-500 text-gray-400 hover:text-white transition-colors rounded-full"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRODUCT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111] border border-white/20 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-sm flex flex-col">
            
            <div className="p-6 border-b border-white/10 flex justify-between items-start bg-[#0a0a0a]">
              <h2 className="text-xl font-oswald font-bold uppercase italic text-white">
                {productModalMode === 'add' ? 'Add New Product' : 'Edit Product'}
              </h2>
              <button onClick={() => setIsProductModalOpen(false)} className="text-gray-500 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-6 space-y-6">
              
              {/* IMAGE UPLOAD - NEW COMPONENT */}
              <ImageUpload
                type="product"
                multiple={true}
                value={productFormData.images}
                onChange={(images) => setProductFormData({...productFormData, images})}
                label="Product Images"
                required={true}
              />

              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Product Name</label>
                  <Input 
                    name="name" 
                    value={productFormData.name} 
                    onChange={(e) => setProductFormData({...productFormData, name: e.target.value})} 
                    required 
                  />
                </div>

                <div className="col-span-1">
                  <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-bold uppercase text-gray-400">Team</label>
                      <button 
                        type="button" 
                        onClick={openTeamModal}
                        className="text-[10px] text-blue-400 hover:text-blue-300 uppercase font-bold flex items-center gap-1"
                      >
                         <Plus size={10} /> Add New
                      </button>
                  </div>
                  <select 
                    name="team" 
                    value={productFormData.team} 
                    onChange={(e) => setProductFormData({...productFormData, team: e.target.value})}
                    className="w-full bg-transparent border border-white/20 text-white text-sm p-3 rounded-sm focus:border-white outline-none"
                    required
                  >
                    <option value="" disabled>Select Team</option>
                    {teams.map(t => (
                      <option key={t._id} value={t._id} className="bg-black">{t.name}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Kit Type</label>
                  <select 
                    name="type" 
                    value={productFormData.type} 
                    onChange={(e) => setProductFormData({...productFormData, type: e.target.value})}
                    className="w-full bg-transparent border border-white/20 text-white text-sm p-3 rounded-sm focus:border-white outline-none"
                  >
                    <option value="Home" className="bg-black">Home</option>
                    <option value="Away" className="bg-black">Away</option>
                    <option value="Third" className="bg-black">Third</option>
                  </select>
                </div>

                <div className="col-span-1">
                  <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Price ($)</label>
                  <Input type="number" name="price" value={productFormData.price} onChange={(e) => setProductFormData({...productFormData, price: e.target.value})} required />
                </div>

                <div className="col-span-1">
                  <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Stock</label>
                  <Input type="number" name="countInStock" value={productFormData.countInStock} onChange={(e) => setProductFormData({...productFormData, countInStock: e.target.value})} required />
                </div>
                
                <div className="col-span-2">
                  <label className="text-xs font-bold uppercase text-gray-400 mb-1 block">Description</label>
                  <textarea 
                    name="description" rows="4" value={productFormData.description} onChange={(e) => setProductFormData({...productFormData, description: e.target.value})}
                    className="w-full bg-transparent border border-white/20 text-white text-sm p-3 rounded-sm focus:border-white outline-none resize-none"
                  ></textarea>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <Button variant="outline" type="button" onClick={() => setIsProductModalOpen(false)}>Cancel</Button>
                <Button variant="primary" type="submit" disabled={savingProduct}>
                  {savingProduct ? 'Saving...' : 'Save Product'}
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* TEAM MODAL */}
      {isTeamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="bg-[#1a1a1a] border border-white/30 w-full max-w-md p-6 rounded-sm shadow-2xl">
            <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
               <h2 className="text-lg font-oswald font-bold uppercase text-white">Create New Team</h2>
               <button onClick={() => setIsTeamModalOpen(false)}><X size={20} className="text-gray-500 hover:text-white" /></button>
            </div>
            
            <form onSubmit={handleTeamSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase text-gray-400">Team Name</label>
                  <Input 
                    placeholder="e.g. AC Milan"
                    value={teamFormData.name}
                    onChange={(e) => setTeamFormData({...teamFormData, name: e.target.value})}
                    required
                  />
                </div>
                
                {/* IMAGE UPLOAD FOR TEAM */}
                <ImageUpload
                  type="team"
                  multiple={false}
                  value={teamFormData.image}
                  onChange={(image) => setTeamFormData({...teamFormData, image})}
                  label="Team Logo"
                  required={true}
                />
                
                <div>
                   <label className="text-xs font-bold uppercase text-gray-400">League</label>
                   <select 
                      value={teamFormData.league}
                      onChange={(e) => setTeamFormData({...teamFormData, league: e.target.value})}
                      className="w-full bg-black border border-white/20 text-white text-sm p-3 rounded-sm focus:border-white outline-none"
                      required
                   >
                      <option value="" disabled>Select League</option>
                      {leagues.map(l => (
                        <option key={l._id} value={l._id}>{l.name}</option>
                      ))}
                   </select>
                   <p className="text-[10px] text-gray-500 mt-1">If the league is missing, go to Settings to add it first.</p>
                </div>

                <div className="pt-4 flex justify-end gap-3">
                    <Button variant="outline" type="button" onClick={() => setIsTeamModalOpen(false)}>Cancel</Button>
                    <Button variant="primary" type="submit" disabled={savingTeam}>
                        {savingTeam ? 'Creating...' : 'Create Team'}
                    </Button>
                </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminProducts;