import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star, MapPin } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: string;
    category: string;
    tags: string[];
    images: string[];
    rating: string;
    reviewCount: number;
    baker: {
      id: string;
      fullName: string;
      businessName?: string;
      location?: string;
      avatar?: string;
      phone?: string;
    };
    isAvailable: boolean;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  const handleWhatsAppOrder = () => {
    // Check if user is authenticated first
    if (isLoading) {
      return; // Wait for auth check to complete
    }

    if (!isAuthenticated) {
      // Show message and redirect to login page if not authenticated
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

    if (!product.baker.phone) {
      alert('Baker phone number not available. Please contact support.');
      return;
    }

    // Format phone number for WhatsApp (remove spaces, dashes, and ensure it starts with country code)
    let phoneNumber = product.baker.phone.replace(/\s+/g, '').replace(/-/g, '');
    
    // If number doesn't start with +91, add it for Indian numbers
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
    
    // Open WhatsApp in a new tab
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

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-shadow group border border-gray-100">
      <Link href={`/product/${product.id}`}>
        <div className="relative cursor-pointer">
          <img 
            src={product.images[0] || "https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"} 
            alt={product.name}
            className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {!product.isAvailable && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <Badge variant="destructive">Out of Stock</Badge>
            </div>
          )}
        </div>
      </Link>
      
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge className={getCategoryColor(product.category)}>
            {product.category}
          </Badge>
          <div className="flex items-center text-yellow-400">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-gray-700 text-sm ml-1" data-testid={`product-rating-${product.id}`}>
              {product.rating}
            </span>
          </div>
        </div>
        
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-gray-900 mb-1 hover:text-whatsapp cursor-pointer transition-colors" data-testid={`product-name-${product.id}`}>
            {product.name}
          </h3>
        </Link>
        <p className="text-gray-600 text-sm mb-2 line-clamp-2">{product.description}</p>
        
        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {product.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {product.tags.length > 2 && (
              <Badge variant="secondary" className="text-xs">
                +{product.tags.length - 2}
              </Badge>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between mb-3">
          <div className="text-lg font-bold text-gray-900" data-testid={`product-price-${product.id}`}>
            ₹{product.price}
          </div>
          {product.baker.location && (
            <div className="text-sm text-gray-500 flex items-center">
              <MapPin className="w-3 h-3 mr-1" />
              <span>{product.baker.location}</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Avatar className="w-6 h-6">
              <AvatarImage src={product.baker.avatar} />
              <AvatarFallback className="text-xs">
                {product.baker.fullName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-gray-700" data-testid={`baker-name-${product.id}`}>
              {product.baker.businessName || product.baker.fullName}
            </span>
          </div>
          <Button 
            className="bg-whatsapp text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-whatsapp-dark" 
            size="sm"
            onClick={handleWhatsAppOrder}
            disabled={!product.isAvailable || isLoading}
            data-testid={`order-button-${product.id}`}
          >
            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.89 3.297"/>
            </svg>
            Order
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
