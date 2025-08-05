import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, ChefHat, Plus } from "lucide-react";
import RecipeCard from "@/components/recipe-card";

export default function Recipes() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: recipes, isLoading } = useQuery({
    queryKey: ["/api/recipes", selectedCategory, selectedDifficulty],
    queryFn: () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") {
        params.append("category", selectedCategory);
      }
      if (selectedDifficulty !== "all") {
        params.append("difficulty", selectedDifficulty);
      }
      return fetch(`/api/recipes?${params}`).then(res => res.json());
    },
  });

  const categories = [
    { id: "all", label: "All Categories" },
    { id: "cakes", label: "Cakes" },
    { id: "cookies", label: "Cookies" },
    { id: "bread", label: "Breads" },
    { id: "desserts", label: "Desserts" },
    { id: "traditional", label: "Traditional" },
    { id: "healthy", label: "Healthy" },
    { id: "festive", label: "Festive" },
  ];

  const difficulties = [
    { id: "all", label: "All Levels" },
    { id: "easy", label: "Easy" },
    { id: "medium", label: "Medium" },
    { id: "hard", label: "Hard" },
  ];

  const tags = ["Quick", "No-Bake", "Eggless", "Vegan", "Gluten-Free"];

  const filteredRecipes = recipes?.filter((recipe: any) =>
    recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipe.description.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Recipe Collection</h1>
        <p className="text-gray-600">Thousands of tested recipes from traditional Indian sweets to modern fusion desserts</p>
      </div>

      {/* Recipe Sharing CTA */}
      <div className="mb-8">
        <div className="bg-gradient-to-r from-golden to-orange-warm rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Share Your Recipe</h3>
              <p className="opacity-90">Contribute to our growing recipe collection and help fellow bakers</p>
            </div>
            <Button className="bg-white text-golden px-6 py-3 rounded-lg font-semibold hover:bg-gray-100" data-testid="button-submit-recipe">
              <Plus className="w-4 h-4 mr-2" />
              Submit Recipe
            </Button>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search recipes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-recipes"
          />
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className={selectedCategory === category.id ? "bg-golden hover:bg-yellow-600" : ""}
              data-testid={`filter-category-${category.id}`}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Difficulty and Tag Filters */}
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-sm font-medium text-gray-700">Difficulty:</span>
          {difficulties.map((difficulty) => (
            <Badge
              key={difficulty.id}
              variant={selectedDifficulty === difficulty.id ? "default" : "secondary"}
              className={`cursor-pointer ${
                selectedDifficulty === difficulty.id 
                  ? "bg-golden hover:bg-yellow-600" 
                  : "hover:bg-gray-200"
              }`}
              onClick={() => setSelectedDifficulty(difficulty.id)}
              data-testid={`filter-difficulty-${difficulty.id}`}
            >
              {difficulty.label}
            </Badge>
          ))}
          
          <span className="text-sm font-medium text-gray-700 ml-4">Tags:</span>
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="cursor-pointer hover:bg-gray-200" data-testid={`filter-tag-${tag.toLowerCase()}`}>
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-600" data-testid="text-recipe-count">
          {isLoading ? "Loading..." : `${filteredRecipes.length} recipes found`}
        </p>
      </div>

      {/* Recipes Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-200 animate-pulse rounded-2xl h-80"></div>
          ))}
        </div>
      ) : filteredRecipes.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <ChefHat className="w-16 h-16 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No recipes found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRecipes.map((recipe: any) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}

      {/* Load More */}
      {filteredRecipes.length > 0 && (
        <div className="text-center mt-12">
          <Button variant="outline" size="lg" data-testid="button-load-more-recipes">
            Load More Recipes
          </Button>
        </div>
      )}
    </div>
  );
}
