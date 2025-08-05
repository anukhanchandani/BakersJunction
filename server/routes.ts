import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProductSchema, insertCourseSchema, insertRecipeSchema, insertOrderSchema, insertEnrollmentSchema, insertWorkshopSchema, insertWorkshopBookingSchema, insertForumPostSchema, insertForumReplySchema, insertReviewSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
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
      const { category, location, tags } = req.query;
      const filters: any = {};
      
      if (category) filters.category = category as string;
      if (location) filters.location = location as string;
      if (tags) filters.tags = (tags as string).split(',');
      
      const products = await storage.getProducts(filters);
      
      // Enrich with baker info
      const enrichedProducts = await Promise.all(
        products.map(async (product) => {
          const baker = await storage.getUser(product.bakerId);
          return { ...product, baker };
        })
      );
      
      res.json(enrichedProducts);
    } catch (error: any) {
      res.status(500).json({ message: "Error fetching products: " + error.message });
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
      
      res.json({ ...product, baker, reviews });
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
