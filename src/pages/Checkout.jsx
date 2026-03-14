import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';

const fallbackImage = 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=200';
const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`);

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true), { once: true });
      existingScript.addEventListener('error', () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const Checkout = () => {
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { API_BASE_URL, customerAuth } = useAuth();

  useEffect(() => {
    const items = JSON.parse(localStorage.getItem('cart')) || [];
    setCart(items);
  }, []);

  useEffect(() => {
    if (!customerAuth) {
      return;
    }

    setCustomerName(customerAuth.name || '');
    setPhoneNumber(customerAuth.phoneNumber || '');
    setAddress(customerAuth.address || '');
  }, [customerAuth]);

  const totalAmount = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  const removeItem = (variantId) => {
    const newCart = cart.filter(item => item.variant !== variantId);
    setCart(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0 || loading) return;

    setLoading(true);
    setError('');

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error('Unable to load the payment gateway. Please check your connection and try again.');
      }

      const { data } = await axios.post(
        `${API_BASE_URL}/orders/create-payment`,
        {
          customerName,
          phoneNumber,
          address,
          items: cart,
          totalAmount
        },
        customerAuth?.token
          ? { headers: { Authorization: `Bearer ${customerAuth.token}` } }
          : undefined
      );

      const razorpay = new window.Razorpay({
        key: data.gatewayKeyId,
        amount: data.amount,
        currency: data.currency,
        name: 'Selyaa Garments',
        description: 'Secure checkout',
        order_id: data.gatewayOrderId,
        prefill: {
          name: customerName,
          contact: phoneNumber,
        },
        notes: {
          address,
        },
        theme: {
          color: '#eb1d8b',
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError('Payment was cancelled before completion.');
          },
        },
        handler: async (response) => {
          try {
            const verification = await axios.post(
              `${API_BASE_URL}/orders/verify-payment`,
              {
                internalOrderId: data.internalOrderId,
                ...response,
              },
              customerAuth?.token
                ? { headers: { Authorization: `Bearer ${customerAuth.token}` } }
                : undefined
            );

            localStorage.removeItem('cart');
            setCart([]);
            setConfirmedOrder(verification.data);
            setSuccess(true);
          } catch (verificationError) {
            setError(verificationError.response?.data?.message || 'Payment verification failed.');
          } finally {
            setLoading(false);
          }
        },
      });

      razorpay.on('payment.failed', (response) => {
        setLoading(false);
        setError(response.error?.description || 'Payment could not be completed.');
      });

      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to initiate payment.');
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto mt-16 p-8 bg-white border border-green-200 rounded-xl shadow-sm text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
        <p className="text-gray-600 mb-2">Thank you for your order. Your payment was verified and we&apos;re preparing everything for shipment.</p>
        {confirmedOrder?._id && (
          <p className="mb-2 text-sm text-gray-500">Order ID: {confirmedOrder._id}</p>
        )}
        {confirmedOrder?.paymentGatewayPaymentId && (
          <p className="mb-8 text-sm text-gray-500">Payment ID: {confirmedOrder.paymentGatewayPaymentId}</p>
        )}
        <button onClick={() => navigate('/')} className="rounded-md bg-[#eb1d8b] px-6 py-2 font-medium text-white transition hover:bg-[#d7187d]">
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Checkout Form */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-4 border-b">Checkout</h2>
        {!customerAuth?.token && (
          <div className="mb-6 rounded-xl border border-[#f3c3da] bg-[#fff3f8] px-4 py-3 text-sm text-[#9e2d68]">
            Returning customer? <Link to="/login" className="font-semibold underline">Login here</Link> to pre-fill your delivery details.
          </div>
        )}
        
        {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded border border-red-200">{error}</div>}
        
        <form onSubmit={handlePlaceOrder} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
            <input 
              required
              type="text" 
              className="w-full rounded-md border border-gray-300 p-2 focus:border-[#eb1d8b] focus:ring-[#f4bfd8]"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
            <input 
              required
              type="tel" 
              className="w-full rounded-md border border-gray-300 p-2 focus:border-[#eb1d8b] focus:ring-[#f4bfd8]"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="e.g. 555-1234"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Delivery Address</label>
            <textarea 
              required
              rows="3"
              className="w-full resize-none rounded-md border border-gray-300 p-2 focus:border-[#eb1d8b] focus:ring-[#f4bfd8]"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. 123 Main St, Appt 4B"
            ></textarea>
          </div>
          <div className="rounded-xl border border-[#f3c3da] bg-[#fff6fa] px-4 py-3 text-sm text-[#8f3a68]">
            Your payment will be processed securely through Razorpay before we confirm the order.
          </div>

          <button 
            type="submit" 
            disabled={cart.length === 0 || loading}
            className="mt-4 w-full rounded-md bg-[#eb1d8b] py-3 font-bold text-white shadow transition hover:bg-[#d7187d] disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {loading ? 'Preparing Payment...' : `Pay ${formatINR(totalAmount)}`}
          </button>
        </form>
      </div>

      {/* Cart Summary */}
      <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 self-start">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Cart</h2>
        
        {cart.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600 mb-4">Your cart is empty.</p>
            <Link to="/" className="font-semibold text-[#eb1d8b] hover:underline">Continue Shopping</Link>
          </div>
        ) : (
          <div>
            <ul className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {cart.map(item => (
                <li key={item.variant} className="flex gap-4 p-4 bg-white rounded-lg border border-gray-100 shadow-sm">
                  <div className="w-16 h-16 bg-gray-100 rounded flex-shrink-0">
                     <img src={item.image || fallbackImage} alt={item.name} className="w-full h-full object-cover rounded"/>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                       <h4 className="font-bold text-gray-900 truncate pr-2">{item.name}</h4>
                       <span className="font-bold text-gray-900">{formatINR(item.price * item.quantity)}</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Size: <span className="font-medium">{item.size}</span>
                      {' | '}
                      Type: <span className="font-medium">{item.option || 'Standard'}</span>
                      {' | '}
                      Color: <span className="font-medium">{item.color}</span>
                    </p>
                    <div className="flex justify-between items-center mt-2">
                      <p className="text-sm font-medium text-gray-700">Qty: {item.quantity}</p>
                      <button onClick={() => removeItem(item.variant)} className="text-sm text-red-600 hover:text-red-800 font-medium hover:underline">Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            
            <div className="mt-6 pt-6 border-t border-gray-300">
              <div className="flex justify-between items-center mb-2">
                <p className="text-gray-600">Subtotal</p>
                <p className="font-medium">{formatINR(totalAmount)}</p>
              </div>
              <div className="flex justify-between items-center mb-4">
                <p className="text-gray-600">Shipping</p>
                <p className="font-medium text-green-600">Free</p>
              </div>
              <div className="flex justify-between items-center text-xl font-bold text-gray-900 pt-4 border-t border-gray-200">
                <p>Total</p>
                <p>{formatINR(totalAmount)}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
