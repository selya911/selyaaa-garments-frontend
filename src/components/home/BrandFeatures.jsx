import { CloudIcon, SparklesIcon } from '@heroicons/react/24/solid';
import { HeartIcon } from '@heroicons/react/24/outline';

const features = [
  {
    title: 'Organic Cotton',
    description: 'Soft and eco-friendly',
    icon: HeartIcon,
  },
  {
    title: 'Highly Breathable',
    description: 'Gentle and airy',
    icon: CloudIcon,
  },
  {
    title: 'Luxurious Softness',
    description: 'Snuggly and rich',
    icon: SparklesIcon,
  },
];

const BrandFeatures = () => {
  return (
    <section className="relative -mt-3 rounded-[2rem] border border-[#f3d7de] bg-[#fffafb]/98 p-4 shadow-[0_18px_35px_rgba(231,106,133,0.08)] md:px-5 md:py-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-[1.5rem] border border-[#f8dbe2] bg-[linear-gradient(180deg,_rgba(255,255,255,0.96)_0%,_rgba(255,247,249,0.92)_100%)] p-5 text-center shadow-sm"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f7f4f1] text-[#9ab59d] shadow-sm">
              <feature.icon className="h-6 w-6" strokeWidth={1.8} />
            </div>
            <h3 className="mt-4 text-lg font-black text-[#5d4450]">{feature.title}</h3>
            <p className="mt-1 text-xs leading-6 text-[#7c6770]">{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default BrandFeatures;
