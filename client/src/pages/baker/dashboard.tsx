import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useAuth } from "@/hooks/useAuth";
import { ShoppingBag, Upload, Eye, Edit2, Trash2, Plus } from "lucide-react";
import type { UploadResult } from '@uppy/core';
import type { Product } from "@shared/schema";

const productSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.string().min(1, "Price is required").regex(/^\d+(\.\d{1,2})?$/, "Invalid price format"),
  category: z.string().min(1, "Category is required"),
  tags: z.string().optional(),
  deliveryOptions: z.array(z.string()).min(1, "Select at least one delivery option"),
});

type ProductForm = z.infer<typeof productSchema>;

export default function BakerDashboard() {
  const { user } = useAuth();
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/my"],
    enabled: !!user?.id,
  });

  const form = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      category: "",
      tags: "",
      deliveryOptions: [],
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductForm) => {
      const response = await apiRequest("POST", "/api/products", {
        ...data,
        price: parseFloat(data.price),
        tags: data.tags ? data.tags.split(",").map(tag => tag.trim()) : [],
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Product Created",
        description: "Your product has been added successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
      setIsAddingProduct(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload");
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>, productId: string) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      try {
        await apiRequest("PUT", `/api/products/${productId}/images`, {
          imageURL: uploadURL,
        });
        toast({
          title: "Image Uploaded",
          description: "Product image has been added successfully!",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/products/my"] });
      } catch (error: any) {
        toast({
          title: "Upload Error",
          description: error.message,
          variant: "destructive",
        });
      }
    }
  };

  const onSubmit = (data: ProductForm) => {
    createProductMutation.mutate(data);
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
                <div className="border rounded-lg p-6 mb-6 bg-gray-50">
                  <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Product Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Chocolate Cake" data-testid="input-product-name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={form.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price (₹)</FormLabel>
                              <FormControl>
                                <Input placeholder="299.00" data-testid="input-product-price" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Delicious homemade chocolate cake with rich frosting..."
                                data-testid="textarea-product-description"
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-product-category">
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="cake">Cakes</SelectItem>
                                  <SelectItem value="dessert">Desserts</SelectItem>
                                  <SelectItem value="bread">Bread</SelectItem>
                                  <SelectItem value="cookies">Cookies</SelectItem>
                                  <SelectItem value="pastry">Pastries</SelectItem>
                                  <SelectItem value="custom">Custom Orders</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="tags"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Tags (comma separated)</FormLabel>
                              <FormControl>
                                <Input 
                                  placeholder="eggless, vegan, chocolate"
                                  data-testid="input-product-tags"
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="flex gap-4">
                        <Button 
                          type="submit" 
                          disabled={createProductMutation.isPending}
                          className="bg-whatsapp text-white hover:bg-whatsapp-dark"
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
                </div>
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
                          
                          <div className="absolute bottom-2 right-2">
                            <ObjectUploader
                              maxNumberOfFiles={1}
                              maxFileSize={5 * 1024 * 1024} // 5MB
                              onGetUploadParameters={handleGetUploadParameters}
                              onComplete={(result) => handleUploadComplete(result, product.id)}
                              buttonClassName="bg-white/80 hover:bg-white text-gray-700 p-2 rounded-full shadow-lg"
                            >
                              <Upload className="w-4 h-4" />
                            </ObjectUploader>
                          </div>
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