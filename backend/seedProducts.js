import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from './models/Product.js';

dotenv.config();

const products = [
  // Beverages (comparisonGroup: "beverages")
  {
    id: 1,
    title: 'Fresh Mango Juice 500ml',
    price: 120,
    image_url: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=500',
    description: 'Sweet natural mango drink for refreshing breakfast and summer hydration.',
    category: 'Beverages',
    comparisonGroup: 'beverages',
    unit: '500ml',
    stockByBranch: {
      'Gazipur Main Branch': 18,
      'Uttara Hub': 12,
      'Gulshan Express': 9,
      'Daffodil Smart Outlet': 22
    }
  },
  {
    id: 2,
    title: 'Mineral Water 500ml',
    price: 20,
    image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=500',
    description: 'Clean portable bottled drinking water for travel, class, and daily use.',
    category: 'Beverages',
    comparisonGroup: 'beverages',
    unit: '500ml',
    stockByBranch: {
      'Gazipur Main Branch': 50,
      'Uttara Hub': 40,
      'Gulshan Express': 35,
      'Daffodil Smart Outlet': 60
    }
  },
  {
    id: 3,
    title: 'Energy Drink Can 250ml',
    price: 80,
    image_url: 'https://images.unsplash.com/photo-1622543925917-763c34d1a86e?w=500',
    description: 'Caffeinated energy drink for late-night study, sports, and quick alertness.',
    category: 'Beverages',
    comparisonGroup: 'beverages',
    unit: '250ml',
    stockByBranch: {
      'Gazipur Main Branch': 14,
      'Uttara Hub': 0,
      'Gulshan Express': 20,
      'Daffodil Smart Outlet': 25
    }
  },
  {
    id: 4,
    title: 'Chocolate Milk 250ml',
    price: 50,
    image_url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500',
    description: 'Creamy cocoa milk drink suitable as a morning breakfast beverage.',
    category: 'Beverages',
    comparisonGroup: 'beverages',
    unit: '250ml',
    stockByBranch: {
      'Gazipur Main Branch': 24,
      'Uttara Hub': 15,
      'Gulshan Express': 10,
      'Daffodil Smart Outlet': 28
    }
  },
  {
    id: 5,
    title: 'Orange Juice Box 1L',
    price: 210,
    image_url: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=500',
    description: 'Vitamin C rich orange juice pack for family breakfast and daily refreshment.',
    category: 'Beverages',
    comparisonGroup: 'beverages',
    unit: '1L',
    stockByBranch: {
      'Gazipur Main Branch': 12,
      'Uttara Hub': 9,
      'Gulshan Express': 15,
      'Daffodil Smart Outlet': 0
    }
  },
  {
    id: 6,
    title: 'Cold Brew Iced Coffee 300ml',
    price: 110,
    image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500',
    description: 'Chilled ready-to-drink coffee bottle for portable morning or afternoon energy.',
    category: 'Beverages',
    comparisonGroup: 'beverages',
    unit: '300ml',
    stockByBranch: {
      'Gazipur Main Branch': 8,
      'Uttara Hub': 7,
      'Gulshan Express': 16,
      'Daffodil Smart Outlet': 12
    }
  },

  // Hot Drinks (comparisonGroup: "hot-drinks")
  {
    id: 7,
    title: 'Green Tea Bags (25 pcs)',
    price: 160,
    image_url: 'https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?w=500',
    description: 'Light herbal green tea bags for morning freshness and wellness routines.',
    category: 'Beverages',
    comparisonGroup: 'hot-drinks',
    unit: '25 bags',
    stockByBranch: {
      'Gazipur Main Branch': 20,
      'Uttara Hub': 18,
      'Gulshan Express': 14,
      'Daffodil Smart Outlet': 15
    }
  },
  {
    id: 8,
    title: 'Instant Black Coffee Jar 100g',
    price: 320,
    image_url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500',
    description: 'Rich roasted instant coffee for strong morning boost and study sessions.',
    category: 'Beverages',
    comparisonGroup: 'hot-drinks',
    unit: '100g',
    stockByBranch: {
      'Gazipur Main Branch': 10,
      'Uttara Hub': 12,
      'Gulshan Express': 14,
      'Daffodil Smart Outlet': 16
    }
  },
  {
    id: 9,
    title: 'Classic Milk Tea Premix 200g',
    price: 135,
    image_url: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=500',
    description: 'Quick creamy milk tea powder for evening snacks and busy mornings.',
    category: 'Beverages',
    comparisonGroup: 'hot-drinks',
    unit: '200g',
    stockByBranch: {
      'Gazipur Main Branch': 22,
      'Uttara Hub': 16,
      'Gulshan Express': 0,
      'Daffodil Smart Outlet': 20
    }
  },

  // Breakfast & Cereals (comparisonGroup: "breakfast")
  {
    id: 10,
    title: 'Instant Oatmeal 400g',
    price: 250,
    image_url: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=500',
    description: 'High-fiber rolled oats for a quick and filling healthy breakfast.',
    category: 'Breakfast',
    comparisonGroup: 'breakfast',
    unit: '400g',
    stockByBranch: {
      'Gazipur Main Branch': 16,
      'Uttara Hub': 14,
      'Gulshan Express': 10,
      'Daffodil Smart Outlet': 18
    }
  },
  {
    id: 11,
    title: 'Crunchy Corn Flakes 350g',
    price: 220,
    image_url: 'https://images.unsplash.com/photo-1521483451569-e33803c0330c?w=500',
    description: 'Crispy toasted corn cereal served with milk for fast morning meals.',
    category: 'Breakfast',
    comparisonGroup: 'breakfast',
    unit: '350g',
    stockByBranch: {
      'Gazipur Main Branch': 20,
      'Uttara Hub': 15,
      'Gulshan Express': 12,
      'Daffodil Smart Outlet': 21
    }
  },
  {
    id: 12,
    title: 'Honey Oat Granola 300g',
    price: 275,
    image_url: 'https://images.unsplash.com/photo-1517093728432-a0440f8d45af?w=500',
    description: 'Toasted oats with honey and seeds for breakfast bowls or yogurt.',
    category: 'Breakfast',
    comparisonGroup: 'breakfast',
    unit: '300g',
    stockByBranch: {
      'Gazipur Main Branch': 9,
      'Uttara Hub': 11,
      'Gulshan Express': 14,
      'Daffodil Smart Outlet': 8
    }
  },

  // Bakery & Spreads (comparisonGroup: "bakery-spreads")
  {
    id: 13,
    title: 'Whole Wheat Brown Bread',
    price: 75,
    image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500',
    description: 'Soft whole-wheat bread loaf for toast, sandwiches, and breakfast.',
    category: 'Breakfast',
    comparisonGroup: 'bakery-spreads',
    unit: '400g',
    stockByBranch: {
      'Gazipur Main Branch': 25,
      'Uttara Hub': 18,
      'Gulshan Express': 20,
      'Daffodil Smart Outlet': 30
    }
  },
  {
    id: 14,
    title: 'Creamy Peanut Butter 340g',
    price: 340,
    image_url: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=500',
    description: 'Smooth roasted peanut spread for bread toast, smoothies, and protein snacks.',
    category: 'Breakfast',
    comparisonGroup: 'bakery-spreads',
    unit: '340g',
    stockByBranch: {
      'Gazipur Main Branch': 10,
      'Uttara Hub': 12,
      'Gulshan Express': 15,
      'Daffodil Smart Outlet': 9
    }
  },
  {
    id: 15,
    title: 'Pure Natural Honey 250g',
    price: 290,
    image_url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500',
    description: 'Natural honey jar for tea, oats, pancakes, and everyday sweetness.',
    category: 'Breakfast',
    comparisonGroup: 'bakery-spreads',
    unit: '250g',
    stockByBranch: {
      'Gazipur Main Branch': 14,
      'Uttara Hub': 10,
      'Gulshan Express': 16,
      'Daffodil Smart Outlet': 12
    }
  },
  {
    id: 16,
    title: 'Farm Fresh Eggs (12 pcs)',
    price: 155,
    image_url: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=500',
    description: 'Fresh farm eggs for boiled breakfast, omelettes, and cooking.',
    category: 'Breakfast',
    comparisonGroup: 'bakery-spreads',
    unit: '12 pcs',
    stockByBranch: {
      'Gazipur Main Branch': 30,
      'Uttara Hub': 25,
      'Gulshan Express': 20,
      'Daffodil Smart Outlet': 35
    }
  },

  // Fresh Fruits (comparisonGroup: "fruits")
  {
    id: 17,
    title: 'Fresh Red Apple 1kg',
    price: 180,
    image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500',
    description: 'Crisp red apples for healthy snacking, fruit bowls, and lunchboxes.',
    category: 'Fruits',
    comparisonGroup: 'fruits',
    unit: '1kg',
    stockByBranch: {
      'Gazipur Main Branch': 18,
      'Uttara Hub': 14,
      'Gulshan Express': 22,
      'Daffodil Smart Outlet': 16
    }
  },
  {
    id: 18,
    title: 'Ripe Sagar Banana (1 Dozen)',
    price: 110,
    image_url: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500',
    description: 'Ripe bananas for quick morning energy, smoothies, and light snacks.',
    category: 'Fruits',
    comparisonGroup: 'fruits',
    unit: '12 pcs',
    stockByBranch: {
      'Gazipur Main Branch': 25,
      'Uttara Hub': 20,
      'Gulshan Express': 15,
      'Daffodil Smart Outlet': 30
    }
  },
  {
    id: 19,
    title: 'Fresh Sweet Malta 1kg',
    price: 210,
    image_url: 'https://images.unsplash.com/photo-1547514701-42782101795e?w=500',
    description: 'Juicy sweet malta citrus fruit rich in vitamin C.',
    category: 'Fruits',
    comparisonGroup: 'fruits',
    unit: '1kg',
    stockByBranch: {
      'Gazipur Main Branch': 12,
      'Uttara Hub': 10,
      'Gulshan Express': 18,
      'Daffodil Smart Outlet': 8
    }
  },
  {
    id: 20,
    title: 'Seedless Green Grapes 500g',
    price: 195,
    image_url: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=500',
    description: 'Sweet seedless green grapes for easy snacking and dessert.',
    category: 'Fruits',
    comparisonGroup: 'fruits',
    unit: '500g',
    stockByBranch: {
      'Gazipur Main Branch': 8,
      'Uttara Hub': 7,
      'Gulshan Express': 12,
      'Daffodil Smart Outlet': 0
    }
  },

  // Snacks & Nuts (comparisonGroup: "snacks")
  {
    id: 21,
    title: 'Salted Digestive Biscuits 250g',
    price: 70,
    image_url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500',
    description: 'Light wheat biscuits ideal for tea time and everyday snacking.',
    category: 'Snacks',
    comparisonGroup: 'snacks',
    unit: '250g',
    stockByBranch: {
      'Gazipur Main Branch': 35,
      'Uttara Hub': 28,
      'Gulshan Express': 22,
      'Daffodil Smart Outlet': 40
    }
  },
  {
    id: 22,
    title: 'Dark Chocolate Bar 100g',
    price: 190,
    image_url: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?w=500',
    description: 'Rich cocoa dark chocolate bar for sweet cravings and treats.',
    category: 'Snacks',
    comparisonGroup: 'snacks',
    unit: '100g',
    stockByBranch: {
      'Gazipur Main Branch': 14,
      'Uttara Hub': 16,
      'Gulshan Express': 24,
      'Daffodil Smart Outlet': 12
    }
  },
  {
    id: 23,
    title: 'Roasted Almonds Pack 200g',
    price: 310,
    image_url: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=500',
    description: 'Crunchy roasted almonds for study breaks, energy, and healthy snacking.',
    category: 'Snacks',
    comparisonGroup: 'snacks',
    unit: '200g',
    stockByBranch: {
      'Gazipur Main Branch': 11,
      'Uttara Hub': 12,
      'Gulshan Express': 18,
      'Daffodil Smart Outlet': 9
    }
  },
  {
    id: 24,
    title: 'Spicy Potato Chips 75g',
    price: 35,
    image_url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=500',
    description: 'Crispy masala potato chips for quick snacks and hangouts.',
    category: 'Snacks',
    comparisonGroup: 'snacks',
    unit: '75g',
    stockByBranch: {
      'Gazipur Main Branch': 45,
      'Uttara Hub': 35,
      'Gulshan Express': 30,
      'Daffodil Smart Outlet': 50
    }
  },
  {
    id: 25,
    title: 'Protein Granola Bar (Pack of 4)',
    price: 240,
    image_url: 'https://images.unsplash.com/photo-1622484212850-eb596d769edc?w=500',
    description: 'Portable oat and nut bars for quick energy between classes or work.',
    category: 'Snacks',
    comparisonGroup: 'snacks',
    unit: '4 bars',
    stockByBranch: {
      'Gazipur Main Branch': 12,
      'Uttara Hub': 10,
      'Gulshan Express': 15,
      'Daffodil Smart Outlet': 18
    }
  },

  // Groceries & Cooking (comparisonGroup: "groceries")
  {
    id: 26,
    title: 'Miniket Premium Rice 5kg',
    price: 390,
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500',
    description: 'Everyday fine white rice for daily lunch and dinner meals.',
    category: 'Groceries',
    comparisonGroup: 'groceries',
    unit: '5kg',
    stockByBranch: {
      'Gazipur Main Branch': 20,
      'Uttara Hub': 18,
      'Gulshan Express': 15,
      'Daffodil Smart Outlet': 22
    }
  },
  {
    id: 27,
    title: 'Red Lentils (Masoor Dal) 1kg',
    price: 145,
    image_url: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=500',
    description: 'Quick-cooking lentils for everyday curry and dal meals.',
    category: 'Groceries',
    comparisonGroup: 'groceries',
    unit: '1kg',
    stockByBranch: {
      'Gazipur Main Branch': 28,
      'Uttara Hub': 22,
      'Gulshan Express': 19,
      'Daffodil Smart Outlet': 25
    }
  },
  {
    id: 28,
    title: 'Soybean Cooking Oil 2L',
    price: 340,
    image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500',
    description: 'Refined cooking oil for daily frying, stir-fry, and curry preparation.',
    category: 'Groceries',
    comparisonGroup: 'groceries',
    unit: '2L',
    stockByBranch: {
      'Gazipur Main Branch': 24,
      'Uttara Hub': 20,
      'Gulshan Express': 16,
      'Daffodil Smart Outlet': 28
    }
  },
  {
    id: 29,
    title: 'Extra Virgin Olive Oil 500ml',
    price: 680,
    image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500',
    description: 'Cold-pressed olive oil for salads, light cooking, and healthy meals.',
    category: 'Groceries',
    comparisonGroup: 'groceries',
    unit: '500ml',
    stockByBranch: {
      'Gazipur Main Branch': 7,
      'Uttara Hub': 9,
      'Gulshan Express': 14,
      'Daffodil Smart Outlet': 0
    }
  },
  {
    id: 30,
    title: 'Instant Masala Noodles (8 Pack)',
    price: 165,
    image_url: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=500',
    description: 'Fast masala noodles pack for quick student or late-evening meals.',
    category: 'Groceries',
    comparisonGroup: 'groceries',
    unit: '8 packs',
    stockByBranch: {
      'Gazipur Main Branch': 32,
      'Uttara Hub': 26,
      'Gulshan Express': 20,
      'Daffodil Smart Outlet': 45
    }
  },

  // Personal Care (comparisonGroup: "personal-care")
  {
    id: 31,
    title: 'Herbal Anti-Dandruff Shampoo 340ml',
    price: 295,
    image_url: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500',
    description: 'Gentle cleansing shampoo for scalp care and clean hair.',
    category: 'Personal Care',
    comparisonGroup: 'personal-care',
    unit: '340ml',
    stockByBranch: {
      'Gazipur Main Branch': 15,
      'Uttara Hub': 14,
      'Gulshan Express': 18,
      'Daffodil Smart Outlet': 20
    }
  },
  {
    id: 32,
    title: 'Mint Fresh Toothpaste 150g',
    price: 115,
    image_url: 'https://images.unsplash.com/photo-1559599101-f09722fb4948?w=500',
    description: 'Daily mint toothpaste for oral freshness and cavity care.',
    category: 'Personal Care',
    comparisonGroup: 'personal-care',
    unit: '150g',
    stockByBranch: {
      'Gazipur Main Branch': 30,
      'Uttara Hub': 25,
      'Gulshan Express': 22,
      'Daffodil Smart Outlet': 35
    }
  },
  {
    id: 33,
    title: 'Antibacterial Hand Wash 250ml',
    price: 95,
    image_url: 'https://images.unsplash.com/photo-1584305574647-0cc949a2bb9f?w=500',
    description: 'Liquid hand soap pump for daily hand hygiene at home or office.',
    category: 'Personal Care',
    comparisonGroup: 'personal-care',
    unit: '250ml',
    stockByBranch: {
      'Gazipur Main Branch': 22,
      'Uttara Hub': 18,
      'Gulshan Express': 20,
      'Daffodil Smart Outlet': 25
    }
  },

  // Household & Study (comparisonGroup: "household-study")
  {
    id: 34,
    title: 'Liquid Dishwashing Gel 500ml',
    price: 130,
    image_url: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=500',
    description: 'Dishwashing liquid for cleaning plates, cups, and kitchen utensils.',
    category: 'Household',
    comparisonGroup: 'household-study',
    unit: '500ml',
    stockByBranch: {
      'Gazipur Main Branch': 20,
      'Uttara Hub': 18,
      'Gulshan Express': 15,
      'Daffodil Smart Outlet': 22
    }
  },
  {
    id: 35,
    title: 'Facial Tissue Box (120 Pulls)',
    price: 65,
    image_url: 'https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=500',
    description: 'Soft facial tissues for study desk, dining table, and everyday use.',
    category: 'Household',
    comparisonGroup: 'household-study',
    unit: '120 pulls',
    stockByBranch: {
      'Gazipur Main Branch': 40,
      'Uttara Hub': 35,
      'Gulshan Express': 30,
      'Daffodil Smart Outlet': 45
    }
  },
  {
    id: 36,
    title: 'A4 Spiral Notebook & Gel Pen Set',
    price: 140,
    image_url: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=500',
    description: 'Ruled spiral notebook with gel pens for university lectures and notes.',
    category: 'Stationery',
    comparisonGroup: 'household-study',
    unit: '1 set',
    stockByBranch: {
      'Gazipur Main Branch': 15,
      'Uttara Hub': 12,
      'Gulshan Express': 10,
      'Daffodil Smart Outlet': 50
    }
  }
];

const seed = async () => {
  try {
    const uri = process.env.MONGODB_URI || process.env.MONGO_URI;
    if (!uri) {
      throw new Error('MONGODB_URI or MONGO_URI missing in backend/.env');
    }

    await mongoose.connect(uri);
    console.log('Connected to MongoDB!');

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log('Successfully seeded 36 products with branch stocks into MongoDB!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();