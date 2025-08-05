import { 
  users, products, courses, recipes, orders, enrollments, workshops, 
  workshopBookings, forumPosts, forumReplies, challenges, reviews,
  type User, type InsertUser, type Product, type InsertProduct, 
  type Course, type InsertCourse, type Recipe, type InsertRecipe,
  type Order, type InsertOrder, type Enrollment, type InsertEnrollment,
  type Workshop, type InsertWorkshop, type WorkshopBooking, type InsertWorkshopBooking,
  type ForumPost, type InsertForumPost, type ForumReply, type InsertForumReply,
  type Challenge, type InsertChallenge, type Review, type InsertReview
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, or, sql, count, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  updateUserStripeCustomer(id: string, stripeCustomerId: string): Promise<User>;
  markBakerRegistrationPaid(id: string): Promise<User>;
  getUsersByRole(role: string): Promise<User[]>;
  getUsers(filters?: { role?: string; isVerified?: boolean }): Promise<User[]>;

  // Products
  getProduct(id: string): Promise<Product | undefined>;
  getProductsByBaker(bakerId: string): Promise<Product[]>;
  getProducts(filters?: { category?: string; location?: string; tags?: string[]; availableDate?: string; availabilityType?: string }): Promise<Product[]>;
  getProductsPaginated(filters?: { category?: string; location?: string; tags?: string[]; availableDate?: string; availabilityType?: string }, limit?: number, offset?: number): Promise<{ products: Product[]; total: number }>;
  getProductsByBaker(bakerId: string): Promise<Product[]>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product>;
  deleteProduct(id: string): Promise<void>;

  // Courses
  getCourse(id: string): Promise<Course | undefined>;
  getCourses(filters?: { level?: string; category?: string; isApproved?: boolean }): Promise<Course[]>;
  getCoursesByInstructor(instructorId: string): Promise<Course[]>;
  getPendingCourses(): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, updates: Partial<InsertCourse>): Promise<Course>;
  approveCourse(id: string): Promise<Course>;
  rejectCourse(id: string): Promise<Course>;

  // Recipes
  getRecipe(id: string): Promise<Recipe | undefined>;
  getRecipes(filters?: { category?: string; difficulty?: string; isApproved?: boolean }): Promise<Recipe[]>;
  getFeaturedRecipes(): Promise<Recipe[]>;
  createRecipe(recipe: InsertRecipe): Promise<Recipe>;
  updateRecipe(id: string, updates: Partial<InsertRecipe>): Promise<Recipe>;
  approveRecipe(id: string): Promise<Recipe>;

  // Orders
  getOrder(id: string): Promise<Order | undefined>;
  getOrdersByCustomer(customerId: string): Promise<Order[]>;
  getOrdersByBaker(bakerId: string): Promise<Order[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  updateOrderStatus(id: string, status: string): Promise<Order>;
  getOrderStats(): Promise<{ totalOrders: number; totalRevenue: number; commissionEarned: number }>;

  // Enrollments
  getEnrollment(id: string): Promise<Enrollment | undefined>;
  getEnrollmentsByStudent(studentId: string): Promise<Enrollment[]>;
  getEnrollmentsByCourse(courseId: string): Promise<Enrollment[]>;
  createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment>;
  updateEnrollmentProgress(id: string, progress: number): Promise<Enrollment>;
  getEnrollmentStats(): Promise<{ totalEnrollments: number; totalRevenue: number; commissionEarned: number }>;

  // Workshops
  getWorkshop(id: string): Promise<Workshop | undefined>;
  getWorkshops(filters?: { upcoming?: boolean; isApproved?: boolean }): Promise<Workshop[]>;
  createWorkshop(workshop: InsertWorkshop): Promise<Workshop>;
  updateWorkshop(id: string, updates: Partial<InsertWorkshop>): Promise<Workshop>;
  approveWorkshop(id: string): Promise<Workshop>;

  // Workshop Bookings
  getWorkshopBooking(id: string): Promise<WorkshopBooking | undefined>;
  getWorkshopBookingsByParticipant(participantId: string): Promise<WorkshopBooking[]>;
  getWorkshopBookingsByWorkshop(workshopId: string): Promise<WorkshopBooking[]>;
  createWorkshopBooking(booking: InsertWorkshopBooking): Promise<WorkshopBooking>;
  getWorkshopStats(): Promise<{ totalBookings: number; totalRevenue: number; commissionEarned: number }>;

  // Forum
  getForumPost(id: string): Promise<ForumPost | undefined>;
  getForumPosts(category?: string): Promise<ForumPost[]>;
  createForumPost(post: InsertForumPost): Promise<ForumPost>;
  getForumReplies(postId: string): Promise<ForumReply[]>;
  createForumReply(reply: InsertForumReply): Promise<ForumReply>;

  // Challenges
  getChallenge(id: string): Promise<Challenge | undefined>;
  getActiveChallenges(): Promise<Challenge[]>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;

  // Reviews
  createReview(review: InsertReview): Promise<Review>;
  getReviewsForEntity(entityType: string, entityId: string): Promise<Review[]>;

  // Analytics
  getDashboardStats(): Promise<{
    activeUsers: number;
    totalCourses: number;
    totalOrders: number;
    totalRevenue: number;
    commissionEarned: number;
  }>;
  getCommissionStats(): Promise<{
    totalCommissionEarned: number;
    courseCommissions: number;
    orderCommissions: number;
    workshopCommissions: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [user] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return user;
  }

  async updateUserStripeCustomer(id: string, stripeCustomerId: string): Promise<User> {
    const [user] = await db.update(users).set({ stripeCustomerId }).where(eq(users.id, id)).returning();
    return user;
  }

  async markBakerRegistrationPaid(id: string): Promise<User> {
    const [user] = await db.update(users).set({ registrationPaid: true }).where(eq(users.id, id)).returning();
    return user;
  }

  async getUsersByRole(role: string): Promise<User[]> {
    return await db.select().from(users).where(eq(users.role, role));
  }

  async getUsers(filters?: { role?: string; isVerified?: boolean }): Promise<User[]> {
    const conditions = [];
    
    if (filters?.role) {
      conditions.push(eq(users.role, filters.role));
    }
    if (filters?.isVerified !== undefined) {
      conditions.push(eq(users.isVerified, filters.isVerified));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(users).where(and(...conditions)).orderBy(desc(users.createdAt));
    }
    
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  // Products
  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getProducts(filters?: { category?: string; location?: string; tags?: string[]; availableDate?: string; availabilityType?: string }): Promise<Product[]> {
    const conditions = [eq(products.isAvailable, true)];
    
    if (filters?.category) {
      conditions.push(eq(products.category, filters.category));
    }
    
    // Add availability filtering
    if (filters?.availableDate || filters?.availabilityType) {
      const availConditions = this.buildAvailabilityConditions(filters.availableDate, filters.availabilityType);
      conditions.push(...availConditions);
    }
    
    return await db.select().from(products).where(and(...conditions)).orderBy(desc(products.createdAt));
  }

  async getProductsByBaker(bakerId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.bakerId, bakerId)).orderBy(desc(products.createdAt));
  }

  async getProductsPaginated(filters?: { category?: string; location?: string; tags?: string[]; availableDate?: string; availabilityType?: string }, limit: number = 8, offset: number = 0): Promise<{ products: Product[]; total: number }> {
    const conditions = [eq(products.isAvailable, true)];
    
    if (filters?.category) {
      conditions.push(eq(products.category, filters.category));
    }
    
    // Add availability filtering
    if (filters?.availableDate || filters?.availabilityType) {
      const availConditions = this.buildAvailabilityConditions(filters.availableDate, filters.availabilityType);
      conditions.push(...availConditions);
    }
    
    // Handle location filtering by joining with users table
    if (filters?.location) {
      // Get total count with location filter
      const [totalResult] = await db.select({ count: count() })
        .from(products)
        .leftJoin(users, eq(products.bakerId, users.id))
        .where(and(...conditions, like(users.location, `%${filters.location}%`)));
      const total = totalResult.count;
      
      // Get paginated products with location filter
      const paginatedProducts = await db.select({
        id: products.id,
        bakerId: products.bakerId,
        name: products.name,
        description: products.description,
        price: products.price,
        category: products.category,
        tags: products.tags,
        images: products.images,
        isAvailable: products.isAvailable,
        deliveryOptions: products.deliveryOptions,
        rating: products.rating,
        reviewCount: products.reviewCount,
        availabilityType: products.availabilityType,
        availableFromDate: products.availableFromDate,
        availableToDate: products.availableToDate,
        availableWeekdays: products.availableWeekdays,
        availabilityNotes: products.availabilityNotes,
        createdAt: products.createdAt
      })
        .from(products)
        .leftJoin(users, eq(products.bakerId, users.id))
        .where(and(...conditions, like(users.location, `%${filters.location}%`)))
        .orderBy(desc(products.createdAt))
        .limit(limit)
        .offset(offset);
      
      return { products: paginatedProducts, total };
    } else {
      // Get total count without location filter
      const [totalResult] = await db.select({ count: count() }).from(products).where(and(...conditions));
      const total = totalResult.count;
      
      // Get paginated products without location filter
      const paginatedProducts = await db.select()
        .from(products)
        .where(and(...conditions))
        .orderBy(desc(products.createdAt))
        .limit(limit)
        .offset(offset);
      
      return { products: paginatedProducts, total };
    }
  }

  async getProductsByBaker(bakerId: string): Promise<Product[]> {
    return await db.select().from(products).where(eq(products.bakerId, bakerId)).orderBy(desc(products.createdAt));
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values(product).returning();
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product> {
    const [product] = await db.update(products).set(updates).where(eq(products.id, id)).returning();
    return product;
  }

  async deleteProduct(id: string): Promise<void> {
    await db.delete(products).where(eq(products.id, id));
  }

  // Helper method for availability filtering
  private buildAvailabilityConditions(availableDate?: string, availabilityType?: string) {
    const conditions: any[] = [];
    
    if (availabilityType) {
      conditions.push(eq(products.availabilityType, availabilityType));
    }
    
    if (availableDate) {
      const targetDate = new Date(availableDate);
      const dayOfWeek = targetDate.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
      
      conditions.push(or(
        // Always available products
        eq(products.availabilityType, 'always'),
        
        // Specific date match
        and(
          eq(products.availabilityType, 'specific_date'),
          eq(products.availableFromDate, availableDate)
        ),
        
        // Date range match
        and(
          eq(products.availabilityType, 'date_range'),
          gte(products.availableToDate, availableDate),
          lte(products.availableFromDate, availableDate)
        ),
        
        // Weekdays match
        and(
          eq(products.availabilityType, 'weekdays'),
          sql`${products.availableWeekdays} @> ARRAY[${dayOfWeek}]::text[]`
        ),
        
        // Weekend match
        and(
          eq(products.availabilityType, 'weekends'),
          or(
            eq(sql`${dayOfWeek}`, 'saturday'),
            eq(sql`${dayOfWeek}`, 'sunday')
          )
        )
      ));
    }
    
    return conditions;
  }

  // Courses
  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async getCourses(filters?: { level?: string; category?: string; isApproved?: boolean }): Promise<Course[]> {
    const conditions = [];
    
    if (filters?.isApproved !== undefined) {
      conditions.push(eq(courses.isApproved, filters.isApproved));
    }
    if (filters?.level) {
      conditions.push(eq(courses.level, filters.level));
    }
    if (filters?.category) {
      conditions.push(eq(courses.category, filters.category));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(courses).where(and(...conditions)).orderBy(desc(courses.createdAt));
    }
    
    return await db.select().from(courses).orderBy(desc(courses.createdAt));
  }

  async getCoursesByInstructor(instructorId: string): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.instructorId, instructorId)).orderBy(desc(courses.createdAt));
  }

  async getPendingCourses(): Promise<Course[]> {
    return await db.select().from(courses).where(eq(courses.isApproved, false)).orderBy(desc(courses.createdAt));
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: string, updates: Partial<InsertCourse>): Promise<Course> {
    const [course] = await db.update(courses).set(updates).where(eq(courses.id, id)).returning();
    return course;
  }

  async approveCourse(id: string): Promise<Course> {
    const [course] = await db.update(courses).set({ isApproved: true, isPublished: true }).where(eq(courses.id, id)).returning();
    return course;
  }

  async rejectCourse(id: string): Promise<Course> {
    const [course] = await db.update(courses).set({ isApproved: false, isPublished: false }).where(eq(courses.id, id)).returning();
    return course;
  }

  // Recipes
  async getRecipe(id: string): Promise<Recipe | undefined> {
    const [recipe] = await db.select().from(recipes).where(eq(recipes.id, id));
    return recipe || undefined;
  }

  async getRecipes(filters?: { category?: string; difficulty?: string; isApproved?: boolean }): Promise<Recipe[]> {
    const conditions = [];
    
    if (filters?.isApproved !== undefined) {
      conditions.push(eq(recipes.isApproved, filters.isApproved));
    }
    if (filters?.difficulty) {
      conditions.push(eq(recipes.difficulty, filters.difficulty));
    }
    if (filters?.category) {
      conditions.push(eq(recipes.category, filters.category));
    }
    
    if (conditions.length > 0) {
      return await db.select().from(recipes).where(and(...conditions)).orderBy(desc(recipes.createdAt));
    }
    
    return await db.select().from(recipes).orderBy(desc(recipes.createdAt));
  }

  async getFeaturedRecipes(): Promise<Recipe[]> {
    return await db.select().from(recipes).where(and(eq(recipes.isApproved, true), eq(recipes.isFeatured, true))).orderBy(desc(recipes.rating));
  }

  async createRecipe(recipe: InsertRecipe): Promise<Recipe> {
    const [newRecipe] = await db.insert(recipes).values(recipe).returning();
    return newRecipe;
  }

  async updateRecipe(id: string, updates: Partial<InsertRecipe>): Promise<Recipe> {
    const [recipe] = await db.update(recipes).set(updates).where(eq(recipes.id, id)).returning();
    return recipe;
  }

  async approveRecipe(id: string): Promise<Recipe> {
    const [recipe] = await db.update(recipes).set({ isApproved: true }).where(eq(recipes.id, id)).returning();
    return recipe;
  }

  // Orders
  async getOrder(id: string): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order || undefined;
  }

  async getOrdersByCustomer(customerId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.customerId, customerId)).orderBy(desc(orders.createdAt));
  }

  async getOrdersByBaker(bakerId: string): Promise<Order[]> {
    return await db.select().from(orders).where(eq(orders.bakerId, bakerId)).orderBy(desc(orders.createdAt));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [newOrder] = await db.insert(orders).values(order).returning();
    return newOrder;
  }

  async updateOrderStatus(id: string, status: string): Promise<Order> {
    const [order] = await db.update(orders).set({ status }).where(eq(orders.id, id)).returning();
    return order;
  }

  async getOrderStats(): Promise<{ totalOrders: number; totalRevenue: number; commissionEarned: number }> {
    const [stats] = await db.select({
      totalOrders: count(),
      totalRevenue: sql<number>`COALESCE(SUM(${orders.totalAmount}), 0)`,
      commissionEarned: sql<number>`COALESCE(SUM(${orders.commissionAmount}), 0)`,
    }).from(orders);
    
    return {
      totalOrders: stats.totalOrders,
      totalRevenue: Number(stats.totalRevenue),
      commissionEarned: Number(stats.commissionEarned),
    };
  }

  // Enrollments
  async getEnrollment(id: string): Promise<Enrollment | undefined> {
    const [enrollment] = await db.select().from(enrollments).where(eq(enrollments.id, id));
    return enrollment || undefined;
  }

  async getEnrollmentsByStudent(studentId: string): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.studentId, studentId)).orderBy(desc(enrollments.enrolledAt));
  }

  async getEnrollmentsByCourse(courseId: string): Promise<Enrollment[]> {
    return await db.select().from(enrollments).where(eq(enrollments.courseId, courseId)).orderBy(desc(enrollments.enrolledAt));
  }

  async createEnrollment(enrollment: InsertEnrollment): Promise<Enrollment> {
    const [newEnrollment] = await db.insert(enrollments).values(enrollment).returning();
    
    // Update course enrollment count
    await db.update(courses)
      .set({ enrollmentCount: sql`${courses.enrollmentCount} + 1` })
      .where(eq(courses.id, enrollment.courseId));
    
    return newEnrollment;
  }

  async updateEnrollmentProgress(id: string, progress: number): Promise<Enrollment> {
    const updates: any = { progress };
    if (progress >= 100) {
      updates.isCompleted = true;
    }
    
    const [enrollment] = await db.update(enrollments).set(updates).where(eq(enrollments.id, id)).returning();
    return enrollment;
  }

  async getEnrollmentStats(): Promise<{ totalEnrollments: number; totalRevenue: number; commissionEarned: number }> {
    const [stats] = await db.select({
      totalEnrollments: count(),
      totalRevenue: sql<number>`COALESCE(SUM(${enrollments.amountPaid}), 0)`,
      commissionEarned: sql<number>`COALESCE(SUM(${enrollments.commissionAmount}), 0)`,
    }).from(enrollments);
    
    return {
      totalEnrollments: stats.totalEnrollments,
      totalRevenue: Number(stats.totalRevenue),
      commissionEarned: Number(stats.commissionEarned),
    };
  }

  // Workshops
  async getWorkshop(id: string): Promise<Workshop | undefined> {
    const [workshop] = await db.select().from(workshops).where(eq(workshops.id, id));
    return workshop || undefined;
  }

  async getWorkshops(filters?: { upcoming?: boolean; isApproved?: boolean }): Promise<Workshop[]> {
    const conditions = [];
    
    if (filters?.isApproved !== undefined) {
      conditions.push(eq(workshops.isApproved, filters.isApproved));
    }
    if (filters?.upcoming) {
      conditions.push(sql`${workshops.workshopDate} > NOW()`);
    }
    
    if (conditions.length > 0) {
      return await db.select().from(workshops).where(and(...conditions)).orderBy(asc(workshops.workshopDate));
    }
    
    return await db.select().from(workshops).orderBy(asc(workshops.workshopDate));
  }

  async createWorkshop(workshop: InsertWorkshop): Promise<Workshop> {
    const [newWorkshop] = await db.insert(workshops).values(workshop).returning();
    return newWorkshop;
  }

  async updateWorkshop(id: string, updates: Partial<InsertWorkshop>): Promise<Workshop> {
    const [workshop] = await db.update(workshops).set(updates).where(eq(workshops.id, id)).returning();
    return workshop;
  }

  async approveWorkshop(id: string): Promise<Workshop> {
    const [workshop] = await db.update(workshops).set({ isApproved: true }).where(eq(workshops.id, id)).returning();
    return workshop;
  }

  // Workshop Bookings
  async getWorkshopBooking(id: string): Promise<WorkshopBooking | undefined> {
    const [booking] = await db.select().from(workshopBookings).where(eq(workshopBookings.id, id));
    return booking || undefined;
  }

  async getWorkshopBookingsByParticipant(participantId: string): Promise<WorkshopBooking[]> {
    return await db.select().from(workshopBookings).where(eq(workshopBookings.participantId, participantId)).orderBy(desc(workshopBookings.bookedAt));
  }

  async getWorkshopBookingsByWorkshop(workshopId: string): Promise<WorkshopBooking[]> {
    return await db.select().from(workshopBookings).where(eq(workshopBookings.workshopId, workshopId)).orderBy(desc(workshopBookings.bookedAt));
  }

  async createWorkshopBooking(booking: InsertWorkshopBooking): Promise<WorkshopBooking> {
    const [newBooking] = await db.insert(workshopBookings).values(booking).returning();
    
    // Update workshop participant count
    await db.update(workshops)
      .set({ currentParticipants: sql`${workshops.currentParticipants} + 1` })
      .where(eq(workshops.id, booking.workshopId));
    
    return newBooking;
  }

  async getWorkshopStats(): Promise<{ totalBookings: number; totalRevenue: number; commissionEarned: number }> {
    const [stats] = await db.select({
      totalBookings: count(),
      totalRevenue: sql<number>`COALESCE(SUM(${workshopBookings.amountPaid}), 0)`,
      commissionEarned: sql<number>`COALESCE(SUM(${workshopBookings.commissionAmount}), 0)`,
    }).from(workshopBookings);
    
    return {
      totalBookings: stats.totalBookings,
      totalRevenue: Number(stats.totalRevenue),
      commissionEarned: Number(stats.commissionEarned),
    };
  }

  // Forum
  async getForumPost(id: string): Promise<ForumPost | undefined> {
    const [post] = await db.select().from(forumPosts).where(eq(forumPosts.id, id));
    return post || undefined;
  }

  async getForumPosts(category?: string): Promise<ForumPost[]> {
    if (category) {
      return await db.select().from(forumPosts).where(eq(forumPosts.category, category)).orderBy(desc(forumPosts.isSticky), desc(forumPosts.createdAt));
    }
    
    return await db.select().from(forumPosts).orderBy(desc(forumPosts.isSticky), desc(forumPosts.createdAt));
  }

  async createForumPost(post: InsertForumPost): Promise<ForumPost> {
    const [newPost] = await db.insert(forumPosts).values(post).returning();
    return newPost;
  }

  async getForumReplies(postId: string): Promise<ForumReply[]> {
    return await db.select().from(forumReplies).where(eq(forumReplies.postId, postId)).orderBy(asc(forumReplies.createdAt));
  }

  async createForumReply(reply: InsertForumReply): Promise<ForumReply> {
    const [newReply] = await db.insert(forumReplies).values(reply).returning();
    
    // Update post reply count
    await db.update(forumPosts)
      .set({ replyCount: sql`${forumPosts.replyCount} + 1` })
      .where(eq(forumPosts.id, reply.postId));
    
    return newReply;
  }

  // Challenges
  async getChallenge(id: string): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge || undefined;
  }

  async getActiveChallenges(): Promise<Challenge[]> {
    return await db.select().from(challenges)
      .where(and(eq(challenges.isActive, true), sql`${challenges.endDate} > NOW()`))
      .orderBy(desc(challenges.startDate));
  }

  async createChallenge(challenge: InsertChallenge): Promise<Challenge> {
    const [newChallenge] = await db.insert(challenges).values(challenge).returning();
    return newChallenge;
  }

  // Reviews
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async getReviewsForEntity(entityType: string, entityId: string): Promise<Review[]> {
    return await db.select().from(reviews)
      .where(and(eq(reviews.entityType, entityType), eq(reviews.entityId, entityId)))
      .orderBy(desc(reviews.createdAt));
  }

  // Analytics
  async getDashboardStats(): Promise<{
    activeUsers: number;
    totalCourses: number;
    totalOrders: number;
    totalRevenue: number;
    commissionEarned: number;
  }> {
    const [userStats] = await db.select({ count: count() }).from(users);
    const [courseStats] = await db.select({ count: count() }).from(courses).where(eq(courses.isApproved, true));
    const orderStats = await this.getOrderStats();
    const enrollmentStats = await this.getEnrollmentStats();
    const workshopStats = await this.getWorkshopStats();
    
    return {
      activeUsers: userStats.count,
      totalCourses: courseStats.count,
      totalOrders: orderStats.totalOrders,
      totalRevenue: orderStats.totalRevenue + enrollmentStats.totalRevenue + workshopStats.totalRevenue,
      commissionEarned: orderStats.commissionEarned + enrollmentStats.commissionEarned + workshopStats.commissionEarned,
    };
  }

  async getCommissionStats(): Promise<{
    totalCommissionEarned: number;
    courseCommissions: number;
    orderCommissions: number;
    workshopCommissions: number;
  }> {
    const orderStats = await this.getOrderStats();
    const enrollmentStats = await this.getEnrollmentStats();
    const workshopStats = await this.getWorkshopStats();
    
    return {
      totalCommissionEarned: orderStats.commissionEarned + enrollmentStats.commissionEarned + workshopStats.commissionEarned,
      courseCommissions: enrollmentStats.commissionEarned,
      orderCommissions: orderStats.commissionEarned,
      workshopCommissions: workshopStats.commissionEarned,
    };
  }
}

export const storage = new DatabaseStorage();
