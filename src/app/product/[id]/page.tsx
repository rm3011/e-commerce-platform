'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useCartStore } from '@/store/cartStore';
import { 
  StarIcon, 
  ShoppingBagIcon, 
  HeartIcon, 
  ShareIcon, 
  ChevronLeftIcon,
  TruckIcon,
  ArrowPathIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  original_price: number | null;
  category: string;
  images: string[];
  stock: number;
  is_new: boolean;
  rating: number;
  reviews: number;
  seller_id: number;
  seller_name?: string;
  created_at: string;
}

export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const { addItem, items } = useCartStore(); // Use Zustand store
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [showCartAlert, setShowCartAlert] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const id = params.id;
        const res = await fetch(`/api/products/${id}`);
        
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error('Product not found');
          }
          throw new Error(`Failed to load product (${res.status})`);
        }
        
        const data = await res.json();
        
        const formattedProduct: Product = {
          id: data.id,
          name: data.name || 'Untitled Product',
          description: data.description || 'No description available',
          price: typeof data.price === 'number' ? data.price : parseFloat(data.price) || 0,
          original_price: data.original_price ? (typeof data.original_price === 'number' ? data.original_price : parseFloat(data.original_price)) : null,
          category: data.category || 'Uncategorized',
          images: Array.isArray(data.images) && data.images.length > 0 ? data.images : [],
          stock: typeof data.stock === 'number' ? data.stock : parseInt(data.stock) || 0,
          is_new: data.is_new || false,
          rating: typeof data.rating === 'number' ? data.rating : parseFloat(data.rating) || 0,
          reviews: typeof data.reviews === 'number' ? data.reviews : parseInt(data.reviews) || 0,
          seller_id: data.seller_id || 0,
          seller_name: data.seller_name || 'Seller',
          created_at: data.created_at || new Date().toISOString()
        };
        
        setProduct(formattedProduct);
      } catch (error) {
        console.error('Error fetching product:', error);
        setError(error instanceof Error ? error.message : 'Failed to load product');
      } finally {
        setLoading(false);
      }
    };
    
    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  // Debug: Log cart items when they change
  useEffect(() => {
    console.log('Cart items updated:', items);
  }, [items]);

  const handleQuantityChange = (newQuantity: number) => {
    if (product && newQuantity >= 1 && newQuantity <= product.stock) {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    
    setAddingToCart(true);
    
    // Add to cart using Zustand store
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: product.images && product.images[0] ? product.images[0] : '',
      category: product.category,
      stock: product.stock
    });
    
    // Show success alert
    setShowCartAlert(true);
    setTimeout(() => setShowCartAlert(false), 3000);
    
    // Reset quantity
    setQuantity(1);
    setAddingToCart(false);
  };

  const handleImageError = (index: number) => {
    setImageErrors(prev => ({ ...prev, [index]: true }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cream-50 to-white">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-cream-200 rounded w-32 mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="aspect-square bg-cream-200 rounded-2xl"></div>
              <div className="space-y-4">
                <div className="h-8 bg-cream-200 rounded w-3/4"></div>
                <div className="h-4 bg-cream-200 rounded w-1/2"></div>
                <div className="h-10 bg-cream-200 rounded w-1/3"></div>
                <div className="h-24 bg-cream-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-cream-50 to-white">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center glass-card max-w-md mx-auto p-8 rounded-2xl">
            <div className="text-5xl sm:text-6xl mb-4">🔍</div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2">
              {error === 'Product not found' ? 'Product Not Found' : 'Failed to Load Product'}
            </h3>
            <p className="text-sm sm:text-base text-cream-700 mb-6">
              {error || 'The product you\'re looking for doesn\'t exist or has been removed.'}
            </p>
            <Link href="/">
              <button className="px-6 py-2 bg-raspberry-500 text-white rounded-full hover:bg-raspberry-600 transition-all">
                Back to Shopping
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const discountPercentage = product.original_price && product.original_price > product.price 
    ? Math.round((1 - product.price / product.original_price) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-white">
      {/* Cart Success Alert */}
      {showCartAlert && (
        <div className="fixed top-20 right-4 z-50 animate-slide-in">
          <div className="bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <CheckCircleIcon className="w-5 h-5" />
            <span>Added to cart successfully!</span>
            <button onClick={() => setShowCartAlert(false)} className="ml-2">
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-cream-700 hover:text-raspberry-600 transition-colors mb-6 group"
        >
          <ChevronLeftIcon className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Shopping</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-gradient-to-br from-cream-100 to-cream-50 rounded-2xl overflow-hidden">
              {product.images && product.images[selectedImage] && !imageErrors[selectedImage] ? (
                <Image
                  src={product.images[selectedImage]}
                  alt={product.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                  onError={() => handleImageError(selectedImage)}
                  unoptimized
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <ShoppingBagIcon className="w-24 h-24 text-cream-300" />
                </div>
              )}
              
              {product.is_new && (
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-gradient-to-r from-raspberry-500 to-raspberry-600 text-white text-xs font-medium rounded-full shadow-sm">
                    NEW
                  </span>
                </div>
              )}
              
              {discountPercentage > 0 && (
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded-full shadow-sm">
                    -{discountPercentage}%
                  </span>
                </div>
              )}
            </div>
            
            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((image, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all flex-shrink-0 ${
                      selectedImage === idx 
                        ? 'border-raspberry-500 shadow-md' 
                        : 'border-transparent hover:border-cream-300'
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.name} view ${idx + 1}`}
                      fill
                      className="object-cover"
                      sizes="80px"
                      onError={() => handleImageError(idx)}
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    i < Math.floor(product.rating || 0) ? (
                      <StarSolidIcon key={i} className="w-4 h-4 text-yellow-400" />
                    ) : (
                      <StarIcon key={i} className="w-4 h-4 text-cream-300" />
                    )
                  ))}
                </div>
                <span className="text-sm text-cream-700">
                  {product.rating?.toFixed(1) || '0'} ({product.reviews || 0} reviews)
                </span>
              </div>
              
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-800 mb-3">
                {product.name}
              </h1>
              
              <p className="text-sm text-cream-700 mb-4">{product.category}</p>
              
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl sm:text-4xl font-bold text-raspberry-600">
                  ₹{(product.price || 0).toLocaleString('en-IN')}
                </span>
                {product.original_price && product.original_price > (product.price || 0) && (
                  <span className="text-lg text-cream-500 line-through">
                    ₹{(product.original_price || 0).toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <div className="flex items-center gap-2 text-green-600">
                  <TruckIcon className="w-5 h-5" />
                  <span className="text-sm font-medium">Free Shipping</span>
                </div>
                <div className="flex items-center gap-2 text-blue-600">
                  <ArrowPathIcon className="w-5 h-5" />
                  <span className="text-sm font-medium">30-Day Returns</span>
                </div>
                <div className="flex items-center gap-2 text-purple-600">
                  <ShieldCheckIcon className="w-5 h-5" />
                  <span className="text-sm font-medium">Secure Checkout</span>
                </div>
              </div>
            </div>

            <div className="border-t border-cream-200 pt-6">
              <h3 className="font-semibold text-gray-800 mb-2">Product Description</h3>
              <p className="text-gray-600 leading-relaxed">
                {product.description || 'No description available for this product.'}
              </p>
            </div>

            <div className="border-t border-cream-200 pt-6">
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                  (product.stock || 0) > 0 
                    ? 'bg-green-100 text-green-700' 
                    : 'bg-red-100 text-red-700'
                }`}>
                  {(product.stock || 0) > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
                </span>
                
                {product.seller_name && (
                  <span className="text-sm text-cream-700">
                    Sold by: <span className="font-medium text-gray-700">{product.seller_name}</span>
                  </span>
                )}
              </div>
              
              {(product.stock || 0) > 0 && (
                <>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
                    <div className="flex items-center border border-cream-200 rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(quantity - 1)}
                        disabled={quantity <= 1}
                        className="px-4 py-2 hover:bg-cream-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        -
                      </button>
                      <span className="w-16 text-center font-medium">{quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(quantity + 1)}
                        disabled={quantity >= (product.stock || 0)}
                        className="px-4 py-2 hover:bg-cream-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        +
                      </button>
                    </div>
                    
                    <button
                      onClick={handleAddToCart}
                      disabled={addingToCart}
                      className="flex-1 py-3 bg-gradient-to-r from-raspberry-600 to-raspberry-700 text-white rounded-full font-medium hover:shadow-lg hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {addingToCart ? 'Adding...' : 'Add to Cart'}
                    </button>
                    
                    <button className="p-3 border border-cream-200 rounded-full hover:bg-cream-50 hover:text-raspberry-600 transition-colors">
                      <HeartIcon className="w-5 h-5" />
                    </button>
                    
                    <button className="p-3 border border-cream-200 rounded-full hover:bg-cream-50 hover:text-raspberry-600 transition-colors">
                      <ShareIcon className="w-5 h-5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}