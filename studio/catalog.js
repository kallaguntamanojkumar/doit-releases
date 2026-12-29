// The starting points. Each one is a whole shop: its look (layout and style), its banner, the
// promises under it, and sample items to replace. Items are written as rows to keep this short:
// [name, price, category, unit, description, badge, emoji, mrp]. `mrp` is the crossed-out price.
// `stock` names free photos in stock/ (CC0 or public domain, see stock/CREDITS.md) that are copied
// into a new project: a banner photo and pictures for the category tiles.

const R = '₹'
const base = (o) => ({ currency: R, ...o })

export const TEMPLATES = {
  grocery: {
    id: 'grocery',
    name: 'Grocery store',
    blurb: 'Vegetables, fruit, dairy and staples, with a cart and ordering on WhatsApp.',
    icon: '🛒',
    config: {
      stock: {'hero': 'grocery/hero.webp', 'cats': {'Vegetables': 'grocery/cat-vegetables.webp', 'Dairy and eggs': 'grocery/cat-dairy-and-eggs.webp'}},
      business: base({
        name: 'Fresh Basket',
        tagline: 'Fresh groceries, delivered to your door',
        banner: 'Fresh from the farm to your kitchen',
        offer: 'Free delivery on orders above ₹499',
        perks: ['Delivery within 5 km', 'Picked fresh every morning', 'Pay on delivery', 'Easy replacements'],
        heading: 'Fresh from our shelves',
        about: 'A neighbourhood grocery store. We pick vegetables and fruit every morning and deliver within 5 km.',
        color: '#16a34a', layout: 'store', style: 'modern',
        address: '12 Market Road', hours: 'Every day, 7 am to 9 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: true, upi: '' },
      items: [
        ['Tomato', 40, 'Vegetables', '1 kg', 'Firm, red and ripe.', '', '🍅', 48],
        ['Onion', 35, 'Vegetables', '1 kg', 'Nashik onions, dry and sharp.', '', '🧅'],
        ['Potato', 30, 'Vegetables', '1 kg', '', '', '🥔'],
        ['Spinach', 25, 'Vegetables', 'bunch', 'Tender leaves, washed.', 'Fresh', '🥬'],
        ['Banana', 60, 'Fruit', 'dozen', 'Sweet Robusta bananas.', '', '🍌', 72],
        ['Apple', 180, 'Fruit', '1 kg', 'Crisp and juicy.', 'Fresh', '🍎', 220],
        ['Mango', 150, 'Fruit', '1 kg', 'Ripened naturally.', 'Seasonal', '🥭'],
        ['Milk', 32, 'Dairy and eggs', '500 ml', 'Full-cream, pasteurised.', '', '🥛'],
        ['Eggs', 84, 'Dairy and eggs', 'dozen', 'Farm eggs.', '', '🥚', 96],
        ['Paneer', 95, 'Dairy and eggs', '200 g', 'Soft and fresh.', '', '🧀'],
        ['Basmati rice', 120, 'Staples', '1 kg', 'Long grain, aged.', 'Best seller', '🍚', 145],
        ['Toor dal', 150, 'Staples', '1 kg', '', '', '🫘', 170],
        ['Atta', 260, 'Staples', '5 kg', 'Stone-ground whole wheat.', '', '🌾', 295]
      ]
    }
  },
  fashion: {
    id: 'fashion',
    name: 'Fashion boutique',
    blurb: 'Clothes, footwear and accessories with offer prices, like a proper online fashion store.',
    icon: '👗',
    config: {
      stock: {'cats': {'Women': 'fashion/cat-women.webp'}},
      business: base({
        name: 'Urban Thread',
        tagline: 'Everyday style, made affordable',
        banner: 'New season. New you.',
        offer: 'End of season sale: up to 40% off',
        perks: ['Free shipping above ₹999', '7-day easy returns', 'Cash on delivery', 'Quality checked'],
        heading: 'Explore the collection',
        about: 'A family-run fashion store. We pick every piece ourselves, and if the fit is not right you can return it within 7 days.',
        color: '#be185d', layout: 'store', style: 'elegant',
        address: '3 Fashion Street', hours: 'Every day, 10 am to 9 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Cotton crew-neck tee', 499, 'Men', 'S to XXL', 'Soft 100% cotton, pre-shrunk.', 'Best seller', '👕', 799],
        ['Slim-fit jeans', 1299, 'Men', '28 to 38', 'Stretch denim that keeps its shape.', '', '👖', 1999],
        ['Linen shirt', 999, 'Men', 'S to XL', 'Breathable and light.', 'New', '👔', 1499],
        ['Floral summer dress', 1199, 'Women', 'XS to L', 'Knee-length, with pockets.', 'New', '👗', 1799],
        ['Cotton kurta set', 1499, 'Women', 'S to XL', 'Kurta, pant and dupatta.', '', '🥻', 2299],
        ['Silk saree', 3499, 'Women', '6.3 m', 'Handloom, with blouse piece.', 'Premium', '🥻', 4999],
        ['White sneakers', 1799, 'Footwear', 'UK 6 to 11', 'Cushioned sole, all-day comfort.', 'Best seller', '👟', 2799],
        ['Leather sandals', 1099, 'Footwear', 'UK 6 to 10', '', '', '🩴', 1599],
        ['Canvas tote bag', 599, 'Accessories', 'each', 'Roomy, with a zip pocket.', '', '👜', 899],
        ['Aviator sunglasses', 799, 'Accessories', 'each', 'UV400 protection.', '', '🕶️', 1299],
        ['Analog watch', 1999, 'Accessories', 'each', 'Steel case, leather strap.', '', '⌚', 2999]
      ]
    }
  },
  electronics: {
    id: 'electronics',
    name: 'Electronics and gadgets',
    blurb: 'Phones, audio and accessories with discounts, ratings and a dark, bold look.',
    icon: '🎧',
    config: {
      stock: {'hero': 'electronics/hero.webp', 'cats': {'Audio': 'electronics/cat-audio.webp', 'Accessories': 'electronics/cat-accessories.webp', 'Computers': 'electronics/cat-computers.webp'}},
      business: base({
        name: 'Gadget Hub',
        tagline: 'The latest tech at honest prices',
        banner: 'Upgrade your everyday tech',
        offer: 'Festival offers: extra 10% off on prepaid orders',
        perks: ['1-year brand warranty', 'GST invoice on every order', 'Free delivery above ₹999', '7-day replacement'],
        heading: 'Top deals',
        about: 'An authorised reseller of phones and accessories. Every product is sealed and comes with a warranty card and GST bill.',
        color: '#2563eb', layout: 'store', style: 'bold',
        address: '45 Electronics Market', hours: 'Every day, 10 am to 9 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: true, upi: '' },
      items: [
        ['Wireless earbuds', 1499, 'Audio', 'each', '30-hour battery, touch controls.', 'Best seller', '🎧', 2999],
        ['Bluetooth speaker', 1999, 'Audio', 'each', 'Waterproof, 12-hour playtime.', '', '🔊', 3499],
        ['Neckband earphones', 799, 'Audio', 'each', 'Clear calls, fast charge.', '', '🎧', 1299],
        ['Smartwatch', 2499, 'Wearables', 'each', 'AMOLED display, heart-rate and SpO2.', 'New', '⌚', 4999],
        ['Fitness band', 1299, 'Wearables', 'each', '14-day battery.', '', '⌚', 1999],
        ['Power bank 20000 mAh', 1699, 'Charging', 'each', '22.5 W fast charging.', 'Top rated', '🔋', 2499],
        ['Fast charger 33 W', 699, 'Charging', 'each', 'With a Type-C cable.', '', '🔌', 999],
        ['Braided Type-C cable', 299, 'Charging', '1.5 m', '', '', '🔌', 499],
        ['Phone case', 399, 'Accessories', 'each', 'Shock-proof, clear back.', '', '📱', 699],
        ['Wireless keyboard and mouse', 1199, 'Computers', 'combo', 'Quiet keys, 2.4 GHz.', '', '⌨️', 1799],
        ['Full HD webcam', 1599, 'Computers', 'each', 'Built-in mic and privacy cover.', '', '📷', 2499]
      ]
    }
  },
  parts: {
    id: 'parts',
    name: 'Spare parts and accessories',
    blurb: 'Bike or car parts by category, with the models each fits. Customers order by WhatsApp.',
    icon: '🔧',
    config: {
      stock: {'hero': 'parts/hero.webp', 'cats': {'Drive': 'parts/cat-drive.webp', 'Brakes': 'parts/cat-brakes.webp', 'Engine': 'parts/cat-engine.webp'}},
      business: base({
        name: 'Ravi Bike Works',
        tagline: 'Genuine bike spares and quick service',
        banner: 'The right part, the first time',
        offer: 'Tell us your bike and we confirm the fit before you pay',
        perks: ['Genuine parts only', 'Fit confirmed before you pay', 'Same-day pick-up', 'Warranty on electricals'],
        heading: 'Spare parts',
        about: 'A bike workshop with spares for the common 100 to 160 cc models. Tell us your bike and we will confirm the fit before you pay.',
        color: '#ea580c', layout: 'store', style: 'bold',
        address: '4 Service Lane', hours: 'Monday to Saturday, 9 am to 7 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Chain and sprocket kit', 1850, 'Drive', 'set', 'Heavy-duty, pre-lubricated.', 'Splendor, Passion', '⛓️', 2200],
        ['Front brake pads', 320, 'Brakes', 'pair', '', 'Pulsar 150', '🛑', 400],
        ['Rear brake shoes', 280, 'Brakes', 'pair', '', 'Splendor', '🛑'],
        ['Engine oil 10W-30', 540, 'Engine', '1 L', 'Semi-synthetic.', '', '🛢️', 620],
        ['Air filter', 260, 'Engine', 'each', '', 'Pulsar 150', '🌀'],
        ['Spark plug', 180, 'Engine', 'each', 'Iridium tip.', '', '⚡', 220],
        ['Clutch cable', 150, 'Drive', 'each', '', 'Splendor, Passion', '〰️'],
        ['Headlight bulb H4', 220, 'Electrical', 'each', '60/55 W.', '', '💡', 280],
        ['Battery 12V 5Ah', 1450, 'Electrical', 'each', 'Sealed, maintenance-free.', '1 year warranty', '🔋', 1750]
      ]
    }
  },
  restaurant: {
    id: 'restaurant',
    name: 'Restaurant or hotel menu',
    blurb: 'A menu by section with veg and non-veg marks, a cart and orders on WhatsApp.',
    icon: '🍽️',
    config: {
      stock: {'hero': 'restaurant/hero.webp', 'cats': {}},
      business: base({
        name: 'Spice Route',
        tagline: 'Home-style food, cooked fresh',
        banner: 'Hungry? Order in a minute',
        offer: 'Dine-in, pick-up or delivery within 4 km',
        perks: ['Cooked fresh to order', 'Hot at your door', 'Pure veg kitchen section', 'Party orders welcome'],
        heading: 'Our menu',
        about: 'Family restaurant serving South Indian meals and North Indian curries. Order for dine-in, pick-up or delivery.',
        color: '#dc2626', layout: 'menu', style: 'modern',
        address: '8 Temple Street', hours: 'Every day, 11 am to 11 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Paneer tikka', 260, 'Starters', 'plate', 'Charred in the tandoor.', 'Veg', '🧀'],
        ['Chicken 65', 280, 'Starters', 'plate', 'Spicy and crisp.', 'Non-veg', '🍗'],
        ['Gobi manchurian', 190, 'Starters', 'plate', 'Crisp, tossed in a tangy sauce.', 'Veg', '🥦'],
        ['Veg biryani', 220, 'Mains', 'plate', 'With raita.', 'Veg', '🍛'],
        ['Chicken biryani', 300, 'Mains', 'plate', 'Dum-cooked, with raita.', 'Non-veg', '🍛'],
        ['Butter chicken', 320, 'Mains', 'bowl', 'Creamy tomato gravy.', 'Non-veg', '🍗'],
        ['Dal tadka', 180, 'Mains', 'bowl', '', 'Veg', '🥣'],
        ['Butter naan', 50, 'Breads', 'each', '', 'Veg', '🫓'],
        ['Gulab jamun', 90, 'Desserts', '2 pieces', '', 'Veg', '🍮'],
        ['Masala chai', 30, 'Drinks', 'cup', '', 'Veg', '☕'],
        ['Fresh lime soda', 60, 'Drinks', 'glass', 'Sweet or salted.', 'Veg', '🍋']
      ]
    }
  },
  bakery: {
    id: 'bakery',
    name: 'Bakery and cakes',
    blurb: 'Cakes, pastries and breads, with custom-cake orders on WhatsApp.',
    icon: '🎂',
    config: {
      stock: {'hero': 'bakery/hero.webp', 'cats': {'Cakes': 'bakery/cat-cakes.webp'}},
      business: base({
        name: 'Sweet Crumbs',
        tagline: 'Baked fresh every morning',
        banner: 'Cakes for every celebration',
        offer: 'Order a custom cake 24 hours ahead',
        perks: ['Eggless on request', 'Baked fresh daily', 'Midnight delivery available', 'Custom messages free'],
        heading: 'From our oven',
        about: 'A small home bakery. Everything is baked to order with real butter, and cakes can be made eggless.',
        color: '#db2777', layout: 'store', style: 'elegant',
        address: '9 Rose Garden Lane', hours: 'Every day, 8 am to 9 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Chocolate truffle cake', 750, 'Cakes', '1 kg', 'Rich dark chocolate ganache.', 'Best seller', '🎂', 850],
        ['Black forest cake', 650, 'Cakes', '1 kg', 'Cherries and whipped cream.', '', '🍰'],
        ['Red velvet cake', 850, 'Cakes', '1 kg', 'Cream-cheese frosting.', 'New', '🎂', 950],
        ['Cupcakes', 360, 'Pastries', 'box of 6', 'Assorted flavours.', '', '🧁'],
        ['Butter croissant', 90, 'Pastries', 'each', 'Flaky and golden.', '', '🥐'],
        ['Chocolate brownie', 80, 'Pastries', 'each', 'Fudgy, with walnuts.', '', '🍫'],
        ['Whole wheat bread', 60, 'Breads', 'loaf', 'No maida.', '', '🍞'],
        ['Garlic bread', 120, 'Breads', '4 pieces', '', '', '🥖'],
        ['Butter cookies', 220, 'Cookies', '250 g', 'Melt-in-the-mouth.', '', '🍪', 260],
        ['Doughnuts', 280, 'Cookies', 'box of 4', 'Glazed and filled.', '', '🍩']
      ]
    }
  },
  pharmacy: {
    id: 'pharmacy',
    name: 'Pharmacy and wellness',
    blurb: 'Health and wellness products, with a clean, trustworthy look.',
    icon: '💊',
    config: {
      stock: {'hero': 'pharmacy/hero.webp', 'cats': {'Hygiene': 'pharmacy/cat-hygiene.webp'}},
      business: base({
        name: 'CareWell Pharmacy',
        tagline: 'Your neighbourhood health store',
        banner: 'Health essentials, delivered',
        offer: 'Free home delivery within 3 km',
        perks: ['Genuine products', 'Prescription medicines checked by a pharmacist', 'Home delivery', 'Open late'],
        heading: 'Health and wellness',
        about: 'A licensed pharmacy. Send us your prescription on WhatsApp and our pharmacist will confirm your order before it is packed.',
        color: '#0d9488', layout: 'store', style: 'modern',
        address: '17 Hospital Road', hours: 'Every day, 8 am to 11 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Vitamin C tablets', 220, 'Vitamins', 'strip of 15', 'Chewable, orange flavour.', '', '🍊', 260],
        ['Multivitamin', 399, 'Vitamins', 'bottle of 60', 'Daily support for adults.', 'Best seller', '💊', 480],
        ['Digital thermometer', 249, 'Devices', 'each', 'Accurate in 10 seconds.', '', '🌡️', 349],
        ['BP monitor', 1599, 'Devices', 'each', 'Upper-arm, with memory.', '', '🩺', 2199],
        ['Pulse oximeter', 799, 'Devices', 'each', '', '', '📟', 1199],
        ['Hand sanitiser', 99, 'Hygiene', '200 ml', '70% alcohol.', '', '🧴'],
        ['Face masks', 149, 'Hygiene', 'box of 50', '3-layer, disposable.', '', '😷', 199],
        ['First-aid kit', 449, 'First aid', 'each', '40 essentials.', '', '🩹', 599],
        ['Glucose powder', 135, 'Nutrition', '500 g', 'Orange flavour.', '', '🥤']
      ]
    }
  },
  jewellery: {
    id: 'jewellery',
    name: 'Jewellery',
    blurb: 'A refined, serif look for rings, necklaces and gifts.',
    icon: '💍',
    config: {
      stock: {'hero': 'jewellery/hero.webp', 'cats': {'Rings': 'jewellery/cat-rings.webp', 'Earrings': 'jewellery/cat-earrings.webp', 'Silver': 'jewellery/cat-silver.webp', 'Necklaces': 'jewellery/cat-necklaces.webp'}},
      business: base({
        name: 'Aarna Jewels',
        tagline: 'Fine jewellery for every occasion',
        banner: 'Crafted to be treasured',
        offer: 'Making charges waived on your first order',
        perks: ['Hallmarked jewellery', 'Lifetime exchange', 'Insured delivery', 'Gift packaging'],
        heading: 'The collection',
        about: 'A family jeweller for three generations. All gold is BIS hallmarked, and we offer free cleaning for life.',
        color: '#a16207', layout: 'store', style: 'elegant',
        address: '2 Jewellers Row', hours: 'Every day, 10:30 am to 8:30 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: true, upi: '' },
      items: [
        ['Solitaire ring', 24999, 'Rings', 'each', '18k gold with a lab-grown diamond.', 'Bestseller', '💍', 29999],
        ['Gold band', 12999, 'Rings', 'each', 'Plain 22k band.', '', '💍'],
        ['Pearl necklace', 8999, 'Necklaces', 'each', 'Freshwater pearls with a gold clasp.', '', '📿', 10999],
        ['Temple choker', 18999, 'Necklaces', 'each', 'Antique finish.', 'New', '📿'],
        ['Jhumka earrings', 3499, 'Earrings', 'pair', 'Handcrafted, light to wear.', '', '✨', 4299],
        ['Diamond studs', 9999, 'Earrings', 'pair', '', '', '💎', 12499],
        ['Silver anklet', 1999, 'Silver', 'pair', '92.5 sterling silver.', '', '✨'],
        ['Kada bracelet', 15999, 'Bracelets', 'each', '22k gold.', '', '⭕']
      ]
    }
  },
  decor: {
    id: 'decor',
    name: 'Home and furniture',
    blurb: 'Furniture, lighting and decor, with a calm, premium look.',
    icon: '🛋️',
    config: {
      stock: {'hero': 'decor/hero.webp', 'cats': {'Living room': 'decor/cat-living-room.webp'}},
      business: base({
        name: 'Hearth & Home',
        tagline: 'Furniture and decor for living well',
        banner: 'Make your house a home',
        offer: 'Free assembly on all furniture',
        perks: ['Free assembly', '1-year furniture warranty', 'Free delivery in the city', '15-day returns'],
        heading: 'Browse by room',
        about: 'We design and sell solid-wood furniture and home decor, made by local craftspeople.',
        color: '#92400e', layout: 'store', style: 'elegant',
        address: '31 Interior Plaza', hours: 'Every day, 10 am to 8 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: true, upi: '' },
      items: [
        ['Three-seater sofa', 28999, 'Living room', 'each', 'Fabric upholstery, solid frame.', 'Best seller', '🛋️', 36999],
        ['Coffee table', 6999, 'Living room', 'each', 'Sheesham wood.', '', '🪑', 8999],
        ['King-size bed', 24999, 'Bedroom', 'each', 'With storage.', '', '🛏️', 31999],
        ['Bedside lamp', 1299, 'Lighting', 'each', 'Warm light, fabric shade.', '', '💡', 1799],
        ['Scented candles', 499, 'Decor', 'set of 3', 'Soy wax.', 'New', '🕯️', 699],
        ['Wall art frame', 1499, 'Decor', 'each', 'Framed, ready to hang.', '', '🖼️', 1999],
        ['Indoor plant with pot', 599, 'Decor', 'each', 'Easy to care for.', '', '🪴'],
        ['Dining chair', 3499, 'Dining', 'each', 'Cushioned seat.', '', '🪑', 4499]
      ]
    }
  },
  books: {
    id: 'books',
    name: 'Books and stationery',
    blurb: 'Books, notebooks and school supplies, with offers and ratings.',
    icon: '📚',
    config: {
      stock: {'hero': 'books/hero.webp', 'cats': {'Books': 'books/cat-books.webp', 'Notebooks': 'books/cat-notebooks.webp', 'Bags': 'books/cat-bags.webp'}},
      business: base({
        name: 'Page Turner',
        tagline: 'Books, notebooks and everything for school',
        banner: 'Back to school, sorted',
        offer: 'Flat 15% off on all notebooks',
        perks: ['Order by class and subject', 'Bulk school orders', 'Free delivery above ₹499', 'Gift wrapping'],
        heading: 'Browse the shelves',
        about: 'A local bookstore for students and readers. We can bundle a full school list for your child, so just send it to us.',
        color: '#4f46e5', layout: 'store', style: 'modern',
        address: '6 College Road', hours: 'Every day, 9 am to 9 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Ruled notebook', 60, 'Notebooks', '172 pages', 'Smooth paper, strong binding.', '', '📓', 75],
        ['Spiral notebook', 120, 'Notebooks', 'each', 'A4, 5 subjects.', '', '📒', 150],
        ['Gel pens', 90, 'Writing', 'pack of 10', 'Smooth ink.', 'Best seller', '🖊️', 120],
        ['Pencil box', 180, 'Writing', 'set', 'Pencils, eraser and sharpener.', '', '✏️'],
        ['School bag', 799, 'Bags', 'each', 'Padded straps, 25 L.', '', '🎒', 1099],
        ['Geometry box', 160, 'Writing', 'each', '', '', '📐'],
        ['Story book collection', 399, 'Books', 'set of 5', 'For ages 6 to 10.', 'Popular', '📚', 550],
        ['Dictionary', 249, 'Books', 'each', 'English to Hindi.', '', '📖']
      ]
    }
  },
  pets: {
    id: 'pets',
    name: 'Pet care and supplies',
    blurb: 'Food, toys and care for dogs and cats, in a friendly style.',
    icon: '🐶',
    config: {
      stock: {'hero': 'pets/hero.webp', 'cats': {'Dogs': 'pets/cat-dogs.webp', 'Aquarium': 'pets/cat-aquarium.webp'}},
      business: base({
        name: 'Happy Paws',
        tagline: 'Everything your pet needs',
        banner: 'Because they are family',
        offer: 'Free delivery on food orders above ₹799',
        perks: ['Vet-approved brands', 'Free delivery above ₹799', 'Regular-order discounts', 'Grooming appointments'],
        heading: 'Pet supplies',
        about: 'A pet store run by animal lovers. We stock trusted food brands and can book grooming for your pet.',
        color: '#0891b2', layout: 'store', style: 'modern',
        address: '14 Park Avenue', hours: 'Every day, 10 am to 8 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Dog food, chicken and rice', 1299, 'Dogs', '3 kg', 'Complete adult nutrition.', 'Best seller', '🐶', 1499],
        ['Chew bones', 249, 'Dogs', 'pack of 5', 'Keeps teeth clean.', '', '🦴'],
        ['Dog collar and leash', 599, 'Dogs', 'set', 'Adjustable, reflective.', '', '🦮', 799],
        ['Cat food, tuna', 899, 'Cats', '2 kg', 'Rich in omega-3.', '', '🐱', 1050],
        ['Cat litter', 449, 'Cats', '5 kg', 'Clumping, low dust.', '', '🧺'],
        ['Scratching post', 1199, 'Cats', 'each', 'Sisal rope.', '', '🐈', 1599],
        ['Fish food', 120, 'Aquarium', '100 g', '', '', '🐟'],
        ['Pet shampoo', 349, 'Grooming', '250 ml', 'Gentle and tear-free.', '', '🧴', 420]
      ]
    }
  },
  florist: {
    id: 'florist',
    name: 'Florist and gifts',
    blurb: 'Bouquets, plants and gifts with a soft, elegant look.',
    icon: '💐',
    config: {
      stock: {'hero': 'florist/hero.webp', 'cats': {'Bouquets': 'florist/cat-bouquets.webp'}},
      business: base({
        name: 'Petal & Stem',
        tagline: 'Fresh flowers for every moment',
        banner: 'Say it with flowers',
        offer: 'Same-day delivery on orders before 2 pm',
        perks: ['Same-day delivery', 'Fresh flowers or a free replacement', 'Handwritten card included', 'Midnight delivery'],
        heading: 'Our flowers',
        about: 'A florist delivering fresh bouquets across the city. Add a message and we will write it on a card by hand.',
        color: '#e11d48', layout: 'store', style: 'elegant',
        address: '5 Garden Street', hours: 'Every day, 7 am to 9 pm'
      }),
      ordering: { cart: true, whatsapp: true, email: false, upi: '' },
      items: [
        ['Red rose bouquet', 799, 'Bouquets', '12 roses', 'Wrapped with greens.', 'Best seller', '🌹', 999],
        ['Mixed seasonal bouquet', 999, 'Bouquets', 'each', 'The best of this week.', '', '💐'],
        ['Sunflower bunch', 599, 'Bouquets', '6 stems', '', 'New', '🌻'],
        ['Orchid in a pot', 1299, 'Plants', 'each', 'Lasts for weeks.', '', '🪻', 1599],
        ['Money plant', 349, 'Plants', 'each', 'In a ceramic pot.', '', '🪴'],
        ['Birthday combo', 1499, 'Gifts', 'combo', 'Bouquet, cake and card.', '', '🎁', 1799],
        ['Chocolate hamper', 899, 'Gifts', 'each', '', '', '🍫']
      ]
    }
  },
  business: {
    id: 'business',
    name: 'Salon and services',
    blurb: 'A simple page for a salon, tutor or clinic: what you offer, prices and how to book.',
    icon: '💇',
    config: {
      stock: {'hero': 'business/hero.webp', 'cats': {}},
      business: base({
        name: 'Glow Studio',
        tagline: 'Hair, skin and beauty, by appointment',
        banner: 'Look good. Feel great.',
        offer: 'First visit: 15% off any service',
        perks: ['Trained stylists', 'Hygienic tools', 'Book on WhatsApp', 'Bridal packages'],
        heading: 'What we offer',
        about: 'A friendly salon with trained stylists. Call or message to book a slot.',
        color: '#7c3aed', layout: 'services', style: 'elegant',
        address: '21 Lake View Road', hours: 'Tuesday to Sunday, 10 am to 8 pm'
      }),
      ordering: { cart: false, whatsapp: true, email: true, upi: '' },
      items: [
        ['Haircut', 300, 'Hair', 'from', 'Wash, cut and style.', '', '✂️'],
        ['Hair colour', 1500, 'Hair', 'from', 'Ammonia-free colour.', '', '🎨'],
        ['Facial', 900, 'Skin', 'from', 'Cleanse, scrub and massage.', '', '✨'],
        ['Manicure and pedicure', 1100, 'Skin', 'from', '', '', '💅'],
        ['Bridal makeup', 8000, 'Makeup', 'from', 'Trial included.', 'Popular', '💄']
      ]
    }
  },
  repair: {
    id: 'repair',
    name: 'Repair and service centre',
    blurb: 'Phone, appliance or vehicle repairs: services with prices and a booking button.',
    icon: '🛠️',
    config: {
      stock: {'hero': 'repair/hero.webp', 'cats': {}},
      business: base({
        name: 'QuickFix Care',
        tagline: 'Fast, honest repairs',
        banner: 'Fixed today. Guaranteed.',
        offer: 'Free diagnosis, pay only if we fix it',
        perks: ['Most repairs the same day', '3-month repair warranty', 'Free pick-up and drop', 'Genuine parts'],
        heading: 'Repair services',
        about: 'A repair centre for phones and small appliances. Bring it in or book a pick-up, and we will call before we start any work.',
        color: '#0f766e', layout: 'services', style: 'bold',
        address: '11 Service Road', hours: 'Monday to Saturday, 10 am to 7 pm'
      }),
      ordering: { cart: false, whatsapp: true, email: false, upi: '' },
      items: [
        ['Phone screen replacement', 1800, 'Phones', 'from', 'Most models, 1 hour.', 'Popular', '📱'],
        ['Phone battery replacement', 900, 'Phones', 'from', '', '', '🔋'],
        ['Laptop service', 1200, 'Laptops', 'from', 'Cleaning, thermal paste and a health check.', '', '💻'],
        ['Mixer grinder repair', 400, 'Appliances', 'from', '', '', '🔧'],
        ['AC service', 599, 'Appliances', 'from', 'At your home.', '', '❄️']
      ]
    }
  }
}
