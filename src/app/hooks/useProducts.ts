import { useState, useEffect } from 'react';
import type { Product } from '../types';
import {
  onProductsSnapshot,
  getProductsByFarmer,
  getProductById as fetchProductById,
  addProduct as firestoreAddProduct,
  updateProduct as firestoreUpdateProduct,
  deleteProduct as firestoreDeleteProduct,
} from '../services/firestore';

export function useProducts(farmerId?: string) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ name: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (farmerId) {
      // One-time fetch for farmer-specific products
      getProductsByFarmer(farmerId)
        .then((prods) => {
          setProducts(prods);
          setLoading(false);
        })
        .catch((err) => {
          setError(err.message);
          setLoading(false);
        });
      return;
    }

    // Real-time listener for all products
    const unsub = onProductsSnapshot((prods) => {
      setProducts(prods);

      // Derive categories
      const countMap = new Map<string, number>();
      for (const p of prods) {
        countMap.set(p.category, (countMap.get(p.category) || 0) + 1);
      }
      setCategories(
        Array.from(countMap.entries()).map(([name, count]) => ({ name, count })),
      );

      setLoading(false);
    });

    return unsub;
  }, [farmerId]);

  return { products, categories, loading, error };
}

export function useProduct(id: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    fetchProductById(id)
      .then((p) => {
        setProduct(p);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);

  return { product, loading, error };
}

export { firestoreAddProduct as addProduct, firestoreUpdateProduct as updateProduct, firestoreDeleteProduct as deleteProduct };
