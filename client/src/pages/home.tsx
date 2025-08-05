import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Clock, Users, Trophy, Calendar, MessageCircle, Rocket } from "lucide-react";
import ProductCard from "@/components/product-card";
import CourseCard from "@/components/course-card";
import RecipeCard from "@/components/recipe-card";

export default function Home() {
  const { data: featuredProducts } = useQuery({
    queryKey: ["/api/products", "featured"],
    queryFn: async () => {
      const response = await fetch("/api/products?page=1&limit=4");
      const data = await response.json();
      return data.products || [];
    },
  });

  const { data: featuredCourses } = useQuery({
    queryKey: ["/api/courses"],
    queryFn: () => fetch("/api/courses?approved=true").then(res => res.json()),
    select: (courses: any[]) => courses.slice(0, 3),
  });

  const { data: featuredRecipes } = useQuery({
    queryKey: ["/api/recipes"],
    queryFn: () => fetch("/api/recipes?featured=true").then(res => res.json()),
    select: (recipes: any[]) => recipes.slice(0, 4),
  });

  const { data: dashboardStats } = useQuery({
    queryKey: ["/api/admin/dashboard"],
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-cream via-white to-orange-warm/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
                Empowering India's 
                <span className="text-whatsapp"> Baking</span> 
                Community
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                From your first baking lesson to running a successful home bakery business. Connect, learn, sell, and grow with India's largest baking ecosystem.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Button 
                  className="bg-whatsapp text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-whatsapp-dark shadow-lg"
                  size="lg"
                  data-testid="button-start-journey"
                  onClick={() => window.open('https://wa.me/919876543210?text=Hi%20TBJ!%20I%20want%20to%20start%20my%20baking%20journey.%20Can%20you%20help%20me%20get%20started%3F', '_blank')}
                >
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.89 3.297"/>
                  </svg>
                  Chat with TBJ
                </Button>
                <Link href="/marketplace">
                  <Button 
                    variant="outline" 
                    className="border-2 border-whatsapp text-whatsapp px-8 py-4 rounded-xl font-semibold text-lg hover:bg-whatsapp hover:text-white"
                    size="lg"
                    data-testid="button-explore-marketplace"
                  >
                    Explore Marketplace
                  </Button>
                </Link>
              </div>

              {/* Quick Stats */}
              {(dashboardStats as any) && (
                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-200">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-whatsapp" data-testid="stat-active-users">{(dashboardStats as any)?.activeUsers || 0}+</div>
                    <div className="text-sm text-gray-600">Home Bakers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-warm" data-testid="stat-courses">{(dashboardStats as any)?.totalCourses || 0}+</div>
                    <div className="text-sm text-gray-600">Baking Courses</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-golden" data-testid="stat-orders">{(dashboardStats as any)?.totalOrders || 0}+</div>
                    <div className="text-sm text-gray-600">Orders</div>
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Baking workshop with instructor teaching students" 
                className="rounded-2xl shadow-2xl w-full h-auto" 
              />
              
              {/* Floating WhatsApp Chat Preview */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-4 max-w-xs">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-8 h-8 bg-whatsapp rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                    </svg>
                  </div>
                  <span className="font-medium text-gray-900">TBJ Assistant</span>
                  <span className="text-whatsapp text-xs">● online</span>
                </div>
                <div className="bg-gray-100 rounded-lg p-3 mb-2">
                  <p className="text-sm text-gray-800">Hi! I'm here to help you start your baking journey. What would you like to do?</p>
                </div>
                <div className="flex gap-2">
                  <button className="bg-whatsapp/10 text-whatsapp text-xs px-3 py-1 rounded-full">🛍️ Browse Cakes</button>
                  <button className="bg-whatsapp/10 text-whatsapp text-xs px-3 py-1 rounded-full">📚 Learn Baking</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Overview */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Everything You Need in One Platform</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">From learning to earning, we support every step of your baking journey</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="bg-whatsapp/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-whatsapp" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 7h-3V6a4 4 0 0 0-8 0v1H5a1 1 0 0 0-1 1v11a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V8a1 1 0 0 0-1-1zM10 6a2 2 0 0 1 4 0v1h-4V6zm6 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V9h2v1a1 1 0 0 0 2 0V9h4v1a1 1 0 0 0 2 0V9h2v11z"/>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Marketplace</h3>
                <p className="text-gray-600 mb-4">Discover and order from local home bakers. Custom cakes, desserts, and more.</p>
                <Link href="/marketplace" className="text-whatsapp font-medium hover:text-whatsapp-dark" data-testid="link-marketplace-feature">
                  Explore Products →
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="bg-orange-warm/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-orange-warm" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Learn & Courses</h3>
                <p className="text-gray-600 mb-4">Master baking with expert-led courses. From basics to advanced techniques.</p>
                <Link href="/courses" className="text-orange-warm font-medium hover:text-orange-600" data-testid="link-courses-feature">
                  Browse Courses →
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="bg-golden/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Rocket className="w-6 h-6 text-golden" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Business Builder</h3>
                <p className="text-gray-600 mb-4">Turn your passion into profit with our step-by-step business tools.</p>
                <Link href="/business" className="text-golden font-medium hover:text-yellow-600" data-testid="link-business-feature">
                  Start Building →
                </Link>
              </CardContent>
            </Card>

            <Card className="hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="bg-purple-500/10 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-purple-500" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Community</h3>
                <p className="text-gray-600 mb-4">Connect with fellow bakers, share recipes, and get expert advice.</p>
                <Link href="/community" className="text-purple-500 font-medium hover:text-purple-600" data-testid="link-community-feature">
                  Join Community →
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      {featuredProducts && featuredProducts.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Fresh from Local Bakers</h2>
                <p className="text-gray-600">Discover delicious treats made with love by home bakers near you</p>
              </div>
              <Link href="/marketplace">
                <Button className="bg-whatsapp text-white hover:bg-whatsapp-dark" data-testid="button-view-all-products">
                  View All Products
                </Button>
              </Link>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featuredProducts.map((product: any) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Courses */}
      {featuredCourses && featuredCourses.length > 0 && (
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Master the Art of Baking</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">Learn from India's top baking instructors with hands-on courses</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
              {featuredCourses.map((course: any) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>

            <div className="text-center">
              <Link href="/courses">
                <Button className="bg-orange-warm text-white hover:bg-orange-600" size="lg" data-testid="button-view-all-courses">
                  View All Courses
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Featured Recipes */}
      {featuredRecipes && featuredRecipes.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">Discover Amazing Recipes</h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">Thousands of tested recipes from traditional Indian sweets to modern fusion desserts</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {featuredRecipes.map((recipe: any) => (
                <RecipeCard key={recipe.id} recipe={recipe} />
              ))}
            </div>

            <div className="text-center">
              <Link href="/recipes">
                <Button className="bg-golden text-white hover:bg-yellow-600" size="lg" data-testid="button-view-all-recipes">
                  View All Recipes
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Business Builder Preview */}
      <section className="py-16 bg-gradient-to-br from-whatsapp/5 to-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-6">Start Your Baking Business</h2>
              <p className="text-xl text-gray-600 mb-8">Transform your passion into profit with our comprehensive business building tools and AI-powered guidance.</p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-start space-x-3">
                  <div className="bg-whatsapp rounded-full p-1 mt-1">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">AI-Powered Business Setup</h4>
                    <p className="text-gray-600">Step-by-step guidance via WhatsApp chatbot</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-whatsapp rounded-full p-1 mt-1">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Pricing Calculator</h4>
                    <p className="text-gray-600">Calculate costs and set profitable prices</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="bg-whatsapp rounded-full p-1 mt-1">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Digital Storefront</h4>
                    <p className="text-gray-600">Professional profile and product listings</p>
                  </div>
                </div>
              </div>

              <Link href="/business">
                <Button className="bg-whatsapp text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-whatsapp-dark shadow-lg" data-testid="button-start-business">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.89 3.297"/>
                  </svg>
                  Start Building My Business
                </Button>
              </Link>
            </div>

            <div className="relative">
              <div className="bg-white rounded-3xl shadow-2xl p-6 max-w-sm mx-auto">
                <div className="flex items-center space-x-3 pb-4 border-b border-gray-200">
                  <div className="w-10 h-10 bg-whatsapp rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">TBJ Business Assistant</div>
                    <div className="text-xs text-green-600">● online</div>
                  </div>
                </div>

                <div className="py-4 space-y-3">
                  <div className="flex">
                    <div className="bg-gray-100 rounded-2xl rounded-bl-md p-3 max-w-xs">
                      <p className="text-sm text-gray-800">Hi! I'm here to help you start your baking business. What's your experience level?</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <button className="block w-full bg-whatsapp/10 border border-whatsapp text-whatsapp text-sm px-4 py-2 rounded-full text-left hover:bg-whatsapp/20">
                      🏠 Complete beginner
                    </button>
                    <button className="block w-full bg-whatsapp/10 border border-whatsapp text-whatsapp text-sm px-4 py-2 rounded-full text-left hover:bg-whatsapp/20">
                      👩‍🍳 I bake at home already
                    </button>
                    <button className="block w-full bg-whatsapp/10 border border-whatsapp text-whatsapp text-sm px-4 py-2 rounded-full text-left hover:bg-whatsapp/20">
                      📈 Want to scale my business
                    </button>
                  </div>
                </div>
              </div>

              <div className="absolute -top-4 -right-4 bg-golden text-white rounded-xl p-3 shadow-lg">
                <div className="text-sm font-medium">AI-Powered</div>
                <div className="text-xs opacity-90">24/7 Guidance</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
