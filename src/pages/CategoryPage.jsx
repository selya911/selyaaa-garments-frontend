import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { buildStorefrontCatalog, fetchDetailedProducts } from '../utils/catalog';
import { formatINR } from '../utils/currency';

const CategoryPage = () => {
  const { categorySlug } = useParams();
  const { API_BASE_URL } = useAuth();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCategory = async () => {
      try {
        const products = await fetchDetailedProducts(API_BASE_URL);
        const catalog = buildStorefrontCatalog(products);
        const matchedCategory = catalog.categories.find((item) => item.slug === categorySlug);

        if (!matchedCategory) {
          setError('Category not found');
          return;
        }

        setCategory(matchedCategory);
      } catch (loadError) {
        console.error(loadError);
        setError('Unable to load this category right now.');
      } finally {
        setLoading(false);
      }
    };

    loadCategory();
  }, [API_BASE_URL, categorySlug]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-[#eb1d8b]" />
      </div>
    );
  }

  if (error || !category) {
    return <div className="mt-20 text-center font-bold text-red-600">{error || 'Category not found'}</div>;
  }

  return (
    <div className="space-y-10">
      <div className="overflow-hidden rounded-[2rem] border border-[#f1d9e6] bg-white shadow-[0_20px_45px_rgba(63,64,65,0.08)]">
        <div className={`grid grid-cols-1 md:grid-cols-[1fr_420px] bg-gradient-to-br ${category.accent}`}>
          <div className="p-8 md:p-10">
            <Link to="/products" className="text-sm font-semibold text-[#c91473] transition hover:text-[#a40f5f]">
              &larr; Back to Categories
            </Link>
            <h1 className="mt-5 text-4xl font-black text-[#38393a]">{category.title}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-[#666769]">{category.description}</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <div className="rounded-2xl bg-white/85 px-5 py-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6a79]">Available Types</p>
                <p className="mt-2 text-2xl font-black text-[#38393a]">{category.itemCount}</p>
              </div>
              <div className="rounded-2xl bg-white/85 px-5 py-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6a79]">Starting Price</p>
                <p className="mt-2 text-2xl font-black text-[#38393a]">{formatINR(category.startingPrice)}</p>
              </div>
            </div>
          </div>

          <div className="min-h-[280px] overflow-hidden">
            <img src={category.image} alt={category.title} className="h-full w-full object-cover" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
        {category.typeCards.map((typeCard) => (
          <Link
            key={typeCard.id}
            to={`/product/${typeCard.routeId}?option=${encodeURIComponent(typeCard.preferredOption)}`}
            className="group overflow-hidden rounded-[1.75rem] border border-[#f1d9e6] bg-white shadow-[0_18px_40px_rgba(63,64,65,0.08)] transition duration-300 hover:-translate-y-1 hover:border-[#eb1d8b] hover:shadow-[0_24px_45px_rgba(235,29,139,0.16)]"
          >
            <div className="h-56 overflow-hidden bg-[#f8f0f4]">
              <img
                src={typeCard.image}
                alt={typeCard.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-6">
              <h2 className="text-xl font-black text-[#38393a]">{typeCard.title}</h2>
              <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#666769]">{typeCard.description}</p>
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8a6a79]">Starting from</p>
                  <p className="mt-1 text-xl font-black text-[#38393a]">{formatINR(typeCard.startingPrice)}</p>
                </div>
                <span className="rounded-full bg-[#fff0f7] px-4 py-2 text-sm font-bold text-[#c91473]">
                  View
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default CategoryPage;
