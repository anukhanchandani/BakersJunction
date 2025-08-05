import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  phone: text("phone"),
  location: text("location"),
  role: text("role").notNull().default("user"), // user, baker, instructor, admin
  avatar: text("avatar"),
  bio: text("bio"),
  isVerified: boolean("is_verified").default(false),
  businessName: text("business_name"),
  businessAddress: text("business_address"),
  stripeCustomerId: text("stripe_customer_id"),
  registrationPaid: boolean("registration_paid").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bakerId: varchar("baker_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(), // cake, dessert, bread, custom, etc.
  tags: text("tags").array().default([]), // eggless, vegan, gluten-free, etc.
  images: text("images").array().default([]),
  isAvailable: boolean("is_available").default(true),
  deliveryOptions: text("delivery_options").array().default([]), // pickup, delivery
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  
  // Availability settings
  availabilityType: text("availability_type").notNull().default("always"), // "always", "date_range", "specific_date", "weekdays", "weekends"
  availableFromDate: date("available_from_date"), // For date_range and specific_date
  availableToDate: date("available_to_date"), // For date_range only
  availableWeekdays: text("available_weekdays").array(), // ["monday", "tuesday", etc.] for weekdays option
  availabilityNotes: text("availability_notes"), // Additional notes about availability
  
  createdAt: timestamp("created_at").defaultNow(),
});

export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  instructorId: varchar("instructor_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  duration: text("duration").notNull(), // "8 hours", "2 weeks", etc.
  level: text("level").notNull(), // beginner, intermediate, advanced
  category: text("category").notNull(),
  tags: text("tags").array().default([]),
  thumbnail: text("thumbnail"),
  videos: jsonb("videos").default([]), // array of video objects
  materials: jsonb("materials").default([]), // downloadable materials
  isApproved: boolean("is_approved").default(false),
  isPublished: boolean("is_published").default(false),
  enrollmentCount: integer("enrollment_count").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const recipes = pgTable("recipes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  ingredients: jsonb("ingredients").notNull(), // array of ingredient objects
  instructions: jsonb("instructions").notNull(), // array of step objects
  prepTime: integer("prep_time"), // minutes
  cookTime: integer("cook_time"), // minutes
  servings: integer("servings"),
  difficulty: text("difficulty").notNull(),
  category: text("category").notNull(),
  tags: text("tags").array().default([]),
  images: text("images").array().default([]),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: integer("review_count").default(0),
  isApproved: boolean("is_approved").default(false),
  isFeatured: boolean("is_featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => users.id),
  bakerId: varchar("baker_id").notNull().references(() => users.id),
  productId: varchar("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull().default(1),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }).notNull(),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).notNull(), // 0.0800 for 8%
  status: text("status").notNull().default("pending"), // pending, confirmed, completed, cancelled
  customerNotes: text("customer_notes"),
  deliveryAddress: text("delivery_address"),
  deliveryDate: timestamp("delivery_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const enrollments = pgTable("enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull().references(() => users.id),
  courseId: varchar("course_id").notNull().references(() => courses.id),
  instructorId: varchar("instructor_id").notNull().references(() => users.id),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).notNull(),
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }).notNull(),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).notNull(), // 0.1200 for 12%
  progress: integer("progress").default(0), // percentage completed
  isCompleted: boolean("is_completed").default(false),
  certificateIssued: boolean("certificate_issued").default(false),
  enrolledAt: timestamp("enrolled_at").defaultNow(),
});

export const workshops = pgTable("workshops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizerId: varchar("organizer_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  maxParticipants: integer("max_participants").notNull(),
  currentParticipants: integer("current_participants").default(0),
  location: text("location").notNull(),
  workshopDate: timestamp("workshop_date").notNull(),
  duration: text("duration").notNull(),
  materials: jsonb("materials").default([]),
  images: text("images").array().default([]),
  isApproved: boolean("is_approved").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const workshopBookings = pgTable("workshop_bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  participantId: varchar("participant_id").notNull().references(() => users.id),
  workshopId: varchar("workshop_id").notNull().references(() => workshops.id),
  organizerId: varchar("organizer_id").notNull().references(() => users.id),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }).notNull(),
  commissionAmount: decimal("commission_amount", { precision: 10, scale: 2 }).notNull(),
  commissionRate: decimal("commission_rate", { precision: 5, scale: 4 }).notNull(), // 0.1800 for 18%
  status: text("status").notNull().default("confirmed"),
  bookedAt: timestamp("booked_at").defaultNow(),
});

export const forumPosts = pgTable("forum_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  authorId: varchar("author_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(), // qa, success-story, general
  tags: text("tags").array().default([]),
  replyCount: integer("reply_count").default(0),
  isSticky: boolean("is_sticky").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const forumReplies = pgTable("forum_replies", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").notNull().references(() => forumPosts.id),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const challenges = pgTable("challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  participantCount: integer("participant_count").default(0),
  isActive: boolean("is_active").default(true),
  prize: text("prize"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  reviewerId: varchar("reviewer_id").notNull().references(() => users.id),
  entityType: text("entity_type").notNull(), // product, course, recipe
  entityId: varchar("entity_id").notNull(),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  products: many(products),
  courses: many(courses),
  recipes: many(recipes),
  orders: many(orders),
  enrollments: many(enrollments),
  workshops: many(workshops),
  forumPosts: many(forumPosts),
  reviews: many(reviews),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  baker: one(users, {
    fields: [products.bakerId],
    references: [users.id],
  }),
  orders: many(orders),
  reviews: many(reviews),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  instructor: one(users, {
    fields: [courses.instructorId],
    references: [users.id],
  }),
  enrollments: many(enrollments),
  reviews: many(reviews),
}));

export const recipesRelations = relations(recipes, ({ one, many }) => ({
  author: one(users, {
    fields: [recipes.authorId],
    references: [users.id],
  }),
  reviews: many(reviews),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  customer: one(users, {
    fields: [orders.customerId],
    references: [users.id],
  }),
  baker: one(users, {
    fields: [orders.bakerId],
    references: [users.id],
  }),
  product: one(products, {
    fields: [orders.productId],
    references: [products.id],
  }),
}));

export const enrollmentsRelations = relations(enrollments, ({ one }) => ({
  student: one(users, {
    fields: [enrollments.studentId],
    references: [users.id],
  }),
  course: one(courses, {
    fields: [enrollments.courseId],
    references: [courses.id],
  }),
  instructor: one(users, {
    fields: [enrollments.instructorId],
    references: [users.id],
  }),
}));

export const workshopsRelations = relations(workshops, ({ one, many }) => ({
  organizer: one(users, {
    fields: [workshops.organizerId],
    references: [users.id],
  }),
  bookings: many(workshopBookings),
}));

export const workshopBookingsRelations = relations(workshopBookings, ({ one }) => ({
  participant: one(users, {
    fields: [workshopBookings.participantId],
    references: [users.id],
  }),
  workshop: one(workshops, {
    fields: [workshopBookings.workshopId],
    references: [workshops.id],
  }),
  organizer: one(users, {
    fields: [workshopBookings.organizerId],
    references: [users.id],
  }),
}));

export const forumPostsRelations = relations(forumPosts, ({ one, many }) => ({
  author: one(users, {
    fields: [forumPosts.authorId],
    references: [users.id],
  }),
  replies: many(forumReplies),
}));

export const forumRepliesRelations = relations(forumReplies, ({ one }) => ({
  post: one(forumPosts, {
    fields: [forumReplies.postId],
    references: [forumPosts.id],
  }),
  author: one(users, {
    fields: [forumReplies.authorId],
    references: [users.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  reviewer: one(users, {
    fields: [reviews.reviewerId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  rating: true,
  reviewCount: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
  enrollmentCount: true,
  rating: true,
  reviewCount: true,
  isApproved: true,
});

export const insertRecipeSchema = createInsertSchema(recipes).omit({
  id: true,
  createdAt: true,
  rating: true,
  reviewCount: true,
  isApproved: true,
  isFeatured: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

export const insertEnrollmentSchema = createInsertSchema(enrollments).omit({
  id: true,
  enrolledAt: true,
  progress: true,
  isCompleted: true,
  certificateIssued: true,
});

export const insertWorkshopSchema = createInsertSchema(workshops).omit({
  id: true,
  createdAt: true,
  currentParticipants: true,
  isApproved: true,
});

export const insertWorkshopBookingSchema = createInsertSchema(workshopBookings).omit({
  id: true,
  bookedAt: true,
});

export const insertForumPostSchema = createInsertSchema(forumPosts).omit({
  id: true,
  createdAt: true,
  replyCount: true,
  isSticky: true,
});

export const insertForumReplySchema = createInsertSchema(forumReplies).omit({
  id: true,
  createdAt: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  createdAt: true,
  participantCount: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

// Availability types for better type safety
export const availabilityTypes = ['always', 'date_range', 'specific_date', 'weekdays', 'weekends'] as const;
export type AvailabilityType = typeof availabilityTypes[number];

export const weekdays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
export type Weekday = typeof weekdays[number];

export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;

export type InsertRecipe = z.infer<typeof insertRecipeSchema>;
export type Recipe = typeof recipes.$inferSelect;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type Enrollment = typeof enrollments.$inferSelect;

export type InsertWorkshop = z.infer<typeof insertWorkshopSchema>;
export type Workshop = typeof workshops.$inferSelect;

export type InsertWorkshopBooking = z.infer<typeof insertWorkshopBookingSchema>;
export type WorkshopBooking = typeof workshopBookings.$inferSelect;

export type InsertForumPost = z.infer<typeof insertForumPostSchema>;
export type ForumPost = typeof forumPosts.$inferSelect;

export type InsertForumReply = z.infer<typeof insertForumReplySchema>;
export type ForumReply = typeof forumReplies.$inferSelect;

export type InsertChallenge = z.infer<typeof insertChallengeSchema>;
export type Challenge = typeof challenges.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;
