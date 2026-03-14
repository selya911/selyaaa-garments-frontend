import { Link } from 'react-router-dom';

const categoryImages = {
  'Kids Wear': [
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&q=80&w=600',
  ],
  'Women Camisole/slip': [
    'https://images.unsplash.com/photo-1618244972963-dbad68f7d952?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&q=80&w=600',
  ],
};

const fallbackImage = 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=600';

const StorefrontCatalog = ({ products, itemsPerCategory = 10, showViewMore = false }) => {
  const categoryOrder = ['Kids Wear', 'Women Camisole/slip'];
  const groupedProducts = categoryOrder
    .map((category) => [
      category,
      products.filter((product) => product.category === category).slice(0, itemsPerCategory),
    ])
    .filter(([, categoryProducts]) => categoryProducts.length > 0);

  return (
    <div className="space-y-12">
      {groupedProducts.map(([category, categoryProducts]) => (
        <div key={category}>
          <div className="mb-6 flex items-center justify-between border-b border-[#f0e5eb] pb-4">
            <div>
              <h2 className="text-2xl font-black text-[#38393a]">{category}</h2>
              <p className="mt-1 text-sm text-[#666769]">{categoryProducts.length} items shown</p>
            </div>
            {showViewMore && (
              <Link to="/products" className="text-sm font-semibold text-[#eb1d8b] transition hover:text-[#c91473]">
                View More
              </Link>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {categoryProducts.map((product, index) => (
              <Link
                key={product._id}
                to={`/product/${product._id}`}
                className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-[#f1d9e6] bg-white shadow-[0_18px_35px_rgba(63,64,65,0.08)] transition duration-300 hover:-translate-y-1 hover:border-[#eb1d8b] hover:shadow-[0_22px_40px_rgba(235,29,139,0.16)]"
              >
                <div className="h-48 overflow-hidden bg-[#f7f1f4]">
                  <img
                    src={categoryImages[category]?.[index % categoryImages[category].length] || fallbackImage}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <span className="mb-3 inline-block w-max rounded-full bg-[#fff0f7] px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#eb1d8b]">
                    {product.category}
                  </span>
                  <h3 className="mb-2 text-lg font-bold text-[#38393a]">{product.name}</h3>
                  <p className="line-clamp-3 flex-1 text-sm leading-6 text-[#666769]">{product.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StorefrontCatalog;
