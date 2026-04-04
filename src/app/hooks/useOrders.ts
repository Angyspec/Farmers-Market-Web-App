import { useState, useEffect } from 'react';
import type { Order } from '../types';
import {
  onOrdersSnapshot,
  getOrdersByBuyer,
  getOrdersByFarmer,
  getOrderById as fetchOrderById,
  addOrder as firestoreAddOrder,
  updateOrderStatus as firestoreUpdateOrderStatus,
} from '../services/firestore';

interface UseOrdersOptions {
  buyerId?: string;
  farmerId?: string;
}

export function useOrders(options: UseOrdersOptions = {}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (options.buyerId) {
      getOrdersByBuyer(options.buyerId)
        .then((o) => { setOrders(o); setLoading(false); })
        .catch((err) => { setError(err.message); setLoading(false); });
      return;
    }

    if (options.farmerId) {
      getOrdersByFarmer(options.farmerId)
        .then((o) => { setOrders(o); setLoading(false); })
        .catch((err) => { setError(err.message); setLoading(false); });
      return;
    }

    // Real-time all orders (admin)
    const unsub = onOrdersSnapshot((o) => {
      setOrders(o);
      setLoading(false);
    });

    return unsub;
  }, [options.buyerId, options.farmerId]);

  return { orders, loading, error };
}

export function useOrder(id: string | undefined) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) { setLoading(false); return; }
    fetchOrderById(id)
      .then((o) => { setOrder(o); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, [id]);

  return { order, loading, error };
}

export { firestoreAddOrder as addOrder, firestoreUpdateOrderStatus as updateOrderStatus };
