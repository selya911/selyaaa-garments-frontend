import { useState, useEffect } from 'react';
import axios from 'axios';
import { PlusIcon, PencilSquareIcon, TrashIcon, XMarkIcon, CubeIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../../context/AuthContext';
import { formatINR } from '../../utils/currency';

const fallbackImage = 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=600';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [variants, setVariants] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);

  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [showVariantModal, setShowVariantModal] = useState(false);
  const { API_BASE_URL, adminAuth } = useAuth();

  // Form State - Product
  const [pId, setPId] = useState('');
  const [pName, setPName] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCat, setPCat] = useState('');
  const [pImageFile, setPImageFile] = useState(null);
  const [pImagePreview, setPImagePreview] = useState('');

  // Form State - Variant
  const [vId, setVId] = useState('');
  const [vSize, setVSize] = useState('');
  const [vColor, setVColor] = useState('');
  const [vPrice, setVPrice] = useState('');
  const [vStock, setVStock] = useState('');
  const [vSku, setVSku] = useState('');
  const [vImageFile, setVImageFile] = useState(null);
  const [vImagePreview, setVImagePreview] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [API_BASE_URL]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE_URL}/products`);
      setProducts(data.products || data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchVariants = async (productId) => {
    try {
      const { data } = await axios.get(`${API_BASE_URL}/variants/product/${productId}`);
      setVariants(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectProduct = (product) => {
    if (selectedProduct?._id === product._id) {
      setSelectedProduct(null);
      setVariants([]);
    } else {
      setSelectedProduct(product);
      fetchVariants(product._id);
    }
  };

  const getAuthConfig = () => ({
    headers: { Authorization: `Bearer ${adminAuth?.token}` },
  });

  const resetProductForm = () => {
    setPId('');
    setPName('');
    setPDesc('');
    setPCat('');
    setPImageFile(null);
    setPImagePreview('');
  };

  const openEditProductModal = (product) => {
    setPId(product._id);
    setPName(product.name);
    setPDesc(product.description);
    setPCat(product.category);
    setPImageFile(null);
    setPImagePreview(product.imageUrl || '');
    setShowProductModal(true);
  };

  useEffect(() => {
    if (!pImageFile) {
      return undefined;
    }

    const objectUrl = URL.createObjectURL(pImageFile);
    setPImagePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [pImageFile]);

  useEffect(() => {
    if (!vImageFile) {
      return undefined;
    }

    const objectUrl = URL.createObjectURL(vImageFile);
    setVImagePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [vImageFile]);

  // --- Product CRUD ---
  const saveProduct = async (e) => {
    e.preventDefault();
    try {
      setSavingProduct(true);
      const formData = new FormData();
      formData.append('name', pName);
      formData.append('description', pDesc);
      formData.append('category', pCat);
      if (pImageFile) {
        formData.append('image', pImageFile);
      }

      let response;
      if (pId) {
        response = await axios.put(`${API_BASE_URL}/products/${pId}`, formData, getAuthConfig());
      } else {
        response = await axios.post(`${API_BASE_URL}/products`, formData, getAuthConfig());
      }

      const updatedProduct = response.data;
      setShowProductModal(false);
      resetProductForm();
      await fetchProducts();

      if (selectedProduct?._id === updatedProduct._id) {
        setSelectedProduct(updatedProduct);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving product');
    } finally {
      setSavingProduct(false);
    }
  };

  const deleteProduct = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure? This will delete all variants too.')) return;
    try {
      await axios.delete(`${API_BASE_URL}/products/${id}`, getAuthConfig());
      fetchProducts();
      if (selectedProduct?._id === id) {
        setSelectedProduct(null);
        setVariants([]);
      }
    } catch (err) {
      alert('Error deleting product');
    }
  };

  // --- Variant CRUD ---
  const saveVariant = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      payload.append('size', vSize);
      payload.append('color', vColor);
      payload.append('price', Number(vPrice));
      payload.append('stock', Math.max(10, Number(vStock)));
      payload.append('sku', vSku);
      payload.append('product', selectedProduct._id);
      if (vImageFile) {
        payload.append('image', vImageFile);
      }

      if (vId) {
        await axios.put(`${API_BASE_URL}/variants/${vId}`, payload, getAuthConfig());
      } else {
        await axios.post(`${API_BASE_URL}/variants`, payload, getAuthConfig());
      }
      setShowVariantModal(false);
      fetchVariants(selectedProduct._id);
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving variant');
    }
  };

  const deleteVariant = async (id) => {
    if (!window.confirm('Are you sure you want to delete this variant?')) return;
    try {
      await axios.delete(`${API_BASE_URL}/variants/${id}`, getAuthConfig());
      fetchVariants(selectedProduct._id);
    } catch (err) {
      alert('Error deleting variant');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Products Catalog</h2>
        <button 
          onClick={() => {
            resetProductForm();
            setShowProductModal(true);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="h-5 w-5" /> New Product
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products List (Left Sidebar) */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col h-[700px]">
          <div className="p-4 border-b border-gray-200 bg-gray-50 rounded-t-xl">
            <h3 className="font-semibold text-gray-700">All Products ({products.length})</h3>
          </div>
          <div className="overflow-y-auto flex-1 p-2 space-y-2">
            {loading ? <div className="text-center p-4">Loading...</div> : 
              products.map(p => (
                <div 
                  key={p._id} 
                  onClick={() => handleSelectProduct(p)}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors flex justify-between items-center group
                    ${selectedProduct?._id === p._id ? 'border-primary-500 bg-primary-50' : 'border-transparent hover:bg-gray-50'}`
                  }
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={p.imageUrl || fallbackImage}
                      alt={p.name}
                      className="h-12 w-12 rounded-lg object-cover border border-[#f1d9e6] bg-[#fff6fa]"
                    />
                  <div className="truncate pr-2">
                    <p className={`font-medium truncate ${selectedProduct?._id === p._id ? 'text-primary-700' : 'text-gray-900'}`}>{p.name}</p>
                    <p className="text-xs text-gray-500">{p.category}</p>
                  </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditProductModal(p);
                      }}
                      className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-md"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={(e) => deleteProduct(e, p._id)}
                      className="p-1.5 text-red-600 hover:bg-red-100 rounded-md"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Variants List (Right Main Area) */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 h-[700px] flex flex-col">
          {selectedProduct ? (
            <>
              <div className="p-5 border-b border-gray-200 flex justify-between items-center bg-gray-50 rounded-t-xl">
                <div className="flex items-center gap-4">
                  <img
                    src={selectedProduct.imageUrl || fallbackImage}
                    alt={selectedProduct.name}
                    className="h-20 w-20 rounded-2xl object-cover border border-[#f1d9e6] bg-[#fff6fa]"
                  />
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedProduct.name}</h3>
                    <p className="text-sm text-gray-500">{selectedProduct.description}</p>
                    <button
                      type="button"
                      onClick={() => openEditProductModal(selectedProduct)}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#f1d9e6] bg-white px-3 py-2 text-sm font-semibold text-[#c91473] transition hover:border-[#eb1d8b] hover:bg-[#fff4fa]"
                    >
                      <PencilSquareIcon className="h-4 w-4" />
                      Edit Product Details & Image
                    </button>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setVId(''); setVSize(''); setVColor(''); setVPrice(''); setVStock(''); setVSku(''); setVImageFile(null); setVImagePreview('');
                    setShowVariantModal(true);
                  }}
                  className="btn-primary flex items-center gap-2 whitespace-nowrap"
                >
                  <PlusIcon className="h-4 w-4" /> Add Variant
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-5">
                {variants.length === 0 ? (
                  <div className="text-center py-10 text-gray-500 border-2 border-dashed border-gray-200 rounded-xl">
                    No variants added yet. Add sizes and types to start selling this product.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {variants.map(v => (
                      <div key={v._id} className="border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow bg-white relative group">
                        <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              setVId(v._id); setVSize(v.size); setVColor(v.color); setVPrice(v.price); setVStock(v.stock); setVSku(v.sku); setVImageFile(null); setVImagePreview(v.imageUrl || '');
                              setShowVariantModal(true);
                            }}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <PencilSquareIcon className="h-5 w-5" />
                          </button>
                          <button onClick={() => deleteVariant(v._id)} className="text-red-600 hover:text-red-800">
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-3 mb-3">
                          <img
                            src={v.imageUrl || selectedProduct.imageUrl || fallbackImage}
                            alt={v.sku}
                            className="h-14 w-14 rounded-xl object-cover border border-[#f1d9e6] bg-[#fff6fa]"
                          />
                          <div className="flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-[#f1d9e6] bg-[#fff0f7] px-3 text-center text-xs font-bold text-[#c91473]">
                            {v.size}
                          </div>
                          <div>
                            <p className="font-bold text-gray-900">{formatINR(v.price)}</p>
                            <p className="text-xs text-gray-500 font-mono">SKU: {v.sku}</p>
                          </div>
                        </div>
                        <div className="flex justify-between items-center mt-4">
                          <span className="text-sm font-medium text-gray-600">Type: {v.color}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${v.stock > 10 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {v.stock > 10 ? 'In stock' : 'Limited stock'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 flex-col">
              <CubeIcon className="h-16 w-16 mb-4 text-gray-300" />
              <p className="text-lg">Select a product to view and manage variants</p>
            </div>
          )}
        </div>
      </div>

      {/* Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900">{pId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => { setShowProductModal(false); resetProductForm(); }} className="text-gray-400 hover:text-gray-600">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={saveProduct} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Product Image</label>
                <div className="mt-2 flex items-start gap-4">
                  <img
                    src={pImagePreview || fallbackImage}
                    alt={pName || 'Product preview'}
                    className="h-24 w-24 rounded-xl object-cover border border-[#f1d9e6] bg-[#fff6fa]"
                  />
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPImageFile(e.target.files?.[0] || null)}
                      className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Upload a product image. It will be stored in Cloudinary and reused after deployment.
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Product Name</label>
                <input required type="text" value={pName} onChange={e => setPName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <input required type="text" placeholder="e.g. Bras, Panties, Sets" value={pCat} onChange={e => setPCat(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea required rows="3" value={pDesc} onChange={e => setPDesc(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => { setShowProductModal(false); resetProductForm(); }} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" disabled={savingProduct} className="flex-1 btn-primary disabled:opacity-60">
                  {savingProduct ? 'Uploading...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Variant Modal */}
      {showVariantModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in-up">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="text-lg font-bold text-gray-900">
                {vId ? 'Edit Variant' : `Add Variant to ${selectedProduct?.name}`}
              </h3>
              <button onClick={() => setShowVariantModal(false)} className="text-gray-400 hover:text-gray-600">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>
            <form onSubmit={saveVariant} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Variant Image</label>
                <div className="mt-2 flex items-start gap-4">
                  <img
                    src={vImagePreview || selectedProduct?.imageUrl || fallbackImage}
                    alt={vSku || 'Variant preview'}
                    className="h-24 w-24 rounded-xl object-cover border border-[#f1d9e6] bg-[#fff6fa]"
                  />
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setVImageFile(e.target.files?.[0] || null)}
                      className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Upload a separate flat-lay image for this size or color variant.
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Size</label>
                  <input required type="text" placeholder="e.g. 32B, M, L" value={vSize} onChange={e => setVSize(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Type</label>
                  <input required type="text" placeholder="e.g. Interlock - Sleeveless + Shorts" value={vColor} onChange={e => setVColor(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Price (INR)</label>
                  <input required type="number" step="0.01" min="0" value={vPrice} onChange={e => setVPrice(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Stock Quantity</label>
                  <input required type="number" min="10" value={vStock} onChange={e => setVStock(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
                  <p className="mt-1 text-xs text-gray-500">Minimum stock per item is 10.</p>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700">SKU (Unique Identifier)</label>
                  <input required type="text" placeholder="e.g. P1-RED-M" value={vSku} onChange={e => setVSku(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 border p-2 focus:ring-primary-500 focus:border-primary-500" />
                </div>
              </div>
              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setShowVariantModal(false)} className="flex-1 btn-secondary">Cancel</button>
                <button type="submit" className="flex-1 btn-primary">Save Variant</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
