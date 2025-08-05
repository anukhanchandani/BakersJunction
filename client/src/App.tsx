import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Marketplace from "@/pages/marketplace";
import Courses from "@/pages/courses";
import Recipes from "@/pages/recipes";
import Community from "@/pages/community";
import Business from "@/pages/business";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminCourses from "@/pages/admin/courses";
import AdminCommissions from "@/pages/admin/commissions";
import ProductDetail from "@/pages/product-detail";
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import BakerPayment from "@/pages/auth/baker-payment";
import BakerDashboard from "@/pages/baker/dashboard";
import BakerProducts from "@/pages/baker/products";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import WhatsAppButton from "@/components/whatsapp-button";

function Router() {
  const { user, isLoading, isAuthenticated, error } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-whatsapp border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/marketplace" component={Marketplace} />
          <Route path="/courses" component={Courses} />
          <Route path="/recipes" component={Recipes} />
          <Route path="/community" component={Community} />
          <Route path="/business" component={Business} />
          <Route path="/product/:id" component={ProductDetail} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/courses" component={AdminCourses} />
          <Route path="/admin/commissions" component={AdminCommissions} />
          <Route path="/auth/login" component={Login} />
          <Route path="/auth/register" component={Register} />
          <Route path="/auth/baker-payment" component={BakerPayment} />
          <Route path="/baker/dashboard" component={BakerDashboard} />
          <Route path="/baker/products" component={BakerProducts} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
