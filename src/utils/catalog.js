import axios from 'axios';

export const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const categoryConfig = {
  'Kids Wear': {
    slug: 'kids-wear',
    displayName: 'Kids Wear',
    description: 'Soft essentials for little ones',
    image: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=900',
    accent: 'from-[#ffe6f1] via-[#fff4f8] to-[#f5f0ff]',
  },
  'Women Camisole/slip': {
    slug: 'women-slips',
    displayName: 'Women Slips',
    description: 'Comfortable daily camisoles',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=900',
    accent: 'from-[#fff1e7] via-[#fff8f3] to-[#f7f2ee]',
  },
};

const kidsStyleImages = {
  'Sleeveless + Shorts': 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&q=80&w=900',
  'Half Sleeve + Shorts': 'https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?auto=format&fit=crop&q=80&w=900',
  'Full Sleeve + Pant': 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&q=80&w=900',
};

const womenTypeImages = {
  Adjustment: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&q=80&w=900',
  Folding: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=900',
};

const fallbackImage = 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&q=80&w=900';

const parseKidsLabel = (label) => {
  const [material, ...rest] = label.split(' - ');
  return {
    material: material?.trim() || label,
    style: rest.join(' - ').trim() || label,
  };
};

const getStartingPrice = (variants = []) =>
  variants.length ? Math.min(...variants.map((variant) => variant.price)) : 0;

const pickDisplayImage = (...images) => images.find((image) => typeof image === 'string' && image.trim()) || '';

export const fetchDetailedProducts = async (apiBaseUrl) => {
  const { data } = await axios.get(`${apiBaseUrl}/products?limit=50`, { timeout: 3000 });
  const products = data.products || data;

  return Promise.all(
    products.map(async (product) => {
      const detailResponse = await axios.get(`${apiBaseUrl}/products/${product._id}`, { timeout: 3000 });
      return detailResponse.data;
    })
  );
};

export const buildStorefrontCatalog = (products) => {
  const categories = [];
  const typeGroups = [];

  for (const product of products) {
    const config = categoryConfig[product.category];
    const productImage = product.imageUrl || config?.image || fallbackImage;
    const categoryImage = config?.image || fallbackImage;

    if (!config) {
      continue;
    }

    if (product.category === 'Kids Wear') {
      const styleGroups = new Map();
      const typeCards = [];

      for (const variant of product.variants || []) {
        const sourceOption = variant.option || variant.color;
        const { material, style } = parseKidsLabel(sourceOption);
        const styleId = `${config.slug}-${slugify(style)}`;
        const existingGroup = styleGroups.get(styleId) || {
          id: styleId,
          productId: product._id,
          category: product.category,
          categorySlug: config.slug,
          categoryDisplayName: config.displayName,
          productName: product.name,
          title: style,
          description: `${style} in soft fabrics with sizes from Zero Size to L Size.`,
          image: pickDisplayImage(variant.imageUrl, productImage, kidsStyleImages[style], config.image, fallbackImage),
          attributeLabel: 'Material',
          variants: [],
        };

        existingGroup.variants.push({
          ...variant,
          option: material,
          material,
          style,
          imageUrl: pickDisplayImage(variant.imageUrl, productImage, kidsStyleImages[style], config.image, fallbackImage),
        });
        styleGroups.set(styleId, existingGroup);

        typeCards.push({
          id: `${styleId}-${slugify(material)}`,
          routeId: styleId,
          categorySlug: config.slug,
          title: `${material} - ${style}`,
          description: `${style} set in ${material.toLowerCase()} fabric.`,
          image: pickDisplayImage(
            (product.variants || []).find((item) => (item.option || item.color) === sourceOption && item.imageUrl)?.imageUrl,
            productImage,
            kidsStyleImages[style],
            config.image,
            fallbackImage
          ),
          preferredOption: material,
          startingPrice: getStartingPrice(
            (product.variants || []).filter((item) => (item.option || item.color) === sourceOption)
          ),
        });
      }

      const uniqueCards = Array.from(
        new Map(typeCards.map((card) => [card.id, card])).values()
      );
      const groupList = Array.from(styleGroups.values()).map((group) => ({
        ...group,
        startingPrice: getStartingPrice(group.variants),
      }));

      categories.push({
        id: config.slug,
        slug: config.slug,
        title: config.displayName,
        description: config.description,
        image: categoryImage,
        accent: config.accent,
        startingPrice: getStartingPrice(product.variants || []),
        itemCount: uniqueCards.length,
        typeCards: uniqueCards,
      });
      typeGroups.push(...groupList);
    }

    if (product.category === 'Women Camisole/slip') {
      const typeId = `${config.slug}-slips`;
      const variants = (product.variants || []).map((variant) => ({
        ...variant,
        option: variant.option || variant.color,
        style: product.name,
        imageUrl: pickDisplayImage(variant.imageUrl, productImage, config.image, fallbackImage),
      }));
      const typeOptions = Array.from(new Set(variants.map((variant) => variant.option)));
      const typeCards = typeOptions.map((option) => ({
        id: `${typeId}-${slugify(option)}`,
        routeId: typeId,
        categorySlug: config.slug,
        title: option,
        description: `${option} slip styling with lengths from 75 CM to 100 CM.`,
        image: pickDisplayImage(
          variants.find((variant) => variant.option === option && variant.imageUrl)?.imageUrl,
          productImage,
          womenTypeImages[option],
          config.image,
          fallbackImage
        ),
        preferredOption: option,
        startingPrice: getStartingPrice(variants.filter((variant) => variant.option === option)),
      }));

      categories.push({
        id: config.slug,
        slug: config.slug,
        title: config.displayName,
        description: config.description,
        image: categoryImage,
        accent: config.accent,
        startingPrice: getStartingPrice(variants),
        itemCount: typeCards.length,
        typeCards,
      });
      typeGroups.push({
        id: typeId,
        productId: product._id,
        category: product.category,
        categorySlug: config.slug,
        categoryDisplayName: config.displayName,
        productName: product.name,
        title: product.name,
        description: 'Comfortable slips with adjustable sizing and two easy-to-shop type options.',
        image: pickDisplayImage(variants.find((variant) => variant.imageUrl)?.imageUrl, productImage, fallbackImage),
        attributeLabel: 'Type',
        variants,
        startingPrice: getStartingPrice(variants),
      });
    }
  }

  const categoryOrder = ['kids-wear', 'women-slips'];

  categories.sort(
    (a, b) => categoryOrder.indexOf(a.slug) - categoryOrder.indexOf(b.slug)
  );
  typeGroups.sort((a, b) => a.title.localeCompare(b.title));

  return {
    categories,
    typeGroups,
  };
};
