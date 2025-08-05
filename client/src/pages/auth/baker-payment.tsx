import { useState, useEffect } from "react";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { ChefHat, Crown } from "lucide-react";
import { useLocation } from "wouter";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const PaymentForm = ({ clientSecret }: { clientSecret: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/auth/payment-success`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful!",
        description: "Welcome to The Bakers Junction! Your baker account is now active.",
      });
      setLocation("/");
    }

    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        className="w-full bg-whatsapp text-white hover:bg-whatsapp-dark"
        disabled={!stripe || isLoading}
        data-testid="button-pay"
      >
        {isLoading ? "Processing..." : "Pay ₹500 & Activate Baker Account"}
      </Button>
    </form>
  );
};

export default function BakerPayment() {
  const [clientSecret, setClientSecret] = useState("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const secret = urlParams.get('client_secret');
    const userId = urlParams.get('user_id');
    
    if (!secret || !userId) {
      setLocation("/auth/register");
      return;
    }
    
    setClientSecret(secret);
  }, [setLocation]);

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cream via-white to-orange-warm/5 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-whatsapp border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-white to-orange-warm/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-golden rounded-full flex items-center justify-center">
            <Crown className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Baker Registration Payment
          </CardTitle>
          <CardDescription className="text-gray-600">
            Complete your baker registration with a one-time fee of ₹500
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="bg-golden/10 border border-golden/20 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2 mb-2">
              <ChefHat className="w-5 h-5 text-golden" />
              <span className="font-medium text-gray-900">What You Get:</span>
            </div>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• Upload and sell your baked goods</li>
              <li>• Get customer orders via WhatsApp</li>
              <li>• Build your baking business profile</li>
              <li>• Access baker tools and analytics</li>
              <li>• Join our verified bakers community</li>
            </ul>
          </div>

          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <PaymentForm clientSecret={clientSecret} />
          </Elements>

          <div className="mt-4 text-center">
            <p className="text-xs text-gray-500">
              Secure payment powered by Stripe. Your payment information is encrypted and secure.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}