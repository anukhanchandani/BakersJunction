import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MapPin, ArrowLeft, Heart, Share2, ShoppingBag } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const { data: product, isLoading: productLoading, error } = useQuery({
    queryKey: ["/api/products", params?.id],
    queryFn: async () => {
      if (!params?.id) throw new Error("Product ID is required");
      const response = await fetch(`/api/products/${params.id}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch product: ${response.status}`);
      }
      return response.json();
    },
    enabled: !!params?.id,
  });

  const handleWhatsAppOrder = () => {
    if (isLoading) return;

    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to place orders with bakers",
        variant: "default",
      });
      
      setTimeout(() => {
        window.location.href = '/auth/login';
      }, 1000);
      return;
    }

    if (!product?.baker.phone) {
      alert('Baker phone number not available. Please contact support.');
      return;
    }

    let phoneNumber = product.baker.phone.replace(/\s+/g, '').replace(/-/g, '');
    
    if (!phoneNumber.startsWith('+91') && !phoneNumber.startsWith('91')) {
      phoneNumber = '+91' + phoneNumber;
    } else if (phoneNumber.startsWith('91') && !phoneNumber.startsWith('+91')) {
      phoneNumber = '+' + phoneNumber;
    }

    const message = `Hi! I'm interested in ordering *${product.name}* from ${product.baker.businessName || product.baker.fullName}. 

Product: ${product.name}
Price: ₹${product.price}

Please share more details about availability, delivery options, and any customization options. Thank you!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber.replace('+', '')}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'cake': 'bg-whatsapp/10 text-whatsapp',
      'dessert': 'bg-golden/10 text-golden',
      'bread': 'bg-orange-warm/10 text-orange-warm',
      'custom': 'bg-purple-100 text-purple-800',
      'traditional': 'bg-blue-100 text-blue-800',
    };
    return colors[category.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  if (productLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-32 mb-8"></div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded-2xl"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-6 bg-gray-200 rounded w-1/4"></div>
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <ShoppingBag className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Product not found</h3>
          <p className="text-gray-600 mb-4">The product you're looking for doesn't exist or has been removed.</p>
          <Link href="/marketplace">
            <Button>Back to Marketplace</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Button */}
      <Link href="/marketplace">
        <Button variant="ghost" className="mb-6" data-testid="button-back-to-marketplace">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Marketplace
        </Button>
      </Link>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="relative rounded-2xl overflow-hidden bg-gray-100">
            <img 
              src={product.images[selectedImageIndex] || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"} 
              alt={product.name}
              className="w-full h-96 object-cover"
              data-testid="product-main-image"
            />
            {!product.isAvailable && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <Badge variant="destructive" className="text-lg px-4 py-2">Out of Stock</Badge>
              </div>
            )}
          </div>
          
          {/* Image Thumbnails */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((image: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImageIndex === index ? 'border-whatsapp' : 'border-gray-200'
                  }`}
                  data-testid={`thumbnail-${index}`}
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
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <Badge className={getCategoryColor(product.category)}>
                {product.category}
              </Badge>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" data-testid="button-like-product">
                  <Heart className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" data-testid="button-share-product">
                  <Share2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="product-title">
              {product.name}
            </h1>
            
            <div className="flex items-center space-x-4 mb-4">
              <div className="flex items-center text-yellow-400">
                <Star className="w-5 h-5 fill-current" />
                <span className="text-gray-700 ml-1 font-medium" data-testid="product-rating">
                  {product.rating}
                </span>
                <span className="text-gray-500 ml-1">
                  ({product.reviewCount} reviews)
                </span>
              </div>
              {product.baker.location && (
                <div className="text-gray-500 flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{product.baker.location}</span>
                </div>
              )}
            </div>
            
            <div className="text-3xl font-bold text-whatsapp mb-4" data-testid="product-price">
              ₹{product.price}
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 leading-relaxed" data-testid="product-description">
              {product.description}
            </p>
          </div>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag: string) => (
                  <Badge key={tag} variant="secondary" data-testid={`tag-${tag}`}>
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Delivery Options */}
          {product.deliveryOptions && product.deliveryOptions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Delivery Options</h3>
              <div className="flex gap-2">
                {product.deliveryOptions.map((option: string) => (
                  <Badge key={option} variant="outline" className="capitalize">
                    {option}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Order Button */}
          <div className="space-y-4">
            <Button 
              className="w-full bg-whatsapp text-white py-3 rounded-xl font-semibold text-lg hover:bg-whatsapp-dark" 
              size="lg"
              onClick={handleWhatsAppOrder}
              disabled={!product.isAvailable || isLoading}
              data-testid="button-order-whatsapp"
            >
              <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.89 3.297"/>
              </svg>
              {product.isAvailable ? 'Order via WhatsApp' : 'Currently Unavailable'}
            </Button>
            
            {!product.isAvailable && (
              <p className="text-sm text-gray-500 text-center">
                This product is currently out of stock. Contact the baker for availability updates.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Baker Info */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">About the Baker</h3>
          <div className="flex items-start space-x-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={product.baker.avatar} />
              <AvatarFallback className="text-xl">
                {product.baker.fullName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h4 className="text-lg font-semibold text-gray-900" data-testid="baker-name">
                {product.baker.businessName || product.baker.fullName}
              </h4>
              {product.baker.businessName && (
                <p className="text-gray-600 mb-1">{product.baker.fullName}</p>
              )}
              {product.baker.location && (
                <div className="text-gray-500 flex items-center mb-2">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{product.baker.location}</span>
                </div>
              )}
              {product.baker.bio && (
                <p className="text-gray-600 leading-relaxed" data-testid="baker-bio">
                  {product.baker.bio}
                </p>
              )}
              {product.baker.isVerified && (
                <div className="mt-2">
                  <Badge className="bg-green-100 text-green-800">
                    ✓ Verified Baker
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}