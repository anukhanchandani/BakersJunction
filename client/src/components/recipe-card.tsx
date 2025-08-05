import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, ChefHat, Star, Users } from "lucide-react";

interface RecipeCardProps {
  recipe: {
    id: string;
    title: string;
    description: string;
    prepTime?: number;
    cookTime?: number;
    servings?: number;
    difficulty: string;
    category: string;
    tags: string[];
    images: string[];
    rating: string;
    reviewCount: number;
    author: {
      id: string;
      fullName: string;
      avatar?: string;
    };
    isApproved: boolean;
    isFeatured: boolean;
  };
}

export default function RecipeCard({ recipe }: RecipeCardProps) {
  const handleViewRecipe = () => {
    // In a real implementation, this would navigate to recipe detail page
    alert(`Viewing recipe: ${recipe.title}`);
  };

  const getDifficultyColor = (difficulty: string) => {
    const colors: { [key: string]: string } = {
      'easy': 'bg-green-100 text-green-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'hard': 'bg-red-100 text-red-800',
    };
    return colors[difficulty.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'cakes': 'bg-whatsapp/10 text-whatsapp',
      'cookies': 'bg-orange-warm/10 text-orange-warm',
      'bread': 'bg-golden/20 text-golden',
      'desserts': 'bg-purple-100 text-purple-800',
      'traditional': 'bg-blue-100 text-blue-800',
      'healthy': 'bg-green-100 text-green-800',
      'festive': 'bg-pink-100 text-pink-800',
    };
    return colors[category.toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  return (
    <Card className="overflow-hidden hover:shadow-xl transition-shadow group">
      <div className="relative">
        <img 
          src={recipe.images[0] || "https://images.unsplash.com/photo-1606491956689-2ea866880c84?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200"} 
          alt={recipe.title}
          className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {recipe.isFeatured && (
          <div className="absolute top-2 left-2">
            <Badge className="bg-golden text-white">
              <Star className="w-3 h-3 mr-1" />
              Featured
            </Badge>
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge className={getCategoryColor(recipe.category)}>
            {recipe.category}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <Badge className={getDifficultyColor(recipe.difficulty)}>
            {recipe.difficulty}
          </Badge>
          <div className="flex items-center text-yellow-400">
            <Star className="w-4 h-4 fill-current" />
            <span className="text-gray-700 text-sm ml-1" data-testid={`recipe-rating-${recipe.id}`}>
              {recipe.rating}
            </span>
          </div>
        </div>
        
        <h3 className="font-semibold text-gray-900 mb-1" data-testid={`recipe-title-${recipe.id}`}>
          {recipe.title}
        </h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{recipe.description}</p>
        
        {/* Recipe Stats */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            <span data-testid={`recipe-time-${recipe.id}`}>
              {totalTime > 0 ? `${totalTime} mins` : 'Quick'}
            </span>
          </div>
          {recipe.servings && (
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-1" />
              <span data-testid={`recipe-servings-${recipe.id}`}>
                Serves {recipe.servings}
              </span>
            </div>
          )}
          <div className="flex items-center">
            <ChefHat className="w-4 h-4 mr-1" />
            <span>{recipe.difficulty}</span>
          </div>
        </div>

        {/* Tags */}
        {recipe.tags && recipe.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {recipe.tags.slice(0, 2).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
            {recipe.tags.length > 2 && (
              <Badge variant="secondary" className="text-xs">
                +{recipe.tags.length - 2}
              </Badge>
            )}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Avatar className="w-6 h-6">
              <AvatarImage src={recipe.author.avatar} />
              <AvatarFallback className="text-xs">
                {recipe.author.fullName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-gray-700" data-testid={`author-name-${recipe.id}`}>
              {recipe.author.fullName}
            </span>
          </div>
          <Button 
            className="bg-golden text-white hover:bg-yellow-600" 
            size="sm"
            onClick={handleViewRecipe}
            disabled={!recipe.isApproved}
            data-testid={`view-recipe-button-${recipe.id}`}
          >
            {recipe.isApproved ? 'View Recipe' : 'Pending'}
          </Button>
        </div>

        {!recipe.isApproved && (
          <div className="mt-2">
            <Badge variant="outline" className="text-yellow-600 border-yellow-600">
              Awaiting Approval
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
