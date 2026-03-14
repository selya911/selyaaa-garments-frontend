import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/currency';

const FeaturedProducts = ({ categories }) => {
  const featuredItems = categories.flatMap((category) =>
    category.typeCards.slice(0, 3).map((card) => ({
      ...card,
      categoryTitle: category.title,
    }))
  ).slice(0, 4);

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#c27c8f]">Featured Products</p>
        <h2 className="mt-2 text-3xl font-black text-[#5d4450]">Popular picks from the collection</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        {featuredItems.map((item) => (
          <Link
            key={item.id}
            to={`/product/${item.routeId}?option=${encodeURIComponent(item.preferredOption)}`}
            className="group overflow-hidden rounded-[1.75rem] border border-[#f4ccd6] bg-white shadow-[0_18px_36px_rgba(231,106,133,0.10)] transition duration-300 hover:-translate-y-1 hover:border-[#E76A85]"
          >
            <div className="h-56 overflow-hidden bg-[#fff4f7]">
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#c27c8f]">{item.categoryTitle}</p>
              <h3 className="mt-2 min-h-[56px] text-lg font-black text-[#5d4450]">{item.title}</h3>
              <p className="mt-3 min-h-[72px] text-sm leading-6 text-[#7c6770]">{item.description}</p>
              <div className="mt-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#b57c8b]">From</p>
                  <p className="mt-1 text-xl font-black text-[#5d4450]">{formatINR(item.startingPrice)}</p>
                </div>
                <span className="rounded-full bg-[#ffe8ee] px-4 py-2 text-sm font-bold text-[#d85875]">
                  Shop
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default FeaturedProducts;
