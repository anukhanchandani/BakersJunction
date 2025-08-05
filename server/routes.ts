import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { requireAuth, requireRole, requireBakerRegistration, hashPassword, comparePassword, type AuthenticatedRequest } from "./auth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import session from "express-session";
import MemoryStore from "memorystore";

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
});
import { insertProductSchema, insertCourseSchema, insertRecipeSchema, insertOrderSchema, insertEnrollmentSchema, insertWorkshopSchema, insertWorkshopBookingSchema, insertForumPostSchema, insertForumReplySchema, insertReviewSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  const MemoryStoreSession = MemoryStore(session);
  app.use(session({
    secret: process.env.SESSION_SECRET || 'your-secret-key-change-in-production',
    resave: false,
    saveUninitialized: false,
    store: new MemoryStoreSession({
      checkPeriod: 86400000 // prune expired entries every 24h
    }),
    cookie: {
      secure: false, // Disable secure for Replit deployments
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'lax' as const
    }
  }));
  
  // Authentication routes
  app.post("/api/auth/register/customer", async (req, res) => {
    try {
      const { fullName, username, email, password, phone, location } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password and create user
      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        fullName,
        username,
        email,
        password: hashedPassword,
        phone,
        location,
        role: "user",
        registrationPaid: true, // Customers register for free
      });

      // Set session
      req.session.userId = user.id;
      
      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: "Registration failed: " + error.message });
    }
  });

  app.post("/api/auth/register/baker", async (req, res) => {
    try {
      const { fullName, username, email, password, phone, location, businessName } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists with this email" });
      }

      const existingUsername = await storage.getUserByUsername(username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password and create user (unpaid initially)
      const hashedPassword = await hashPassword(password);
      const user = await storage.createUser({
        fullName,
        username,
        email,
        password: hashedPassword,
        phone,
        location,
        role: "baker",
        businessName,
        registrationPaid: false, // Will be set to true after payment
      });

      // Create Stripe customer
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.fullName,
        metadata: {
          userId: user.id,
          userType: 'baker',
        },
      });

      // Update user with Stripe customer ID
      await storage.updateUserStripeCustomer(user.id, customer.id);

      // Create payment intent for ₹500 registration fee
      const paymentIntent = await stripe.paymentIntents.create({
        amount: 50000, // ₹500 in paisa
        currency: "inr",
        customer: customer.id,
        metadata: {
          userId: user.id,
          purpose: 'baker_registration',
        },
        description: 'Baker Registration Fee - The Bakers Junction',
      });

      res.json({ 
        paymentUrl: `${req.protocol}://${req.get('host')}/auth/baker-payment?client_secret=${paymentIntent.client_secret}&user_id=${user.id}` 
      });
    } catch (error: any) {
      res.status(500).json({ message: "Baker registration failed: " + error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid email or password" });
      }

      // Set session
      req.session.userId = user.id;
      
      // Save session to ensure it's persisted
      req.session.save((err) => {
        if (err) {
          console.error('Session save error:', err);
          return res.status(500).json({ message: "Session error" });
        }
        
        // Return user without password
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed: " + error.message });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      const userId = req.session?.userId;
      console.log("Auth check - Session ID:", req.sessionID, "User ID:", userId);
      
      if (!userId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      const { password: _, ...userWithoutPassword } = user;
      console.log("Auth check - Returning user:", userWithoutPassword.email, userWithoutPassword.role, userWithoutPassword.registrationPaid);
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Auth check error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // Temporary fix endpoint to update baker registration
  app.post("/api/fix-baker-registration", async (req, res) => {
    try {
      const { email } = req.body;
      if (email === 'anu@thegreycells.com') {
        await storage.markBakerRegistrationPaid('f2760b3b-7ddc-49cf-81b7-1ab7187181e6');
        res.json({ message: "Baker registration updated" });
      } else {
        res.status(403).json({ message: "Not authorized" });
      }
    } catch (error) {
      console.error("Fix baker error:", error);
      res.status(500).json({ message: "Server error" });
    }
  });

  // Stripe webhook for payment confirmation
  app.post("/api/webhooks/stripe", async (req, res) => {
    try {
      const event = req.body;
      
      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        
        if (paymentIntent.metadata.purpose === 'baker_registration') {
          const userId = paymentIntent.metadata.userId;
          await storage.markBakerRegistrationPaid(userId);
        }
      }
      
      res.json({ received: true });
    } catch (error: any) {
      res.status(400).json({ message: "Webhook error: " + error.message });
    }
  });

  // Object storage routes
  app.get("/public-objects/:filePath(*)", async (req, res) => {
    const filePath = req.params.filePath;
    const objectStorageService = new ObjectStorageService();
    try {
      const file = await objectStorageService.searchPublicObject(filePath);
      if (!file) {
        return res.status(404).json({ error: "File not found" });
      }
      objectStorageService.downloadObject(file, res);
    } catch (error) {
      console.error("Error searching for public object:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/objects/upload", requireAuth, requireBakerRegistration, async (req: AuthenticatedRequest, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to generate upload URL: " + error.message });
    }
  });

  app.put("/api/products/:productId/images", requireAuth, requireBakerRegistration, async (req: AuthenticatedRequest, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const imagePath = objectStorageService.normalizeObjectEntityPath(req.body.imageURL);
      
      // Update product with image path
      const product = await storage.getProduct(req.params.productId);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      if (product.bakerId !== req.user!.id) {
        return res.status(403).json({ error: "Not authorized to update this product" });
      }

      const updatedImages = [...(product.images || []), imagePath];
      await storage.updateProduct(req.params.productId, { images: updatedImages });

      res.json({ imagePath });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to update product image: " + error.message });
    }
  });

  // Products API
  app.get("/api/products/my", requireAuth, requireBakerRegistration, async (req: AuthenticatedRequest, res) => {
    try {
      const products = await storage.getProductsByBaker(req.user!.id);
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching your products: " + error.message });
    }
  });

  app.post("/api/products", requireAuth, requireBakerRegistration, async (req: AuthenticatedRequest, res) => {
    try {
      const productData = insertProductSchema.parse({
        ...req.body,
        bakerId: req.user!.id,
      });
      
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error: any) {
      res.status(500).json({ message: "Error creating product: " + error.message });
    }
  });

  // Forum API routes
  app.get("/api/forum/posts", async (req, res) => {
    try {
      const posts = await storage.getForumPosts();
      res.json(posts);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching forum posts: " + error.message });
    }
  });

  app.post("/api/forum/posts", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const postData = insertForumPostSchema.parse({
        ...req.body,
        authorId: req.user!.id,
      });
      
      const post = await storage.createForumPost(postData);
      const enrichedPost = {
        ...post,
        author: req.user,
        replies: []
      };
      res.json(enrichedPost);
    } catch (error: any) {
      res.status(500).json({ message: "Error creating forum post: " + error.message });
    }
  });

  app.get("/api/forum/posts/:postId/replies", async (req, res) => {
    try {
      const replies = await storage.getForumReplies(req.params.postId);
      res.json(replies);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching replies: " + error.message });
    }
  });

  app.post("/api/forum/posts/:postId/replies", requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const replyData = insertForumReplySchema.parse({
        ...req.body,
        postId: req.params.postId,
        authorId: req.user!.id,
      });
      
      const reply = await storage.createForumReply(replyData);
      const enrichedReply = {
        ...reply,
        author: req.user
      };
      res.json(enrichedReply);
    } catch (error: any) {
      res.status(500).json({ message: "Error creating reply: " + error.message });
    }
  });

  // Admin API endpoints
  app.get("/api/admin/commission-stats", async (req, res) => {
    try {
      const stats = await storage.getCommissionStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching commission stats: " + error.message });
    }
  });

  app.get("/api/admin/courses/pending", async (req, res) => {
    try {
      const pendingCourses = await storage.getCourses({ isApproved: false });
      const enrichedCourses = await Promise.all(
        pendingCourses.map(async (course) => {
          const instructor = await storage.getUser(course.instructorId);
          return { ...course, instructor };
        })
      );
      res.json(enrichedCourses);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching pending courses: " + error.message });
    }
  });

  app.post("/api/admin/courses/:id/approve", async (req, res) => {
    try {
      const course = await storage.approveCourse(req.params.id);
      res.json(course);
    } catch (error: any) {
      res.status(500).json({ message: "Error approving course: " + error.message });
    }
  });

  app.post("/api/admin/courses/:id/reject", async (req, res) => {
    try {
      const course = await storage.rejectCourse(req.params.id);
      res.json(course);
    } catch (error: any) {
      res.status(500).json({ message: "Error rejecting course: " + error.message });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    try {
      const { role, verified } = req.query;
      const filters: any = {};
      if (role) filters.role = role as string;
      if (verified !== undefined) filters.isVerified = verified === 'true';
      
      const users = await storage.getUsers(filters);
      res.json(users);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching users: " + error.message });
    }
  });
  
  // Products API
  app.get("/api/products", async (req, res) => {
    try {
      const { category, location, tags, page = '1', limit = '8', availableDate, availabilityType } = req.query;
      const filters: any = {};
      
      if (category) filters.category = category as string;
      if (location) filters.location = location as string;
      if (tags) filters.tags = (tags as string).split(',');
      if (availableDate) filters.availableDate = availableDate as string;
      if (availabilityType) filters.availabilityType = availabilityType as string;
      
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);
      const offset = (pageNum - 1) * limitNum;
      
      const { products, total } = await storage.getProductsPaginated(filters, limitNum, offset);
      
      // Enrich with baker info (excluding sensitive data)
      const enrichedProducts = await Promise.all(
        products.map(async (product) => {
          const baker = await storage.getUser(product.bakerId);
          if (baker) {
            const { password, ...safeUser } = baker;
            return { ...product, baker: safeUser };
          }
          return product;
        })
      );
      
      res.json({ 
        products: enrichedProducts, 
        total, 
        page: pageNum, 
        limit: limitNum,
        hasMore: offset + limitNum < total
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching products: " + error.message });
    }
  });

  // Single Product API
  app.get("/api/products/:id", async (req, res) => {
    try {
      const productId = req.params.id;
      const product = await storage.getProduct(productId);
      
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }

      // Enrich with baker info (excluding sensitive data)
      const baker = await storage.getUser(product.bakerId);
      if (baker) {
        const { password, ...safeUser } = baker;
        const enrichedProduct = { ...product, baker: safeUser };
        res.json(enrichedProduct);
      } else {
        res.json(product);
      }
    } catch (error: any) {
      console.error("Error fetching product:", error);
      res.status(500).json({ error: "Failed to fetch product: " + error.message });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      
      const baker = await storage.getUser(product.bakerId);
      const reviews = await storage.getReviewsForEntity("product", product.id);
      
      if (baker) {
        const { password, ...safeUser } = baker;
        res.json({ ...product, baker: safeUser, reviews });
      } else {
        res.json({ ...product, reviews });
      }
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching product: " + error.message });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const validatedData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(validatedData);
      res.status(201).json(product);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating product: " + error.message });
    }
  });

  // Courses API
  app.get("/api/courses", async (req, res) => {
    try {
      const { level, category, approved } = req.query;
      const filters: any = {};
      
      if (level) filters.level = level as string;
      if (category) filters.category = category as string;
      if (approved !== undefined) filters.isApproved = approved === 'true';
      
      const courses = await storage.getCourses(filters);
      
      // Enrich with instructor info
      const enrichedCourses = await Promise.all(
        courses.map(async (course) => {
          const instructor = await storage.getUser(course.instructorId);
          return { ...course, instructor };
        })
      );
      
      res.json(enrichedCourses);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching courses: " + error.message });
    }
  });

  app.get("/api/courses/:id", async (req, res) => {
    try {
      const course = await storage.getCourse(req.params.id);
      if (!course) {
        return res.status(404).json({ message: "Course not found" });
      }
      
      const instructor = await storage.getUser(course.instructorId);
      const reviews = await storage.getReviewsForEntity("course", course.id);
      
      res.json({ ...course, instructor, reviews });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching course: " + error.message });
    }
  });

  app.post("/api/courses", async (req, res) => {
    try {
      const validatedData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(validatedData);
      res.status(201).json(course);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating course: " + error.message });
    }
  });

  app.patch("/api/courses/:id/approve", async (req, res) => {
    try {
      const course = await storage.approveCourse(req.params.id);
      res.json(course);
    } catch (error: any) {
      res.status(500).json({ message: "Error approving course: " + error.message });
    }
  });

  // Recipes API
  app.get("/api/recipes", async (req, res) => {
    try {
      const { category, difficulty, featured } = req.query;
      
      if (featured === 'true') {
        const recipes = await storage.getFeaturedRecipes();
        const enrichedRecipes = await Promise.all(
          recipes.map(async (recipe) => {
            const author = await storage.getUser(recipe.authorId);
            return { ...recipe, author };
          })
        );
        return res.json(enrichedRecipes);
      }
      
      const filters: any = { isApproved: true };
      if (category) filters.category = category as string;
      if (difficulty) filters.difficulty = difficulty as string;
      
      const recipes = await storage.getRecipes(filters);
      
      const enrichedRecipes = await Promise.all(
        recipes.map(async (recipe) => {
          const author = await storage.getUser(recipe.authorId);
          return { ...recipe, author };
        })
      );
      
      res.json(enrichedRecipes);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching recipes: " + error.message });
    }
  });

  app.get("/api/recipes/:id", async (req, res) => {
    try {
      const recipe = await storage.getRecipe(req.params.id);
      if (!recipe) {
        return res.status(404).json({ message: "Recipe not found" });
      }
      
      const author = await storage.getUser(recipe.authorId);
      const reviews = await storage.getReviewsForEntity("recipe", recipe.id);
      
      res.json({ ...recipe, author, reviews });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching recipe: " + error.message });
    }
  });

  app.post("/api/recipes", async (req, res) => {
    try {
      const validatedData = insertRecipeSchema.parse(req.body);
      const recipe = await storage.createRecipe(validatedData);
      res.status(201).json(recipe);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating recipe: " + error.message });
    }
  });

  // Orders API
  app.post("/api/orders", async (req, res) => {
    try {
      const orderData = req.body;
      
      // Calculate commission (8% for orders)
      const commissionRate = 0.08;
      const commissionAmount = orderData.totalAmount * commissionRate;
      
      const validatedData = insertOrderSchema.parse({
        ...orderData,
        commissionAmount,
        commissionRate,
      });
      
      const order = await storage.createOrder(validatedData);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating order: " + error.message });
    }
  });

  app.get("/api/orders/customer/:customerId", async (req, res) => {
    try {
      const orders = await storage.getOrdersByCustomer(req.params.customerId);
      
      const enrichedOrders = await Promise.all(
        orders.map(async (order) => {
          const baker = await storage.getUser(order.bakerId);
          const product = await storage.getProduct(order.productId);
          return { ...order, baker, product };
        })
      );
      
      res.json(enrichedOrders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching orders: " + error.message });
    }
  });

  app.get("/api/orders/baker/:bakerId", async (req, res) => {
    try {
      const orders = await storage.getOrdersByBaker(req.params.bakerId);
      
      const enrichedOrders = await Promise.all(
        orders.map(async (order) => {
          const customer = await storage.getUser(order.customerId);
          const product = await storage.getProduct(order.productId);
          return { ...order, customer, product };
        })
      );
      
      res.json(enrichedOrders);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching orders: " + error.message });
    }
  });

  // Enrollments API
  app.post("/api/enrollments", async (req, res) => {
    try {
      const enrollmentData = req.body;
      
      // Calculate commission (12% for courses)
      const commissionRate = 0.12;
      const commissionAmount = enrollmentData.amountPaid * commissionRate;
      
      const validatedData = insertEnrollmentSchema.parse({
        ...enrollmentData,
        commissionAmount,
        commissionRate,
      });
      
      const enrollment = await storage.createEnrollment(validatedData);
      res.status(201).json(enrollment);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating enrollment: " + error.message });
    }
  });

  app.get("/api/enrollments/student/:studentId", async (req, res) => {
    try {
      const enrollments = await storage.getEnrollmentsByStudent(req.params.studentId);
      
      const enrichedEnrollments = await Promise.all(
        enrollments.map(async (enrollment) => {
          const course = await storage.getCourse(enrollment.courseId);
          const instructor = await storage.getUser(enrollment.instructorId);
          return { ...enrollment, course, instructor };
        })
      );
      
      res.json(enrichedEnrollments);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching enrollments: " + error.message });
    }
  });

  // Baker dashboard endpoints
  app.get("/api/baker/products", requireAuth, requireRole("baker"), async (req, res) => {
    try {
      const bakerId = (req as AuthenticatedRequest).session.userId!;
      const products = await storage.getProductsByBaker(bakerId);
      res.json(products);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching baker products: " + error.message });
    }
  });

  app.post("/api/baker/products", requireAuth, requireRole("baker"), async (req, res) => {
    try {
      const bakerId = (req as AuthenticatedRequest).session.userId!;
      const productData = insertProductSchema.parse({
        ...req.body,
        bakerId,
        id: undefined // Let the database generate the ID
      });
      
      const product = await storage.createProduct(productData);
      res.json(product);
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ message: "Invalid product data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Error creating product: " + error.message });
      }
    }
  });

  app.delete("/api/baker/products/:id", requireAuth, requireRole("baker"), async (req, res) => {
    try {
      const bakerId = (req as AuthenticatedRequest).session.userId!;
      const productId = req.params.id;
      
      // Verify the product belongs to this baker
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      if (product.bakerId !== bakerId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.deleteProduct(productId);
      res.json({ message: "Product deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: "Error deleting product: " + error.message });
    }
  });

  // Object storage and image upload endpoints
  app.post("/api/objects/upload", requireAuth, requireRole("baker"), async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to generate upload URL: " + error.message });
    }
  });

  app.put("/api/product-images", requireAuth, requireRole("baker"), async (req, res) => {
    if (!req.body.imageURL) {
      return res.status(400).json({ error: "imageURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const imagePath = objectStorageService.normalizeObjectEntityPath(req.body.imageURL);
      
      res.json({ imagePath });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to process image: " + error.message });
    }
  });

  // Workshops API
  app.get("/api/workshops", async (req, res) => {
    try {
      const { upcoming, approved } = req.query;
      const filters: any = {};
      
      if (upcoming === 'true') filters.upcoming = true;
      if (approved !== undefined) filters.isApproved = approved === 'true';
      
      const workshops = await storage.getWorkshops(filters);
      
      const enrichedWorkshops = await Promise.all(
        workshops.map(async (workshop) => {
          const organizer = await storage.getUser(workshop.organizerId);
          return { ...workshop, organizer };
        })
      );
      
      res.json(enrichedWorkshops);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching workshops: " + error.message });
    }
  });

  app.post("/api/workshops", async (req, res) => {
    try {
      const validatedData = insertWorkshopSchema.parse(req.body);
      const workshop = await storage.createWorkshop(validatedData);
      res.status(201).json(workshop);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating workshop: " + error.message });
    }
  });

  app.post("/api/workshop-bookings", async (req, res) => {
    try {
      const bookingData = req.body;
      
      // Calculate commission (18% for workshops)
      const commissionRate = 0.18;
      const commissionAmount = bookingData.amountPaid * commissionRate;
      
      const validatedData = insertWorkshopBookingSchema.parse({
        ...bookingData,
        commissionAmount,
        commissionRate,
      });
      
      const booking = await storage.createWorkshopBooking(validatedData);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating workshop booking: " + error.message });
    }
  });

  // Forum API
  app.get("/api/forum/posts", async (req, res) => {
    try {
      const { category } = req.query;
      const posts = await storage.getForumPosts(category as string);
      
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const author = await storage.getUser(post.authorId);
          return { ...post, author };
        })
      );
      
      res.json(enrichedPosts);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching forum posts: " + error.message });
    }
  });

  app.get("/api/forum/posts/:id/replies", async (req, res) => {
    try {
      const replies = await storage.getForumReplies(req.params.id);
      
      const enrichedReplies = await Promise.all(
        replies.map(async (reply) => {
          const author = await storage.getUser(reply.authorId);
          return { ...reply, author };
        })
      );
      
      res.json(enrichedReplies);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching forum replies: " + error.message });
    }
  });

  app.post("/api/forum/posts", async (req, res) => {
    try {
      const validatedData = insertForumPostSchema.parse(req.body);
      const post = await storage.createForumPost(validatedData);
      res.status(201).json(post);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating forum post: " + error.message });
    }
  });

  app.post("/api/forum/replies", async (req, res) => {
    try {
      const validatedData = insertForumReplySchema.parse(req.body);
      const reply = await storage.createForumReply(validatedData);
      res.status(201).json(reply);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating forum reply: " + error.message });
    }
  });

  // Challenges API
  app.get("/api/challenges", async (req, res) => {
    try {
      const challenges = await storage.getActiveChallenges();
      res.json(challenges);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching challenges: " + error.message });
    }
  });

  // Reviews API
  app.post("/api/reviews", async (req, res) => {
    try {
      const validatedData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(validatedData);
      res.status(201).json(review);
    } catch (error: any) {
      res.status(400).json({ message: "Error creating review: " + error.message });
    }
  });

  // Admin API
  app.get("/api/admin/dashboard", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching dashboard stats: " + error.message });
    }
  });

  app.get("/api/admin/courses/pending", async (req, res) => {
    try {
      const courses = await storage.getPendingCourses();
      
      const enrichedCourses = await Promise.all(
        courses.map(async (course) => {
          const instructor = await storage.getUser(course.instructorId);
          return { ...course, instructor };
        })
      );
      
      res.json(enrichedCourses);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching pending courses: " + error.message });
    }
  });

  app.get("/api/admin/commission-stats", async (req, res) => {
    try {
      const orderStats = await storage.getOrderStats();
      const enrollmentStats = await storage.getEnrollmentStats();
      const workshopStats = await storage.getWorkshopStats();
      
      res.json({
        orders: orderStats,
        enrollments: enrollmentStats,
        workshops: workshopStats,
        total: {
          revenue: orderStats.totalRevenue + enrollmentStats.totalRevenue + workshopStats.totalRevenue,
          commission: orderStats.commissionEarned + enrollmentStats.commissionEarned + workshopStats.commissionEarned,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching commission stats: " + error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
