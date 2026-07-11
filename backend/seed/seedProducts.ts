import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import connectDB from '../src/core/database/db';
import Product from '../src/modules/products/models/Product';
import User from '../src/modules/auth/models/User';

const ADMIN_EMAIL = 'admin@basecamp.gear';
const ADMIN_PASSWORD = 'basecamp-admin-1';

function img(seed: string): string {
  return `https://picsum.photos/seed/${seed}/600/600`;
}

interface SeedProduct {
  name: string;
  category: 'Tents & Shelter' | 'Backpacks' | 'Cookware' | 'Apparel' | 'Footwear' | 'Accessories';
  price: number;
  stock: number;
  rating: number;
  tags?: string[];
  featured?: boolean;
  description: string;
}

const products: SeedProduct[] = [
  // Tents & Shelter
  { name: 'Ridgeline 2P Backpacking Tent', category: 'Tents & Shelter', price: 189.99, stock: 24, rating: 4.7, tags: ['ultralight', '2-person'], featured: true, description: 'A 2-person freestanding tent with a full-coverage rainfly, weighing just 3.2 lbs. Built for three-season backpacking.' },
  { name: 'Summit 4P Family Dome Tent', category: 'Tents & Shelter', price: 249.99, stock: 15, rating: 4.5, tags: ['family', '4-person'], description: 'Roomy dome tent with color-coded poles and two vestibules, perfect for car camping with the family.' },
  { name: 'Featherlight Solo Bivy Shelter', category: 'Tents & Shelter', price: 129.0, stock: 30, rating: 4.3, tags: ['solo', 'ultralight'], description: 'A minimalist single-wall bivy shelter for fast-and-light missions where every ounce counts.' },
  { name: 'Basecamp 6P Cabin Tent', category: 'Tents & Shelter', price: 399.0, stock: 8, rating: 4.6, tags: ['cabin', 'group'], description: 'Near-vertical walls give this 6-person cabin tent standing room and space for cots.' },
  { name: 'Trailhead Camping Tarp 10x10', category: 'Tents & Shelter', price: 59.99, stock: 40, rating: 4.4, tags: ['tarp', 'shelter'], description: 'A versatile ripstop tarp with reinforced grommets for rigging a rain shelter over camp.' },
  { name: 'Alpine Storm 3-Season Tent', category: 'Tents & Shelter', price: 329.0, stock: 12, rating: 4.8, tags: ['mountaineering'], description: 'Reinforced pole structure and a steep rainfly pitch designed to shed wind on exposed ridgelines.' },

  // Backpacks
  { name: 'Summit Pack 45L', category: 'Backpacks', price: 179.0, stock: 22, rating: 4.6, tags: ['multi-day'], featured: true, description: 'A 45-liter top-loading pack with an adjustable torso and a ventilated back panel for multi-day trips.' },
  { name: 'Daybreak 22L Hiking Pack', category: 'Backpacks', price: 79.99, stock: 35, rating: 4.4, tags: ['day-hike'], description: 'Lightweight daypack with a hydration sleeve and trekking pole loops, built for single-day hikes.' },
  { name: 'Expedition 65L Trekking Pack', category: 'Backpacks', price: 259.0, stock: 10, rating: 4.7, tags: ['expedition'], description: 'A 65-liter expedition pack with a removable lid and load-bearing hip belt for extended treks.' },
  { name: 'Urban Trail 28L Commuter Pack', category: 'Backpacks', price: 99.0, stock: 28, rating: 4.3, tags: ['commuter'], description: 'A weather-resistant commuter pack with a padded laptop sleeve that doubles as a light trail pack.' },
  { name: 'Featherweight 18L Running Vest', category: 'Backpacks', price: 89.0, stock: 18, rating: 4.5, tags: ['trail-running'], description: 'A hydration vest with front-mounted flasks and stretch pockets built for fast trail days.' },
  { name: 'Basecamp Duffel 90L', category: 'Backpacks', price: 119.0, stock: 20, rating: 4.2, tags: ['duffel', 'travel'], description: 'A rugged tarpaulin duffel with backpack straps for hauling gear to and from the trailhead.' },

  // Cookware
  { name: 'Titanium Camp Cook Set', category: 'Cookware', price: 69.99, stock: 26, rating: 4.6, tags: ['titanium', 'ultralight'], featured: true, description: 'A nesting titanium pot and pan set that weighs half of comparable steel cookware.' },
  { name: 'Compact Camp Stove', category: 'Cookware', price: 54.0, stock: 32, rating: 4.5, tags: ['stove'], description: 'A screw-top canister stove that boils a liter of water in under 3 minutes and folds to fit in your palm.' },
  { name: 'Insulated Camp Mug 16oz', category: 'Cookware', price: 24.99, stock: 50, rating: 4.7, tags: ['insulated'], description: 'Double-wall stainless steel mug that keeps coffee hot for hours on cold mornings.' },
  { name: 'Collapsible Camp Kettle 1.5L', category: 'Cookware', price: 39.0, stock: 21, rating: 4.3, tags: ['kettle'], description: 'A silicone-body kettle that collapses flat to save pack space when not in use.' },
  { name: 'Backcountry Cutlery Set', category: 'Cookware', price: 18.5, stock: 45, rating: 4.4, tags: ['utensils'], description: 'Lightweight spork, knife, and chopsticks set with a carabiner clip for easy attachment.' },
  { name: 'Cast Iron Camp Skillet 10in', category: 'Cookware', price: 44.99, stock: 17, rating: 4.6, tags: ['cast-iron'], description: 'Pre-seasoned cast iron skillet built to handle open-fire cooking at basecamp.' },

  // Apparel
  { name: 'Alpine Shell Rain Jacket', category: 'Apparel', price: 149.0, stock: 25, rating: 4.7, tags: ['waterproof'], featured: true, description: 'A fully seam-taped waterproof shell with pit zips for venting on steep climbs.' },
  { name: 'Merino Wool Base Layer Top', category: 'Apparel', price: 65.0, stock: 40, rating: 4.8, tags: ['merino', 'base-layer'], description: 'Odor-resistant merino wool base layer that regulates temperature in cold and mild conditions.' },
  { name: 'Trail Fleece Midlayer', category: 'Apparel', price: 89.0, stock: 30, rating: 4.5, tags: ['fleece'], description: 'A grid fleece midlayer that breathes well on climbs while trapping warmth at rest stops.' },
  { name: 'Ripstop Hiking Pants', category: 'Apparel', price: 74.99, stock: 33, rating: 4.4, tags: ['pants'], description: 'Quick-drying ripstop pants with articulated knees and zip-off cargo pockets.' },
  { name: 'Insulated Puffer Vest', category: 'Apparel', price: 99.0, stock: 27, rating: 4.6, tags: ['insulated'], description: 'Synthetic-fill vest that packs into its own pocket and adds core warmth without bulk.' },
  { name: 'Sun Hoody UPF 50+', category: 'Apparel', price: 49.0, stock: 38, rating: 4.5, tags: ['sun-protection'], description: 'Lightweight UPF 50+ hoody with thumbholes, built for long exposed ridge walks.' },

  // Footwear
  { name: 'Traverse Waterproof Hiking Boots', category: 'Footwear', price: 159.0, stock: 20, rating: 4.6, tags: ['waterproof', 'boots'], featured: true, description: 'Mid-cut waterproof boots with an aggressive lug sole for grip on loose terrain.' },
  { name: 'Trailrunner Mesh Hiking Shoes', category: 'Footwear', price: 119.0, stock: 29, rating: 4.5, tags: ['trail-runner'], description: 'Breathable mesh trail shoes built light and fast for day hikes and fastpacking.' },
  { name: 'Alpine Mountaineering Boots', category: 'Footwear', price: 289.0, stock: 9, rating: 4.7, tags: ['mountaineering'], description: 'Crampon-compatible boots with a rigid sole built for glacier travel and steep snow.' },
  { name: 'Camp Sandals', category: 'Footwear', price: 39.99, stock: 42, rating: 4.3, tags: ['camp-shoe'], description: 'Lightweight recovery sandals to let your feet breathe after a long day on trail.' },
  { name: 'Merino Hiking Socks (2-Pack)', category: 'Footwear', price: 22.0, stock: 60, rating: 4.8, tags: ['socks', 'merino'], description: 'Cushioned merino wool hiking socks that resist odor on multi-day trips.' },
  { name: 'Gaiters - Waterproof', category: 'Footwear', price: 34.0, stock: 25, rating: 4.4, tags: ['gaiters'], description: 'Ankle-height waterproof gaiters that keep scree and snow out of your boots.' },

  // Accessories
  { name: 'Trekking Poles (Pair)', category: 'Accessories', price: 79.0, stock: 31, rating: 4.6, tags: ['poles'], featured: true, description: 'Collapsible carbon-fiber trekking poles with cork grips and quick-lock adjusters.' },
  { name: 'Headlamp 400 Lumen', category: 'Accessories', price: 44.99, stock: 48, rating: 4.7, tags: ['light'], description: 'A rechargeable headlamp with a red-light night mode to preserve your vision at camp.' },
  { name: 'Water Filter Pump', category: 'Accessories', price: 69.0, stock: 22, rating: 4.5, tags: ['water-filter'], description: 'A hand-pump filter that clears bacteria and protozoa from backcountry water sources.' },
  { name: 'Compact First Aid Kit', category: 'Accessories', price: 29.99, stock: 44, rating: 4.4, tags: ['safety'], description: 'A trail-ready first aid kit stocked for blisters, cuts, and minor sprains.' },
  { name: 'Insulated Sleeping Pad', category: 'Accessories', price: 109.0, stock: 19, rating: 4.6, tags: ['sleep-system'], description: 'An inflatable sleeping pad with an R-value of 4.5 for three-season comfort.' },
  { name: '20°F Down Sleeping Bag', category: 'Accessories', price: 219.0, stock: 14, rating: 4.8, tags: ['sleep-system', 'down'], description: 'A mummy-cut down sleeping bag rated to 20°F with a water-resistant shell.' }
];

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

async function seed() {
  await connectDB();

  await Product.deleteMany({});

  const withSlugAndImage = products.map((p) => ({
    ...p,
    slug: slugify(p.name),
    image: img(slugify(p.name))
  }));

  await Product.insertMany(withSlugAndImage);
  console.log(`Seeded ${withSlugAndImage.length} products across 6 categories.`);

  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
  if (existingAdmin) {
    existingAdmin.role = 'admin';
    existingAdmin.password = ADMIN_PASSWORD; // re-hashed by the pre-save hook
    await existingAdmin.save();
  } else {
    await User.create({
      name: 'Basecamp Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin'
    });
  }
  console.log(`Admin account ready -> email: ${ADMIN_EMAIL} / password: ${ADMIN_PASSWORD}`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
