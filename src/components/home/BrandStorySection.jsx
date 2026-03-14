const BrandStorySection = () => {
  return (
    <section className="relative overflow-hidden rounded-[2.2rem] border border-[#f1d9e0] bg-[linear-gradient(135deg,_#fff9fb_0%,_#fff1f5_52%,_#fff7fa_100%)] px-6 py-8 shadow-[0_18px_35px_rgba(231,106,133,0.08)] md:px-8">
      <div className="absolute -left-10 top-6 h-28 w-28 rounded-full bg-[#ffdfe7]/80 blur-2xl" />
      <div className="absolute right-8 bottom-4 h-24 w-24 rounded-full bg-white/70 blur-2xl" />
      <div className="relative grid gap-6 md:grid-cols-[1.05fr_0.95fr] md:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#c27c8f]">Brand Story</p>
          <h2 className="mt-3 text-3xl font-black text-[#5d4450]">Selyaa Baby Wear</h2>
          <p className="mt-4 max-w-2xl text-base leading-8 text-[#7c6770]">
            Joyful clothing in earth-loving fabrics, ethically made for your little ones.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-[1.5rem] bg-white/90 p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b57c8b]">Fabric Feel</p>
            <p className="mt-2 text-lg font-black text-[#5d4450]">Gentle and airy</p>
          </div>
          <div className="rounded-[1.5rem] bg-white/90 p-5 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b57c8b]">Made For</p>
            <p className="mt-2 text-lg font-black text-[#5d4450]">Tiny everyday moments</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BrandStorySection;
