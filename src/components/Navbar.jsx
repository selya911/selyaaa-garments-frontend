import { Link } from 'react-router-dom';
import { ShoppingBagIcon, ArrowRightOnRectangleIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { customerAuth, logoutCustomer } = useAuth();

  return (
    <nav className="sticky top-0 z-50 border-b border-[#f1d8df] bg-white/92 backdrop-blur">
      <div className="mx-auto max-w-5xl px-4 sm:px-5">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3">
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
              <div className="hidden sm:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#c27c8f]">TINYLICIOUS</p>
                <p className="text-xs font-black text-[#5d4450]">Style Begins at Birth</p>
              </div>
            </Link>
          </div>
          <div className="hidden sm:flex items-center space-x-6">
            <Link to="/" className="px-1 py-2 text-xs font-bold text-[#7c6770] transition hover:text-[#E76A85]">Home</Link>
            <Link to="/products" className="px-1 py-2 text-xs font-bold text-[#7c6770] transition hover:text-[#E76A85]">Products</Link>
          </div>
          <div className="flex items-center gap-2">
            {customerAuth?.token ? (
              <>
                <div className="hidden items-center gap-2 rounded-full bg-[#fff3f8] px-3 py-1.5 text-xs text-[#7c6770] sm:flex">
                  <UserCircleIcon className="h-4 w-4" />
                  <span className="font-medium">{customerAuth.name}</span>
                </div>
                <button
                  type="button"
                  onClick={logoutCustomer}
                  className="flex items-center gap-1 p-1.5 text-[#7c6770] transition hover:text-[#E76A85]"
                >
                  <ArrowRightOnRectangleIcon className="h-4 w-4" />
                  <span className="hidden text-xs font-medium sm:block">Logout</span>
                </button>
              </>
            ) : (
              <Link to="/login" className="flex items-center gap-1 p-1.5 text-[#7c6770] transition hover:text-[#E76A85]">
                <UserCircleIcon className="h-4 w-4" />
                <span className="hidden text-xs font-medium sm:block">Login</span>
              </Link>
            )}
            <Link to={customerAuth?.token ? '/checkout' : '/login'} className="flex items-center gap-1 p-1.5 text-[#7c6770] transition hover:text-[#E76A85]">
              <ShoppingBagIcon className="h-4 w-4" />
              <span className="hidden text-xs font-medium sm:block">Cart</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
