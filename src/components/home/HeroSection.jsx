import { Link } from 'react-router-dom';

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden rounded-[2.4rem] border border-[#f4ccd6] bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.95),_transparent_30%),linear-gradient(135deg,_#fff5f8_0%,_#f9ecf0_55%,_#fff9fb_100%)] shadow-[0_24px_55px_rgba(231,106,133,0.14)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_25%,_rgba(231,106,133,0.10)_0,_transparent_18%),radial-gradient(circle_at_38%_28%,_rgba(231,106,133,0.12)_0,_transparent_10%),radial-gradient(circle_at_72%_18%,_rgba(255,255,255,0.55)_0,_transparent_18%)]" />
      <div className="pointer-events-none absolute left-[12%] top-[22%] text-xl text-[#f0a7b8]">&hearts;</div>
      <div className="pointer-events-none absolute left-[44%] top-[18%] text-xl text-[#f3b9c6]">&#10047;</div>
      <div className="pointer-events-none absolute right-[18%] top-[26%] text-lg text-[#f0a7b8]">&#9733;</div>
      <div className="pointer-events-none absolute left-[8%] bottom-[20%] text-lg text-[#f0a7b8]">&#9729;</div>
      <div className="grid grid-cols-1 gap-6 px-6 py-7 md:px-9 md:py-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="relative">
          <div className="relative">
            <div className="inline-flex items-center gap-3 rounded-full bg-white/80 px-4 py-2 shadow-sm">
              <span
                className="text-lg font-bold"
                style={{
                  fontFamily: 'Baloo 2, Nunito, Arial Rounded MT Bold, Trebuchet MS, sans-serif',
                  color: '#E76A85',
                  letterSpacing: '0.02em',
                  lineHeight: 1
                }}
              >
                Selyaa
              </span>
              <div className="leading-tight">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#d14b69]">SELYAA BABY WEAR</p>
                <p className="text-xs font-bold text-[#7a6570]">Style Begins at Birth</p>
              </div>
            </div>

            <h1 className="mt-8 text-5xl font-black tracking-tight text-[#c85572] sm:text-6xl">
              TiNYLiCIOUS
            </h1>
            <p className="mt-3 text-2xl font-bold text-[#5d4450] sm:text-3xl">Style Begins at Birth</p>
            <p className="mt-5 max-w-md text-base leading-7 text-[#7c6770]">
              Soft essentials for little ones made with love.
            </p>

            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                to="/products/kids-wear"
                className="rounded-full bg-[#E76A85] px-7 py-3 text-base font-bold text-white shadow-[0_18px_35px_rgba(231,106,133,0.28)] transition hover:-translate-y-0.5 hover:bg-[#db5d79]"
              >
                Shop Kids Wear
              </Link>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="absolute right-8 top-6 h-20 w-20 rounded-full bg-white/55 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] bg-white/55 p-2.5 shadow-[0_24px_40px_rgba(231,106,133,0.12)]">
            <img
              src="https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&q=80&w=1200"
              alt="Babywear collection banner"
              className="h-[300px] w-full rounded-[1.55rem] object-cover md:h-[340px] lg:h-[360px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
