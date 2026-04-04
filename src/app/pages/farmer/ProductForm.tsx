import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Save } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { useAuth } from '../../contexts/AuthContext';
import { useProducts, useProduct, addProduct, updateProduct } from '../../hooks/useProducts';
import { toast } from 'sonner';

interface ProductFormData {
  name: string;
  description: string;
  category: string;
  price: number;
  unit: string;
  minimumOrder: number;
  availableQuantity: number;
  imageUrl: string;
}

export function ProductForm() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isEditing = !!id;

  const { product: existingProduct, loading: productLoading } = useProduct(id);
  const { categories } = useProducts();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ProductFormData>();

  useEffect(() => {
    if (existingProduct) {
      reset({
        name: existingProduct.name,
        description: existingProduct.description,
        category: existingProduct.category,
        price: existingProduct.price,
        unit: existingProduct.unit,
        minimumOrder: existingProduct.minimumOrder,
        availableQuantity: existingProduct.availableQuantity,
        imageUrl: existingProduct.images[0],
      });
    }
  }, [existingProduct, reset]);

  const selectedCategory = watch('category');

  if (!user || user.role !== 'farmer') {
    navigate('/');
    return null;
  }

  if (isEditing && productLoading) {
    return <div className="flex justify-center p-12">Loading product data...</div>;
  }

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (isEditing && existingProduct) {
        await updateProduct(id!, {
          name: data.name,
          description: data.description,
          category: data.category,
          price: Number(data.price),
          unit: data.unit,
          minimumOrder: Number(data.minimumOrder),
          availableQuantity: Number(data.availableQuantity),
          images: [data.imageUrl || existingProduct.images[0]],
        });
        toast.success('Product updated successfully');
      } else {
        await addProduct({
          name: data.name,
          description: data.description,
          category: data.category,
          images: [data.imageUrl || 'https://images.unsplash.com/photo-1574963835594-61eede2070dc?w=400'],
          price: Number(data.price),
          unit: data.unit,
          minimumOrder: Number(data.minimumOrder),
          availableQuantity: Number(data.availableQuantity),
          farmerId: user.id,
          farmerName: user.name,
          farmerLocation: user.location || 'Nigeria',
          createdAt: new Date().toISOString(),
        });
        toast.success('Product added successfully');
      }
      navigate('/farmer/products');
    } catch {
      toast.error('Failed to save product');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => navigate('/farmer/products')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>

        <Card>
          <CardHeader>
            <CardTitle>{isEditing ? 'Edit Product' : 'Add New Product'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Product Name */}
              <div>
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  placeholder="e.g., Premium Rice (50kg bag)"
                  {...register('name', { required: 'Product name is required' })}
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-500 mt-1">{errors.name.message}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  rows={4}
                  placeholder="Describe your product, its quality, and any special features..."
                  {...register('description', { required: 'Description is required' })}
                  className={errors.description ? 'border-red-500' : ''}
                />
                {errors.description && (
                  <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <Label htmlFor="category">Category *</Label>
                <Select
                  value={selectedCategory}
                  onValueChange={(value) => setValue('category', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.name} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input
                  type="hidden"
                  {...register('category', { required: 'Category is required' })}
                />
                {errors.category && (
                  <p className="text-sm text-red-500 mt-1">{errors.category.message}</p>
                )}
              </div>

              {/* Price and Unit */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (₦) *</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0"
                    step="100"
                    placeholder="35000"
                    {...register('price', {
                      required: 'Price is required',
                      min: { value: 0, message: 'Price must be positive' },
                    })}
                    className={errors.price ? 'border-red-500' : ''}
                  />
                  {errors.price && (
                    <p className="text-sm text-red-500 mt-1">{errors.price.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="unit">Unit *</Label>
                  <Input
                    id="unit"
                    placeholder="e.g., bag, kg, tonne"
                    {...register('unit', { required: 'Unit is required' })}
                    className={errors.unit ? 'border-red-500' : ''}
                  />
                  {errors.unit && (
                    <p className="text-sm text-red-500 mt-1">{errors.unit.message}</p>
                  )}
                </div>
              </div>

              {/* Minimum Order and Available Quantity */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minimumOrder">Minimum Order *</Label>
                  <Input
                    id="minimumOrder"
                    type="number"
                    min="1"
                    placeholder="10"
                    {...register('minimumOrder', {
                      required: 'Minimum order is required',
                      min: { value: 1, message: 'Must be at least 1' },
                    })}
                    className={errors.minimumOrder ? 'border-red-500' : ''}
                  />
                  {errors.minimumOrder && (
                    <p className="text-sm text-red-500 mt-1">{errors.minimumOrder.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="availableQuantity">Available Quantity *</Label>
                  <Input
                    id="availableQuantity"
                    type="number"
                    min="0"
                    placeholder="500"
                    {...register('availableQuantity', {
                      required: 'Available quantity is required',
                      min: { value: 0, message: 'Cannot be negative' },
                    })}
                    className={errors.availableQuantity ? 'border-red-500' : ''}
                  />
                  {errors.availableQuantity && (
                    <p className="text-sm text-red-500 mt-1">{errors.availableQuantity.message}</p>
                  )}
                </div>
              </div>

              {/* Image URL */}
              <div>
                <Label htmlFor="imageUrl">Image URL (optional)</Label>
                <Input
                  id="imageUrl"
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  {...register('imageUrl')}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Leave blank to use a default image
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {isEditing ? 'Update Product' : 'Add Product'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/farmer/products')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
