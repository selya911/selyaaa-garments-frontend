import { Link } from 'react-router-dom';
import { ArrowRightIcon, CheckBadgeIcon } from '@heroicons/react/24/solid';
import { formatINR } from '../../utils/currency';

const categoryFeatures = {
  'kids-wear': ['Organic Cotton', 'Breathable Fabric', 'Soft Baby Material'],
  'women-slips': ['Comfortable Fit', 'Adjustable Straps', 'Daily Wear Essential'],
};

const womenPlaceholder = 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=1200';

const CategorySection = ({ categories }) => {
  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="mt-2 text-3xl font-black text-[#5d4450]">Shop Categories</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {categories.map((category) => (
          <Link
            key={category.slug}
            to={`/products/${category.slug}`}
            className="group overflow-hidden rounded-[2rem] border border-[#f4ccd6] bg-white shadow-[0_20px_40px_rgba(231,106,133,0.10)] transition duration-300 hover:-translate-y-1.5 hover:border-[#E76A85] hover:shadow-[0_24px_45px_rgba(231,106,133,0.16)]"
          >
            <div className={`grid min-h-[235px] grid-cols-1 md:grid-cols-[1.06fr_0.94fr] bg-gradient-to-br ${category.accent}`}>
              <div className="flex flex-col justify-between p-6 md:p-7">
                <div>
                  <span className="inline-flex rounded-full bg-white/85 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#d85875]">
                    {category.title}
                  </span>
                  <h3 className="mt-3 text-3xl font-black text-[#5d4450]">{category.title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-6 text-[#7c6770]">{category.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    {(categoryFeatures[category.slug] || []).map((feature) => (
                      <span
                        key={feature}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-xs font-bold text-[#b5546d] shadow-sm"
                      >
                        <CheckBadgeIcon className="h-4 w-4 text-[#E76A85]" />
                        {feature}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#7c6770]">Starting from <span className="font-black text-[#5d4450]">{formatINR(category.startingPrice)}</span></p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#f3ccd5] bg-white px-4 py-2 text-sm font-bold text-[#d85875] shadow-sm transition group-hover:translate-x-1">
                      Explore Types
                      <ArrowRightIcon className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>

              <div className="min-h-[220px] overflow-hidden">
                <img
                  src={category.slug === 'women-slips' ? category.image || womenPlaceholder : category.image}
                  alt={category.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default CategorySection;
