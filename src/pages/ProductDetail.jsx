import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { buildStorefrontCatalog, fetchDetailedProducts } from '../utils/catalog';
import { formatINR } from '../utils/currency';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { API_BASE_URL, customerAuth } = useAuth();
  const [typeGroup, setTypeGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    const loadTypeGroup = async () => {
      try {
        const products = await fetchDetailedProducts(API_BASE_URL);
        const catalog = buildStorefrontCatalog(products);
        const matchedGroup = catalog.typeGroups.find((group) => group.id === id);

        if (!matchedGroup) {
          setError('Product type not found');
          return;
        }

        setTypeGroup(matchedGroup);
      } catch (loadError) {
        console.error(loadError);
        setError('Error fetching product details');
      } finally {
        setLoading(false);
      }
    };

    loadTypeGroup();
  }, [API_BASE_URL, id]);

  const preferredOption = searchParams.get('option');

  const allSizes = useMemo(
    () => (typeGroup ? [...new Set(typeGroup.variants.map((variant) => variant.size))] : []),
    [typeGroup]
  );

  const allOptions = useMemo(
    () => (typeGroup ? [...new Set(typeGroup.variants.map((variant) => variant.option))] : []),
    [typeGroup]
  );

  useEffect(() => {
    if (!typeGroup) {
      return;
    }

    const defaultSize = allSizes[0] || '';
    const nextOption = preferredOption && allOptions.includes(preferredOption) ? preferredOption : allOptions[0] || '';

    setSelectedSize((current) => current || defaultSize);
    setSelectedOption((current) => current || nextOption);
  }, [allOptions, allSizes, preferredOption, typeGroup]);

  const availableOptions = useMemo(() => {
    if (!typeGroup || !selectedSize) {
      return allOptions;
    }

    return [
      ...new Set(
        typeGroup.variants
          .filter((variant) => variant.size === selectedSize)
          .map((variant) => variant.option)
      ),
    ];
  }, [allOptions, selectedSize, typeGroup]);

  const availableColors = useMemo(() => {
    if (!typeGroup || !selectedSize || !selectedOption) {
      return [];
    }

    return [
      ...new Set(
        typeGroup.variants
          .filter((variant) => variant.size === selectedSize && variant.option === selectedOption)
          .map((variant) => variant.color)
      ),
    ];
  }, [selectedOption, selectedSize, typeGroup]);

  useEffect(() => {
    if (!availableOptions.length) {
      return;
    }

    if (!availableOptions.includes(selectedOption)) {
      setSelectedOption(availableOptions[0]);
    }
  }, [availableOptions, selectedOption]);

  useEffect(() => {
    if (!availableColors.length) {
      setSelectedColor('');
      return;
    }

    if (!availableColors.includes(selectedColor)) {
      setSelectedColor(availableColors[0]);
    }
  }, [availableColors, selectedColor]);

  const currentVariant = typeGroup?.variants.find(
    (variant) =>
      variant.size === selectedSize &&
      variant.option === selectedOption &&
      variant.color === selectedColor
  );
  const detailImage = currentVariant?.imageUrl || typeGroup?.image;
  const isLimitedStock = currentVariant && currentVariant.stock <= 10;

  const handleAddToCart = () => {
    if (!customerAuth?.token) {
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }

    if (!currentVariant || !typeGroup) {
      return;
    }

    const cartItem = {
      product: typeGroup.productId,
      name: typeGroup.productName,
      image: currentVariant.imageUrl || typeGroup.image,
      variant: currentVariant._id,
      size: currentVariant.size,
      option: currentVariant.option,
      color: currentVariant.color,
      price: currentVariant.price,
      quantity,
      sku: currentVariant.sku,
    };

    const existingCart = JSON.parse(localStorage.getItem('cart')) || [];
    const itemIndex = existingCart.findIndex((item) => item.variant === currentVariant._id);

    if (itemIndex > -1) {
      existingCart[itemIndex].quantity += quantity;
    } else {
      existingCart.push(cartItem);
    }

    localStorage.setItem('cart', JSON.stringify(existingCart));
    navigate('/checkout');
  };

  const handleQuantityChange = (event) => {
    if (!currentVariant) {
      return;
    }

    const nextValue = Number(event.target.value);
    if (Number.isNaN(nextValue)) {
      setQuantity(1);
      return;
    }

    setQuantity(Math.min(currentVariant.stock, Math.max(1, nextValue)));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-10 w-10 animate-spin rounded-full border-b-2 border-[#eb1d8b]" />
      </div>
    );
  }

  if (error || !typeGroup) {
    return <div className="mt-20 text-center font-bold text-red-600">{error || 'Product type not found'}</div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2 text-sm text-[#8a6a79]">
        <Link to="/products" className="font-medium transition hover:text-[#c91473]">Categories</Link>
        <span>/</span>
        <Link to={`/products/${typeGroup.categorySlug}`} className="font-medium transition hover:text-[#c91473]">
          {typeGroup.categoryDisplayName}
        </Link>
        <span>/</span>
        <span className="font-semibold text-[#38393a]">{typeGroup.title}</span>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-[#f1d9e6] bg-white shadow-[0_20px_45px_rgba(63,64,65,0.08)]">
        <div className="grid grid-cols-1 gap-8 p-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-[1.5rem] bg-[#f7f1f4]">
            <img src={detailImage} alt={typeGroup.title} className="h-full min-h-[420px] w-full object-cover" />
          </div>

          <div className="flex flex-col">
            <span className="mb-2 text-sm font-bold uppercase tracking-[0.25em] text-[#eb1d8b]">
              {typeGroup.categoryDisplayName}
            </span>
            <h1 className="text-3xl font-black text-[#38393a]">{typeGroup.title}</h1>
            <p className="mt-4 text-[#666769]">{typeGroup.description}</p>

            <div className="mt-6 rounded-[1.5rem] bg-[#fff7fb] p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8a6a79]">Starting from</p>
              <p className="mt-2 text-3xl font-black text-[#38393a]">
                {currentVariant ? formatINR(currentVariant.price) : formatINR(typeGroup.startingPrice)}
              </p>
            </div>

            <div className="mt-8 flex-1 space-y-6">
              <div>
                <h3 className="mb-3 font-semibold text-[#38393a]">Select Size</h3>
                <div className="flex flex-wrap gap-2">
                  {allSizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-md border px-4 py-2 font-medium transition-colors ${
                        selectedSize === size
                          ? 'border-[#eb1d8b] bg-[#eb1d8b] text-white'
                          : 'border-[#e3d6de] bg-white text-[#555659] hover:border-[#eb1d8b]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-[#38393a]">Select {typeGroup.attributeLabel}</h3>
                <div className="flex flex-wrap gap-3">
                  {availableOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => setSelectedOption(option)}
                      className={`rounded-full border-2 px-4 py-2 text-sm font-medium transition ${
                        selectedOption === option
                          ? 'border-[#eb1d8b] bg-[#fff0f7] text-[#c91473] shadow-md'
                          : 'border-gray-200 text-[#555659] hover:border-[#eb1d8b]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-[#38393a]">Select Color</h3>
                <div className="flex flex-wrap gap-3">
                  {availableColors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`rounded-full border-2 px-4 py-2 text-sm font-medium transition ${
                        selectedColor === color
                          ? 'border-[#eb1d8b] bg-[#fff0f7] text-[#c91473] shadow-md'
                          : 'border-gray-200 text-[#555659] hover:border-[#eb1d8b]'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-[#38393a]">Quantity</h3>
                <div className="flex items-center gap-4">
                  <div className="flex w-32 items-center rounded-md border border-[#e3d6de] bg-white">
                    <button
                      className="px-3 py-2 text-[#666769] hover:bg-[#fff3f8]"
                      onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={currentVariant?.stock || 1}
                      onChange={handleQuantityChange}
                      className="flex-1 border-none p-0 text-center font-medium text-[#38393a] focus:ring-0"
                      value={quantity}
                    />
                    <button
                      className="px-3 py-2 text-[#666769] hover:bg-[#fff3f8]"
                      onClick={() => setQuantity((current) => Math.min(currentVariant?.stock || current + 1, current + 1))}
                    >
                      +
                    </button>
                  </div>
                  {currentVariant && (
                    <span className={`text-sm font-medium ${isLimitedStock ? 'text-orange-500' : 'text-green-600'}`}>
                      {isLimitedStock ? 'Limited stock' : 'In stock'}
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[#f2d6e4] bg-[#fffafb] p-4 text-sm text-[#666769]">
                <div className="mb-2">
                  Type: <span className="font-semibold text-[#38393a]">{currentVariant?.option || 'Not available'}</span>
                </div>
                <div className="mb-2">
                  Color: <span className="font-semibold text-[#38393a]">{currentVariant?.color || 'Not available'}</span>
                </div>
                SKU: <span className="font-semibold text-[#38393a]">{currentVariant?.sku || 'Not available'}</span>
              </div>
            </div>

            <div className="mt-8">
              <button
                onClick={handleAddToCart}
                disabled={!currentVariant || currentVariant.stock === 0 || quantity > currentVariant.stock}
                className="w-full rounded-2xl bg-[#eb1d8b] px-6 py-3 text-lg font-bold text-white shadow-[0_16px_30px_rgba(235,29,139,0.18)] transition hover:bg-[#d7187d] disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {!currentVariant
                  ? 'Not Available'
                  : currentVariant.stock === 0
                    ? 'Out of Stock'
                    : customerAuth?.token
                      ? 'Add to Cart'
                      : 'Login to Add to Cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
