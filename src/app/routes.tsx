import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Checkout } from './pages/Checkout';
import { OrderConfirmation } from './pages/OrderConfirmation';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { FarmerDashboard } from './pages/farmer/FarmerDashboard';
import { FarmerProducts } from './pages/farmer/FarmerProducts';
import { ProductForm } from './pages/farmer/ProductForm';
import { FarmerOrders } from './pages/farmer/FarmerOrders';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminTransactions } from './pages/admin/AdminTransactions';
import { NotFound } from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: 'products', Component: Products },
      { path: 'product/:id', Component: ProductDetail },
      { path: 'cart', Component: Cart },
      { path: 'checkout', Component: Checkout },
      { path: 'order-confirmation/:orderId', Component: OrderConfirmation },
      { path: 'login', Component: Login },
      { path: 'register', Component: Register },
      
      // Farmer Routes
      { path: 'farmer/dashboard', Component: FarmerDashboard },
      { path: 'farmer/products', Component: FarmerProducts },
      { path: 'farmer/products/new', Component: ProductForm },
      { path: 'farmer/products/edit/:id', Component: ProductForm },
      { path: 'farmer/orders', Component: FarmerOrders },
      
      // Admin Routes
      { path: 'admin/dashboard', Component: AdminDashboard },
      { path: 'admin/users', Component: AdminUsers },
      { path: 'admin/transactions', Component: AdminTransactions },
      
      // 404
      { path: '*', Component: NotFound },
    ],
  },
]);