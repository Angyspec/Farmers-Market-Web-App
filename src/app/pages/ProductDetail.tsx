import { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, MapPin, Package, Minus, Plus, ShoppingCart, User, Phone } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { useProduct } from '../hooks/useProducts';
import { toast } from 'sonner';

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { product, loading } = useProduct(id);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl mb-4">Product not found</h2>
          <Button onClick={() => navigate('/products')}>Browse Products</Button>
        </div>
      </div>
    );
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getCurrentPrice = () => {
    if (!product.pricingTiers) return product.price;
    
    const applicableTier = [...product.pricingTiers]
      .reverse()
      .find(tier => quantity >= tier.quantity);
    
    return applicableTier ? applicableTier.price : product.price;
  };

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    if (user?.role !== 'buyer' && user?.role !== undefined) {
      toast.error('Only buyers can add items to cart');
      return;
    }

    if (quantity < product.minimumOrder) {
      toast.error(`Minimum order quantity is ${product.minimumOrder} ${product.unit}s`);
      return;
    }

    if (quantity > product.availableQuantity) {
      toast.error(`Only ${product.availableQuantity} ${product.unit}s available`);
      return;
    }

    addToCart(product, quantity);
    toast.success('Added to cart!');
  };

  const totalPrice = getCurrentPrice() * quantity;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate('/products')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div>
            <div className="bg-white rounded-lg overflow-hidden mb-4 aspect-square">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      selectedImage === index ? 'border-green-600' : 'border-gray-200'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="bg-white rounded-lg p-6">
              <Badge className="mb-3">{product.category}</Badge>
              <h1 className="text-3xl mb-4">{product.name}</h1>
              
              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-bold text-green-600">
                    {formatPrice(getCurrentPrice())}
                  </span>
                  <span className="text-lg text-gray-500">/{product.unit}</span>
                </div>
                {quantity >= product.minimumOrder && (
                  <p className="text-lg">
                    Total: <span className="font-semibold">{formatPrice(totalPrice)}</span>
                  </p>
                )}
              </div>

              {/* Pricing Tiers */}
              {product.pricingTiers && (
                <Card className="mb-6 bg-green-50 border-green-200">
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">Bulk Discounts Available</h3>
                    <div className="space-y-1 text-sm">
                      {product.pricingTiers.map((tier, index) => (
                        <div key={index} className="flex justify-between">
                          <span>
                            {tier.quantity}+ {product.unit}s
                          </span>
                          <span className="font-semibold">{formatPrice(tier.price)}/{product.unit}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Quantity Selector */}
              <div className="mb-6">
                <Label className="mb-2">Quantity ({product.unit}s)</Label>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-semibold w-20 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.availableQuantity, quantity + 1))}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  <p>Min. order: {product.minimumOrder} {product.unit}s</p>
                  <p>Available: {product.availableQuantity} {product.unit}s</p>
                </div>
              </div>

              {/* Add to Cart */}
              <Button
                size="lg"
                className="w-full bg-green-600 hover:bg-green-700 mb-4"
                onClick={handleAddToCart}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>

              {/* Product Details */}
              <div className="border-t pt-6 mt-6">
                <h3 className="font-semibold mb-4">Product Description</h3>
                <p className="text-gray-700 mb-6">{product.description}</p>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-gray-400" />
                    <span>Category: {product.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-gray-400" />
                    <span>Location: {product.farmerLocation}</span>
                  </div>
                </div>
              </div>

              {/* Farmer Info */}
              <Card className="mt-6">
                <CardContent className="p-4">
                  <h3 className="font-semibold mb-3">Sold by</h3>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold">{product.farmerName}</p>
                      <p className="text-sm text-gray-600">{product.farmerLocation}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={`block font-medium text-sm ${className || ''}`}>{children}</label>;
}
