# Overview

The Bakers Junction (TBJ) is a comprehensive web platform that empowers India's baking ecosystem by connecting home bakers, customers, instructors, learners, and suppliers in one integrated marketplace. The platform serves as a hub where users can discover and purchase baked goods, enroll in courses, share recipes, build baking businesses, and participate in community activities. Built as a full-stack web application, it combines a modern React frontend with an Express.js backend, focusing on supporting the journey from learning to bake to running a successful home bakery business.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter library for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Radix UI primitives with shadcn/ui component system for consistent, accessible design
- **Styling**: Tailwind CSS with custom theming for rapid development and consistent design language
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for API development
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database ORM**: Drizzle ORM for type-safe database operations and migrations
- **API Design**: RESTful endpoints with structured error handling and logging middleware
- **Session Management**: Express sessions with PostgreSQL session store for user authentication

## Database Design
- **Primary Database**: PostgreSQL with connection pooling via Neon serverless
- **Schema Management**: Drizzle migrations with centralized schema definitions
- **Data Models**: Comprehensive entities including users, products, courses, recipes, orders, reviews, and community features
- **Relationships**: Proper foreign key relationships between bakers, products, courses, and user interactions

## Authentication & Authorization
- **Session-based Authentication**: Express sessions with secure cookie management
- **Role-based Access Control**: Multiple user roles (user, baker, instructor, admin) with different permissions
- **User Verification**: Account verification system for business credibility

## External Services Integration
- **Payment Processing**: Stripe integration for course enrollments and product purchases
- **Communication**: WhatsApp integration for baker-customer communication and platform support
- **File Storage**: Image upload and management for products, courses, and user profiles
- **Development Tools**: Replit-specific integrations for development environment

## Development & Deployment
- **Package Management**: npm with lockfile for consistent dependencies
- **Development Server**: Vite dev server with Express API proxy
- **Production Build**: Optimized client build with server bundling via esbuild
- **Environment Configuration**: Environment-based settings for development and production
- **Code Quality**: TypeScript strict mode with path aliases for clean imports