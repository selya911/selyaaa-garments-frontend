import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import HeroSection from '../components/home/HeroSection';
import BrandFeatures from '../components/home/BrandFeatures';
import CategorySection from '../components/home/CategorySection';
import BrandStorySection from '../components/home/BrandStorySection';
import { buildStorefrontCatalog, fetchDetailedProducts } from '../utils/catalog';

const fallbackCategories = [
  {
    slug: 'kids-wear',
    title: 'Kids Wear',
    description: 'Soft essentials for little ones',
    image: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=900',
    accent: 'from-[#ffe6f1] via-[#fff4f8] to-[#f5f0ff]',
    startingPrice: 53,
    itemCount: 6,
  },
  {
    slug: 'women-slips',
    title: 'Women Slips',
    description: 'Comfortable everyday camisoles',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=900',
    accent: 'from-[#fff1e7] via-[#fff8f3] to-[#f7f2ee]',
    startingPrice: 50,
    itemCount: 2,
  },
];

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { API_BASE_URL } = useAuth();

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const products = await fetchDetailedProducts(API_BASE_URL);
        const catalog = buildStorefrontCatalog(products);
        setCategories(catalog.categories?.length ? catalog.categories : fallbackCategories);
      } catch (error) {
        console.error('Error fetching products', error);
        setCategories(fallbackCategories);
      } finally {
        setLoading(false);
      }
    };

    loadCatalog();
  }, [API_BASE_URL]);

  if (loading) return (
    <div className="flex justify-center items-center py-20">
      <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-[#eb1d8b]"></div>
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-4 sm:px-5">
      <HeroSection />
      <BrandFeatures />

      <CategorySection categories={categories.length ? categories : fallbackCategories} />
      <BrandStorySection />
    </div>
  );
};

export default Home;
