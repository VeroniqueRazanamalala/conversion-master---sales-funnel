import { collection, getDocs, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { PRODUCTS } from '../constants';

export const seedProducts = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'products'));
    if (querySnapshot.empty) {
      console.log('Seeding products...');
      for (const product of PRODUCTS) {
        await addDoc(collection(db, 'products'), {
          ...product,
          stock: 10,
          sold: 0,
          cost: (product.price || 0) * 0.6
        });
      }
    }
  } catch (err) {
    // Silently fail if no permissions, standard for guest users
    console.log('Skipping seed: guest user or already seeded');
  }
};
