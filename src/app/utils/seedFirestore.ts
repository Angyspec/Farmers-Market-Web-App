/**
 * Seed Firestore with initial data.
 *
 * This is a browser-side seed script. To use it:
 * 1. Import and call seedFirestore() once from your App.tsx or a temporary page
 * 2. Check the browser console for progress
 * 3. Remove the import after seeding
 *
 * It will also create Firebase Auth accounts for the demo users.
 */
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, collection, addDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const SEED_PASSWORD = 'password123';

const seedUsers = [
  {
    email: 'john@example.com',
    name: 'John Buyer',
    role: 'buyer' as const,
    phone: '+234 801 234 5678',
    location: 'Lagos',
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    email: 'amina@farm.com',
    name: 'Amina Okonkwo',
    role: 'farmer' as const,
    phone: '+234 802 345 6789',
    location: 'Kano',
    createdAt: '2026-02-01T10:00:00Z',
    approved: true,
  },
  {
    email: 'chidi@farm.com',
    name: 'Chidi Eze',
    role: 'farmer' as const,
    phone: '+234 803 456 7890',
    location: 'Enugu',
    createdAt: '2026-02-10T10:00:00Z',
    approved: true,
  },
  {
    email: 'admin@farmersdeck.com',
    name: 'Admin User',
    role: 'admin' as const,
    createdAt: '2026-01-01T10:00:00Z',
  },
];

const seedProducts = [
  {
    name: 'Premium Rice (50kg bag)',
    description: 'High-quality long grain rice, freshly harvested. Perfect for retail and restaurant use. Stone-free and well-polished.',
    category: 'Grains',
    images: ['https://images.unsplash.com/photo-1711060266983-92bd378c850c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHJpY2UlMjBncmFpbnMlMjBoYXJ2ZXN0fGVufDF8fHx8MTc3NTI2NDMzN3ww&ixlib=rb-4.1.0&q=80&w=1080'],
    price: 35000,
    unit: 'bag',
    minimumOrder: 10,
    availableQuantity: 500,
    farmerEmail: 'amina@farm.com',
    farmerName: 'Amina Okonkwo',
    farmerLocation: 'Kano',
    pricingTiers: [
      { quantity: 10, price: 35000 },
      { quantity: 50, price: 33000 },
      { quantity: 100, price: 31000 },
    ],
    createdAt: '2026-03-01T10:00:00Z',
  },
  {
    name: 'Yellow Maize (100kg)',
    description: 'Fresh yellow corn/maize, excellent for poultry feed and processing. Properly dried and sorted.',
    category: 'Grains',
    images: ['https://images.unsplash.com/photo-1571965403782-e130292dafd0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb3JuJTIwbWFpemUlMjBoYXJ2ZXN0JTIwZmFybXxlbnwxfHx8fDE3NzUyNjQzMzd8MA&ixlib=rb-4.1.0&q=80&w=1080'],
    price: 28000,
    unit: 'bag',
    minimumOrder: 20,
    availableQuantity: 800,
    farmerEmail: 'amina@farm.com',
    farmerName: 'Amina Okonkwo',
    farmerLocation: 'Kano',
    pricingTiers: [
      { quantity: 20, price: 28000 },
      { quantity: 100, price: 26000 },
      { quantity: 200, price: 24500 },
    ],
    createdAt: '2026-03-05T10:00:00Z',
  },
  {
    name: 'Fresh Cassava Tubers',
    description: 'Freshly harvested cassava tubers, ideal for garri processing, flour production, or direct consumption.',
    category: 'Tubers',
    images: ['https://images.unsplash.com/photo-1757283961582-ab596b0ca595?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjYXNzYXZhJTIwdHViZXJzJTIwaGFydmVzdHxlbnwxfHx8fDE3NzUyNjQzMzh8MA&ixlib=rb-4.1.0&q=80&w=1080'],
    price: 15000,
    unit: 'tonne',
    minimumOrder: 5,
    availableQuantity: 50,
    farmerEmail: 'chidi@farm.com',
    farmerName: 'Chidi Eze',
    farmerLocation: 'Enugu',
    pricingTiers: [
      { quantity: 5, price: 15000 },
      { quantity: 20, price: 14000 },
      { quantity: 50, price: 13000 },
    ],
    createdAt: '2026-03-10T10:00:00Z',
  },
  {
    name: 'Mixed Fresh Vegetables',
    description: 'Assorted fresh vegetables including lettuce, cabbage, carrots, and cucumbers. Harvested daily.',
    category: 'Vegetables',
    images: ['https://images.unsplash.com/photo-1748342319942-223b99937d4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmVzaCUyMHZlZ2V0YWJsZXMlMjBtYXJrZXR8ZW58MXx8fHwxNzc1MjQyMDE4fDA&ixlib=rb-4.1.0&q=80&w=1080'],
    price: 25000,
    unit: 'crate',
    minimumOrder: 10,
    availableQuantity: 200,
    farmerEmail: 'chidi@farm.com',
    farmerName: 'Chidi Eze',
    farmerLocation: 'Enugu',
    createdAt: '2026-03-15T10:00:00Z',
  },
  {
    name: 'Healthy Cattle (Live)',
    description: 'Well-fed and vaccinated cattle. Perfect for meat production or dairy farming. Vet certified.',
    category: 'Livestock',
    images: ['https://images.unsplash.com/photo-1700737837793-4190578e7ec9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmYXJtJTIwbGl2ZXN0b2NrJTIwY2F0dGxlfGVufDF8fHx8MTc3NTI2NDMzOHww&ixlib=rb-4.1.0&q=80&w=1080'],
    price: 450000,
    unit: 'head',
    minimumOrder: 2,
    availableQuantity: 25,
    farmerEmail: 'amina@farm.com',
    farmerName: 'Amina Okonkwo',
    farmerLocation: 'Kano',
    pricingTiers: [
      { quantity: 2, price: 450000 },
      { quantity: 5, price: 430000 },
      { quantity: 10, price: 410000 },
    ],
    createdAt: '2026-03-18T10:00:00Z',
  },
  {
    name: 'Fresh Tomatoes (Basket)',
    description: 'Ripe and fresh tomatoes, perfect for processing or market resale. Carefully sorted and packed.',
    category: 'Vegetables',
    images: ['https://images.unsplash.com/photo-1516253593875-bd7ba052fbc5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0b21hdG9lcyUyMGhhcnZlc3QlMjBmYXJtfGVufDF8fHx8MTc3NTI2NDMzOXww&ixlib=rb-4.1.0&q=80&w=1080'],
    price: 8000,
    unit: 'basket',
    minimumOrder: 20,
    availableQuantity: 500,
    farmerEmail: 'chidi@farm.com',
    farmerName: 'Chidi Eze',
    farmerLocation: 'Enugu',
    pricingTiers: [
      { quantity: 20, price: 8000 },
      { quantity: 100, price: 7500 },
      { quantity: 200, price: 7000 },
    ],
    createdAt: '2026-03-20T10:00:00Z',
  },
];

// Map farmer email -> Firebase UID (populated during seeding)
const farmerUidMap = new Map<string, string>();

export async function seedFirestore() {
  console.log('🌱 Starting Firestore seed...');

  // 1. Create Auth users + Firestore profiles
  for (const u of seedUsers) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, u.email, SEED_PASSWORD);
      const uid = cred.user.uid;

      const { email, ...profile } = u;
      await setDoc(doc(db, 'users', uid), { email, ...profile });

      if (u.role === 'farmer') {
        farmerUidMap.set(u.email, uid);
      }

      console.log(`  ✅ User created: ${u.email} (uid: ${uid})`);
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        console.log(`  ⏭️  User already exists: ${u.email}`);
      } else {
        console.error(`  ❌ Failed to create user ${u.email}:`, err);
      }
    }
  }

  // 2. Create products (linking farmerEmail -> farmerId)
  for (const p of seedProducts) {
    const { farmerEmail, ...productData } = p;
    const farmerId = farmerUidMap.get(farmerEmail) || farmerEmail;
    try {
      await addDoc(collection(db, 'products'), { ...productData, farmerId });
      console.log(`  ✅ Product created: ${p.name}`);
    } catch (err) {
      console.error(`  ❌ Failed to create product ${p.name}:`, err);
    }
  }

  console.log('🌱 Seed complete!');
  console.log('Demo password for all accounts:', SEED_PASSWORD);
}
