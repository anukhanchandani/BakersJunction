import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ChefHat, Menu, User, LogOut, LayoutDashboard, ShoppingBag } from "lucide-react";
import logoImage from "@assets/TBJ_1754391892711.webp";

export default function Navbar() {
  const [location, setLocation] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout");
      toast({
        title: "Logged out",
        description: "You have been logged out successfully",
      });
      setLocation("/");
      window.location.reload(); // Force reload to clear auth state
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const navItems = [
    { path: "/", label: "Home" },
    { path: "/marketplace", label: "Marketplace" },
    { path: "/courses", label: "Courses" },
    { path: "/recipes", label: "Recipes" },
    { path: "/community", label: "Community" },
    { path: "/business", label: "Business" },
  ];

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-28">
          {/* Logo */}
          <Link href="/">
            <div className="flex items-center cursor-pointer" data-testid="link-logo">
              <img 
                src={logoImage} 
                alt="The Bakers Junction Logo" 
                className="w-24 h-24 rounded-full object-cover shadow-md hover:shadow-lg transition-shadow"
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link key={item.path} href={item.path}>
                <Button
                  variant="ghost"
                  className={`text-gray-600 hover:text-whatsapp ${
                    location === item.path ? "text-whatsapp font-medium" : ""
                  }`}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </Button>
              </Link>
            ))}
          </div>

          {/* Auth Section */}
          <div className="flex items-center space-x-4">

            {isAuthenticated && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full" data-testid="button-user-menu">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar || ""} alt={user.fullName} />
                      <AvatarFallback>{user.fullName.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{user.fullName}</p>
                      <p className="w-[200px] truncate text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    {/* Debug info - remove in production */}
                    {process.env.NODE_ENV === 'development' && user && (
                      <div className="px-2 py-1 text-xs text-gray-500">
                        Role: {user.role}, Paid: {user.registrationPaid?.toString()}
                      </div>
                    )}
                    {user.role === "baker" && user.registrationPaid && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href="/baker/dashboard" data-testid="link-baker-dashboard">
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Baker Dashboard
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/baker/products" data-testid="link-baker-products">
                            <ShoppingBag className="mr-2 h-4 w-4" />
                            My Products
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    {user.role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin" data-testid="link-admin-dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center space-x-2">
                <Link href="/auth/login">
                  <Button variant="ghost" data-testid="button-login">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button className="bg-whatsapp text-white hover:bg-whatsapp-dark" data-testid="button-register">
                    Join TBJ
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu */}
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="md:hidden"
                  data-testid="button-mobile-menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex flex-col space-y-4 mt-8">
                  {navItems.map((item) => (
                    <Link key={item.path} href={item.path}>
                      <Button
                        variant="ghost"
                        className={`w-full justify-start text-left ${
                          location === item.path ? "text-whatsapp bg-whatsapp/10" : ""
                        }`}
                        onClick={() => setIsMenuOpen(false)}
                        data-testid={`mobile-nav-${item.label.toLowerCase()}`}
                      >
                        {item.label}
                      </Button>
                    </Link>
                  ))}
                  
                  {!isAuthenticated && (
                    <div className="pt-4 border-t">
                      <Link href="/auth/login">
                        <Button 
                          variant="outline" 
                          className="w-full mb-2"
                          onClick={() => setIsMenuOpen(false)}
                          data-testid="mobile-button-login"
                        >
                          Sign In
                        </Button>
                      </Link>
                      <Link href="/auth/register">
                        <Button 
                          className="w-full bg-whatsapp text-white hover:bg-whatsapp-dark"
                          onClick={() => setIsMenuOpen(false)}
                          data-testid="mobile-button-register"
                        >
                          Join TBJ
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}