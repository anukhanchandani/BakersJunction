import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Clock } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import ProductCard from "@/components/product-card";
import AvailabilityFilter from "@/components/availability-filter";

export default function Marketplace() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [availabilityFilters, setAvailabilityFilters] = useState<{ availableDate?: string; availabilityType?: string; location?: string }>({});
  const [showAvailabilityFilter, setShowAvailabilityFilter] = useState(false);

  const { data: productData, isLoading, error, isFetched } = useQuery({
    queryKey: ["/api/products", "marketplace", selectedCategory, currentPage, availabilityFilters],
    queryFn: async () => {
      console.log("Fetching products with params:", { selectedCategory, currentPage, availabilityFilters });
      const params = new URLSearchParams();
      if (selectedCategory !== "all") {
        params.append("category", selectedCategory);
      }
      if (availabilityFilters.availableDate) {
        params.append("availableDate", availabilityFilters.availableDate);
      }
      if (availabilityFilters.availabilityType) {
        params.append("availabilityType", availabilityFilters.availabilityType);
      }
      if (availabilityFilters.location) {
        params.append("location", availabilityFilters.location);
      }
      params.append("page", currentPage.toString());
      params.append("limit", "8");
      
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status}`);
      }
      const data = await response.json();
      console.log("Received product data:", data);
      return data;
    },
    refetchOnWindowFocus: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: true, // Ensure query is always enabled
  });

  // Update allProducts when new data comes in
  useEffect(() => {
    console.log("productData changed:", productData);
    if (productData?.products && Array.isArray(productData.products)) {
      if (currentPage === 1) {
        console.log("Setting products for page 1:", productData.products);
        setAllProducts(productData.products);
      } else {
        console.log("Adding products for page", currentPage, ":", productData.products);
        setAllProducts(prev => [...prev, ...productData.products]);
      }
    } else if (productData && !productData.products) {
      // Handle case where API returns data but no products array
      console.log("No products array in response, setting empty array");
      setAllProducts([]);
    }
  }, [productData, currentPage]);

  const categories = [
    { id: "all", label: "All", count: productData?.total || 0 },
    { id: "cake", label: "Cakes", count: 0 },
    { id: "dessert", label: "Desserts", count: 0 },
    { id: "bread", label: "Breads", count: 0 },
    { id: "custom", label: "Custom", count: 0 },
  ];

  const tags = ["Eggless", "Vegan", "Gluten-Free", "Sugar-Free", "Organic"];

  const filteredProducts = allProducts.filter((product: any) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCategoryChange = (categoryId: string) => {
    console.log("Category changed to:", categoryId);
    setSelectedCategory(categoryId);
    setCurrentPage(1);
    setAllProducts([]);
  };

  const handleLoadMore = () => {
    console.log("Loading more products, current page:", currentPage);
    setCurrentPage(prev => prev + 1);
  };

  const handleAvailabilityFilterChange = (filters: { availableDate?: string; availabilityType?: string; location?: string }) => {
    setAvailabilityFilters(filters);
    setCurrentPage(1); // Reset to first page when applying filters
    setAllProducts([]); // Clear existing products
  };



  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Baking Marketplace</h1>
        <p className="text-gray-600">Discover delicious treats from local home bakers</p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search for cakes, desserts, bakers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-products"
          />
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-3">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => handleCategoryChange(category.id)}
              className={selectedCategory === category.id ? "bg-whatsapp hover:bg-whatsapp-dark" : ""}
              data-testid={`filter-category-${category.id}`}
            >
              {category.label}
            </Button>
          ))}
        </div>

        {/* Tag Filters */}
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="cursor-pointer hover:bg-gray-200" data-testid={`filter-tag-${tag.toLowerCase()}`}>
              {tag}
            </Badge>
          ))}
        </div>

        {/* Availability Filter */}
        <div className="relative">
          <Collapsible open={showAvailabilityFilter} onOpenChange={setShowAvailabilityFilter}>
            <CollapsibleTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                data-testid="availability-filter-toggle"
              >
                <Clock className="w-4 h-4 mr-2" />
                Availability
                {(availabilityFilters.availableDate || availabilityFilters.availabilityType || availabilityFilters.location) && (
                  <Badge variant="secondary" className="ml-2 px-1 py-0 text-xs">
                    Active
                  </Badge>
                )}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="absolute left-0 z-10 mt-2 w-80">
              <AvailabilityFilter 
                onFilterChange={handleAvailabilityFilterChange}
                className="shadow-lg"
              />
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-600" data-testid="text-results-count">
          {isLoading ? "Loading..." : `${filteredProducts.length} products found`}
          {productData?.total && ` (${productData.total} total)`}
        </p>
      </div>

      {/* Products Grid */}
      {isLoading && allProducts.length === 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-200 animate-pulse rounded-2xl h-80"></div>
          ))}
        </div>
      ) : filteredProducts.length === 0 && isFetched && !isLoading ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
          {error && (
            <p className="text-red-600 text-sm mt-2">Error: {error.message}</p>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product: any) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {/* Load More */}
      {filteredProducts.length > 0 && productData?.hasMore && (
        <div className="text-center mt-12">
          <Button 
            variant="outline" 
            size="lg" 
            data-testid="button-load-more"
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {isLoading ? "Loading..." : "Load More Products"}
          </Button>
        </div>
      )}
    </div>
  );
}
