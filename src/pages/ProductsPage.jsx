import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import CategoryGrid from '../components/CategoryGrid';
import { buildStorefrontCatalog, fetchDetailedProducts } from '../utils/catalog';

const ProductsPage = () => {
  const { API_BASE_URL } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const products = await fetchDetailedProducts(API_BASE_URL);
        const catalog = buildStorefrontCatalog(products);
        setCategories(catalog.categories);
      } catch (error) {
        console.error('Error fetching products', error);
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, [API_BASE_URL]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-[#eb1d8b]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-12 rounded-[2rem] border border-[#f1d9e6] bg-white p-8 shadow-[0_16px_38px_rgba(63,64,65,0.06)]">
        <h1 className="text-3xl font-black text-[#38393a]">Shop Categories</h1>
        <p className="mt-3 text-[#666769]">Start with a category, then drill into the exact type you want.</p>
      </div>
      <CategoryGrid categories={categories} />
    </div>
  );
};

export default ProductsPage;
