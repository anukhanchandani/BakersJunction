import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Plus, Package, Edit, Trash2, MessageCircle, Clock, Camera } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema, type InsertProduct } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import AvailabilityManager from "@/components/availability-manager";
import WhatsAppButton from "@/components/whatsapp-button";

const productFormSchema = insertProductSchema.extend({
  images: insertProductSchema.shape.images.optional()
});

export default function BakerProducts() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [showWhatsAppHelp, setShowWhatsAppHelp] = useState(false);

  const { data: products = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/baker/products"],
    enabled: !!user?.id
  });

  const form = useForm<InsertProduct>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      category: "cake",
      tags: [],
      images: [],
      isAvailable: true,
      deliveryOptions: [],
      availabilityType: "always",
      availableFromDate: null,
      availableToDate: null,
      availableWeekdays: null,
      availabilityNotes: null
    }
  });

  const createProductMutation = useMutation({
    mutationFn: (data: InsertProduct) => apiRequest("/api/baker/products", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/baker/products"] });
      toast({ title: "Product created successfully!" });
      setIsAddingProduct(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error creating product", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const deleteProductMutation = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/baker/products/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/baker/products"] });
      toast({ title: "Product deleted successfully!" });
    },
    onError: (error: any) => {
      toast({ 
        title: "Error deleting product", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const onSubmit = (data: InsertProduct) => {
    createProductMutation.mutate(data);
  };

  const handleAvailabilityChange = (availability: any) => {
    Object.keys(availability).forEach(key => {
      form.setValue(key as keyof InsertProduct, availability[key]);
    });
  };

  const categories = [
    { value: "cake", label: "Cakes" },
    { value: "dessert", label: "Desserts" },
    { value: "bread", label: "Breads" },
    { value: "cookie", label: "Cookies" },
    { value: "pastry", label: "Pastries" },
    { value: "custom", label: "Custom Orders" }
  ];

  const tagOptions = [
    "Eggless", "Vegan", "Gluten-Free", "Sugar-Free", "Organic", 
    "Chocolate", "Vanilla", "Strawberry", "Birthday", "Wedding",
    "Anniversary", "Festival", "Healthy", "Kids-Special"
  ];

  if (!user || user.role !== 'baker') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground">Access denied. This page is for registered bakers only.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Package className="h-8 w-8" />
            My Products
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage your bakery products and availability
          </p>
        </div>
        
        <div className="flex gap-3">
          <Dialog open={showWhatsAppHelp} onOpenChange={setShowWhatsAppHelp}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="whatsapp-help-button">
                <MessageCircle className="h-4 w-4 mr-2" />
                Need Help?
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Need Help Adding Products?</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  If you need help uploading your products, you can reach out to us on WhatsApp with the following details:
                </p>
                <ul className="list-disc list-inside space-y-2 text-sm">
                  <li><strong>Product Name:</strong> What is the name of your product?</li>
                  <li><strong>Price:</strong> How much do you charge for it?</li>
                  <li><strong>Availability:</strong> When is it available? (Always, specific dates, weekends only, etc.)</li>
                  <li><strong>Location:</strong> Your delivery/pickup location</li>
                  <li><strong>Description:</strong> Brief description of the product</li>
                  <li><strong>Photos:</strong> Send us clear photos of your products</li>
                </ul>
                <div className="flex justify-center pt-4">
                  <WhatsAppButton 
                    message="Hi! I need help uploading my bakery products to The Bakers Junction. Can you help me add my products with their details?"
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
            <DialogTrigger asChild>
              <Button data-testid="add-product-button">
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Product</DialogTitle>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Basic Details */}
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product Name *</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="e.g., Chocolate Truffle Cake" 
                              {...field} 
                              data-testid="input-product-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description *</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe your product, ingredients, special features..."
                              className="min-h-[100px]"
                              {...field}
                              data-testid="textarea-product-description"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price (₹) *</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="299" 
                                {...field} 
                                data-testid="input-product-price"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category *</FormLabel>
                            <Select value={field.value} onValueChange={field.onChange}>
                              <FormControl>
                                <SelectTrigger data-testid="select-product-category">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {categories.map(cat => (
                                  <SelectItem key={cat.value} value={cat.value}>
                                    {cat.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <Separator />

                  {/* Tags */}
                  <FormField
                    control={form.control}
                    name="tags"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tags (Select all that apply)</FormLabel>
                        <div className="grid grid-cols-3 gap-2">
                          {tagOptions.map(tag => (
                            <div key={tag} className="flex items-center space-x-2">
                              <Checkbox
                                id={tag}
                                checked={field.value?.includes(tag.toLowerCase()) || false}
                                onCheckedChange={(checked) => {
                                  const currentTags = field.value || [];
                                  const tagValue = tag.toLowerCase();
                                  if (checked) {
                                    field.onChange([...currentTags, tagValue]);
                                  } else {
                                    field.onChange(currentTags.filter(t => t !== tagValue));
                                  }
                                }}
                                data-testid={`checkbox-tag-${tag.toLowerCase()}`}
                              />
                              <label htmlFor={tag} className="text-sm">
                                {tag}
                              </label>
                            </div>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  {/* Delivery Options */}
                  <FormField
                    control={form.control}
                    name="deliveryOptions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Delivery Options *</FormLabel>
                        <div className="flex gap-4">
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="pickup"
                              checked={field.value?.includes("pickup") || false}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, "pickup"]);
                                } else {
                                  field.onChange(current.filter(opt => opt !== "pickup"));
                                }
                              }}
                              data-testid="checkbox-delivery-pickup"
                            />
                            <label htmlFor="pickup" className="text-sm">Pickup</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id="delivery"
                              checked={field.value?.includes("delivery") || false}
                              onCheckedChange={(checked) => {
                                const current = field.value || [];
                                if (checked) {
                                  field.onChange([...current, "delivery"]);
                                } else {
                                  field.onChange(current.filter(opt => opt !== "delivery"));
                                }
                              }}
                              data-testid="checkbox-delivery-delivery"
                            />
                            <label htmlFor="delivery" className="text-sm">Delivery</label>
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Separator />

                  {/* Availability Management */}
                  <div className="space-y-4">
                    <h3 className="font-medium flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Product Availability
                    </h3>
                    <AvailabilityManager
                      availabilityType={form.watch("availabilityType") as any}
                      availableFromDate={form.watch("availableFromDate")}
                      availableToDate={form.watch("availableToDate")}
                      availableWeekdays={form.watch("availableWeekdays") as any}
                      availabilityNotes={form.watch("availabilityNotes")}
                      onAvailabilityChange={handleAvailabilityChange}
                    />
                  </div>

                  {/* Submit */}
                  <div className="flex justify-end gap-3 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddingProduct(false)}
                      data-testid="button-cancel-product"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createProductMutation.isPending}
                      data-testid="button-save-product"
                    >
                      {createProductMutation.isPending ? "Saving..." : "Save Product"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Products Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-video bg-gray-200 rounded-t-lg"></div>
              <CardContent className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No products yet</h3>
            <p className="text-muted-foreground mb-6">
              Start by adding your first product to showcase your baking skills!
            </p>
            <div className="flex gap-3 justify-center">
              <Button onClick={() => setIsAddingProduct(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Product
              </Button>
              <Button variant="outline" onClick={() => setShowWhatsAppHelp(true)}>
                <MessageCircle className="h-4 w-4 mr-2" />
                Get Help
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product: any) => (
            <Card key={product.id} className="overflow-hidden">
              <div className="aspect-video bg-gray-100 flex items-center justify-center">
                {product.images?.[0] ? (
                  <img 
                    src={product.images[0]} 
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="h-12 w-12 text-gray-400" />
                )}
              </div>
              <CardContent className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold line-clamp-1">{product.name}</h3>
                  <Badge variant={product.isAvailable ? "default" : "secondary"}>
                    {product.isAvailable ? "Available" : "Unavailable"}
                  </Badge>
                </div>
                
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {product.description}
                </p>
                
                <div className="flex justify-between items-center mb-3">
                  <span className="text-lg font-bold text-primary">₹{product.price}</span>
                  <Badge variant="outline" className="text-xs">
                    {product.category}
                  </Badge>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                  <Clock className="h-3 w-3" />
                  <span className="capitalize">
                    {product.availabilityType === "always" && "Always available"}
                    {product.availabilityType === "specific_date" && "Specific dates"}
                    {product.availabilityType === "date_range" && "Date range"}
                    {product.availabilityType === "weekdays" && "Weekdays only"}
                    {product.availabilityType === "weekends" && "Weekends only"}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline">
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => deleteProductMutation.mutate(product.id)}
                      disabled={deleteProductMutation.isPending}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                  
                  {product.rating && (
                    <div className="text-sm text-muted-foreground">
                      ⭐ {product.rating} ({product.reviewCount})
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}