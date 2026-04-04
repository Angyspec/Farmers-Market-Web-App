import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { Toaster } from './components/ui/sonner';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { router } from './routes';
import { seedFirestore } from './utils/seedFirestore';

export default function App() {
  useEffect(() => {
    // One-time seed — remove this block after seeding is done
    if (!localStorage.getItem('firestore_seeded')) {
      seedFirestore().then(() => {
        localStorage.setItem('firestore_seeded', 'true');
      });
    }
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <RouterProvider router={router} />
        <Toaster position="top-right" />
      </CartProvider>
    </AuthProvider>
  );
}
