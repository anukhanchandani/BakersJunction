import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useAuth } from "@/hooks/useAuth";
import { ShoppingBag, Upload, Eye, Edit2, Trash2, Plus, Camera, Clock } from "lucide-react";
import type { UploadResult } from '@uppy/core';
import { insertProductSchema, type InsertProduct, type Product } from "@shared/schema";
import AvailabilityManager from "@/components/availability-manager";

const productFormSchema = insertProductSchema.extend({
  images: insertProductSchema.shape.images.optional()
});

const categories = [
  { value: "cake", label: "Cakes" },
  { value: "dessert", label: "Desserts" },
  { value: "bread", label: "Bread" },
  { value: "cookies", label: "Cookies" },
  { value: "pastry", label: "Pastries" },
  { value: "custom", label: "Custom Orders" }
];

const tagOptions = ["Eggless", "Vegan", "Sugar-free", "Gluten-free", "Dairy-free", "Nut-free", "Organic", "Premium", "Seasonal"];

const deliveryOptions = [
  { value: "pickup", label: "Pickup only" },
  { value: "delivery", label: "Delivery available" },
  { value: "both", label: "Both pickup & delivery" }
];

export default function BakerDashboard() {
  const { user } = useAuth();
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/my"],
    enabled: !!user?.id,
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
      queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
      toast({ title: "Product created successfully!" });
      setIsAddingProduct(false);
      form.reset();
      setUploadedImages([]);
    },
    onError: (error: any) => {
      toast({ 
        title: "Error creating product", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const handleGetUploadParameters = async () => {
    const response = await fetch("/api/objects/upload", {
      method: "POST",
      credentials: "include"
    });
    
    if (!response.ok) {
      throw new Error("Failed to get upload URL");
    }
    
    const { uploadURL } = await response.json();
    return {
      method: "PUT" as const,
      url: uploadURL,
    };
  };

  const handleImageUploadComplete = (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const newImageUrls = result.successful.map(file => file.uploadURL).filter((url): url is string => !!url);
      setUploadedImages(prev => [...prev, ...newImageUrls]);
    }
  };

  const onSubmit = (data: InsertProduct) => {
    createProductMutation.mutate({
      ...data,
      images: uploadedImages
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please log in to access your baker dashboard.</p>
        </div>
      </div>
    );
  }

  if (user.role !== "baker") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Access denied. Baker account required.</p>
        </div>
      </div>
    );
  }

  if (!user.registrationPaid) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Registration Payment Required</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Please complete your ₹500 registration payment to access your baker dashboard.
            </p>
            <Button 
              onClick={() => window.location.href = "/auth/register"}
              className="w-full bg-whatsapp text-white hover:bg-whatsapp-dark"
            >
              Complete Registration
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-white to-orange-warm/5 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Baker Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user.fullName}! Manage your products and orders.</p>
        </div>

        <div className="grid gap-6">
          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <ShoppingBag className="w-5 h-5 text-whatsapp" />
                  <span className="text-sm font-medium text-gray-600">Total Products</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-2">{products.length}</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Eye className="w-5 h-5 text-golden" />
                  <span className="text-sm font-medium text-gray-600">Active Products</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {products.filter(p => p.isAvailable).length}
                </p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Upload className="w-5 h-5 text-orange-warm" />
                  <span className="text-sm font-medium text-gray-600">Avg Rating</span>
                </div>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {products.length > 0 
                    ? (products.reduce((sum, p) => sum + parseFloat(p.rating || "0"), 0) / products.length).toFixed(1)
                    : "0.0"
                  }
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Products Section */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>My Products</CardTitle>
                <Button 
                  onClick={() => setIsAddingProduct(true)}
                  className="bg-whatsapp text-white hover:bg-whatsapp-dark"
                  data-testid="button-add-product"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {isAddingProduct && (
                <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Add New Product</DialogTitle>
                    </DialogHeader>
                    
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Product Images */}
                        <div className="space-y-4">
                          <div>
                            <h3 className="font-medium mb-3 flex items-center gap-2">
                              <Camera className="h-4 w-4" />
                              Product Images *
                            </h3>
                            
                            {uploadedImages.length > 0 && (
                              <div className="grid grid-cols-3 gap-2 mb-4">
                                {uploadedImages.map((image, index) => (
                                  <div key={index} className="relative">
                                    <img 
                                      src={image} 
                                      alt={`Product ${index + 1}`}
                                      className="w-full h-20 object-cover rounded border"
                                    />
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="destructive"
                                      className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                                      onClick={() => setUploadedImages(prev => prev.filter((_, i) => i !== index))}
                                    >
                                      ×
                                    </Button>
                                  </div>
                                ))}
                              </div>
                            )}
                            
                            <ObjectUploader
                              maxNumberOfFiles={5}
                              maxFileSize={5242880} // 5MB
                              onGetUploadParameters={handleGetUploadParameters}
                              onComplete={handleImageUploadComplete}
                              buttonClassName="w-full"
                            >
                              <div className="flex items-center gap-2">
                                <Camera className="h-4 w-4" />
                                {uploadedImages.length === 0 ? "Add Product Images" : "Add More Images"}
                              </div>
                            </ObjectUploader>
                            <p className="text-xs text-muted-foreground mt-1">
                              Upload up to 5 images (max 5MB each). First image will be the main product photo.
                            </p>
                          </div>
                        </div>

                        <Separator />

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
                              <div className="space-y-2">
                                {deliveryOptions.map(option => (
                                  <div key={option.value} className="flex items-center space-x-2">
                                    <Checkbox
                                      id={option.value}
                                      checked={field.value?.includes(option.value) || false}
                                      onCheckedChange={(checked) => {
                                        const currentOptions = field.value || [];
                                        if (checked) {
                                          field.onChange([...currentOptions, option.value]);
                                        } else {
                                          field.onChange(currentOptions.filter(o => o !== option.value));
                                        }
                                      }}
                                      data-testid={`checkbox-delivery-${option.value}`}
                                    />
                                    <label htmlFor={option.value} className="text-sm">
                                      {option.label}
                                    </label>
                                  </div>
                                ))}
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
                            onAvailabilityChange={(availability) => {
                              form.setValue('availabilityType', availability.availabilityType);
                              form.setValue('availableFromDate', availability.availableFromDate);
                              form.setValue('availableToDate', availability.availableToDate);
                              form.setValue('availableWeekdays', availability.availableWeekdays);
                              form.setValue('availabilityNotes', availability.availabilityNotes);
                            }}
                          />
                        </div>

                        <Separator />

                        {/* Form Actions */}
                        <div className="flex gap-4 pt-4">
                          <Button 
                            type="submit" 
                            disabled={createProductMutation.isPending}
                            className="bg-tjb-pink text-primary-foreground hover:bg-tjb-pink-dark"
                            data-testid="button-create-product"
                          >
                            {createProductMutation.isPending ? "Creating..." : "Create Product"}
                          </Button>
                          <Button 
                            type="button" 
                            variant="outline"
                            onClick={() => setIsAddingProduct(false)}
                            data-testid="button-cancel-product"
                          >
                            Cancel
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              )}

              {productsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-whatsapp border-t-transparent rounded-full mx-auto" />
                  <p className="text-gray-600 mt-2">Loading products...</p>
                </div>
              ) : products.length === 0 ? (
                <div className="text-center py-8">
                  <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No products yet. Add your first product to get started!</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.map((product) => (
                    <Card key={product.id} className="group hover:shadow-lg transition-shadow">
                      <CardContent className="p-4">
                        <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden relative">
                          {product.images && product.images.length > 0 ? (
                            <img 
                              src={`/objects/${product.images[0].replace('/objects/', '')}`}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <ShoppingBag className="w-12 h-12" />
                            </div>
                          )}
                          
                          {!product.images || product.images.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                              <span className="text-xs text-gray-500">No image</span>
                            </div>
                          )}
                        </div>
                        
                        <h3 className="font-semibold text-gray-900 mb-1">{product.name}</h3>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{product.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-bold text-whatsapp">₹{product.price}</span>
                          <div className="flex space-x-1">
                            <Button size="sm" variant="outline" data-testid={`button-edit-product-${product.id}`}>
                              <Edit2 className="w-3 h-3" />
                            </Button>
                            <Button size="sm" variant="outline" data-testid={`button-delete-product-${product.id}`}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex flex-wrap gap-1">
                          {product.tags?.slice(0, 3).map((tag, index) => (
                            <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}