import { Link } from 'react-router-dom';
import { formatINR } from '../utils/currency';

const CategoryGrid = ({ categories }) => {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {categories.map((category) => (
        <Link
          key={category.slug}
          to={`/products/${category.slug}`}
          className="group overflow-hidden rounded-[2rem] border border-[#f1d9e6] bg-white shadow-[0_20px_45px_rgba(63,64,65,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(235,29,139,0.16)]"
        >
          <div className={`grid min-h-[340px] grid-cols-1 md:grid-cols-[1.1fr_0.9fr] bg-gradient-to-br ${category.accent}`}>
            <div className="flex flex-col justify-between p-8">
              <div>
                <span className="inline-flex rounded-full bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-[#eb1d8b]">
                  Shop Category
                </span>
                <h2 className="mt-5 text-3xl font-black text-[#38393a]">{category.title}</h2>
                <p className="mt-4 max-w-md text-base leading-7 text-[#666769]">{category.description}</p>
              </div>

              <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#8a6a79]">Starting from</p>
                  <p className="text-2xl font-black text-[#38393a]">{formatINR(category.startingPrice)}</p>
                </div>
                <div className="rounded-2xl bg-white/85 px-4 py-3 text-right shadow-sm">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6a79]">Types</p>
                  <p className="text-xl font-black text-[#38393a]">{category.itemCount}</p>
                </div>
              </div>
            </div>

            <div className="relative min-h-[240px] overflow-hidden">
              <img
                src={category.image}
                alt={category.title}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/15 via-transparent to-transparent" />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
};

export default CategoryGrid;
