import { Link } from 'react-router-dom';
import { EnvelopeIcon, PhoneIcon } from '@heroicons/react/24/outline';

const Footer = () => {
  return (
    <footer className="border-t border-[#f3ccd5] bg-[linear-gradient(180deg,_#fff8fb_0%,_#ffeef3_100%)]">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-5">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[1.1fr_0.9fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span
                className="text-2xl font-bold"
                style={{
                  fontFamily: 'Baloo 2, Nunito, Arial Rounded MT Bold, Trebuchet MS, sans-serif',
                  color: '#E76A85',
                  letterSpacing: '0.02em',
                  lineHeight: 1
                }}
              >
                Selyaa
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#c27c8f]">TiNYLiCIOUS</p>
                <p className="text-lg font-black text-[#5d4450]">Style Begins at Birth</p>
              </div>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-7 text-[#7c6770]">
              Soft essentials for babies and thoughtful basics for women, made with a gentle touch and a playful look.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.18em] text-[#b57c8b]">Links</h3>
            <div className="mt-4 space-y-3 text-sm text-[#7c6770]">
              <Link to="/" className="block transition hover:text-[#E76A85]">Home</Link>
              <Link to="/products" className="block transition hover:text-[#E76A85]">Products</Link>
              <Link to="/products/kids-wear" className="block transition hover:text-[#E76A85]">Kids Wear</Link>
              <Link to="/products/women-slips" className="block transition hover:text-[#E76A85]">Women Slips</Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.18em] text-[#b57c8b]">Contact Info</h3>
            <div className="mt-4 space-y-4 text-sm text-[#7c6770]">
              <div className="flex items-start gap-3">
                <PhoneIcon className="mt-0.5 h-5 w-5 text-[#E76A85]" />
                <span>+91 98765 43210</span>
              </div>
              <div className="flex items-start gap-3">
                <EnvelopeIcon className="mt-0.5 h-5 w-5 text-[#E76A85]" />
                <span>hello@selyaa.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-[#f3d8df] pt-6 text-sm text-[#8a6a79]">
          &copy; {new Date().getFullYear()} Selyaa Garments. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
