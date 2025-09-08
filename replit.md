# Overview

CloudCompliance is a cloud compliance evidence tracking system designed to help organizations manage and monitor their compliance with cloud security controls. The application provides a comprehensive dashboard for tracking control statuses, uploading evidence files, and maintaining audit trails. It follows a modern full-stack architecture with a React frontend and Express.js backend, utilizing PostgreSQL for data persistence and Drizzle ORM for database operations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Framework**: Radix UI components with shadcn/ui for consistent, accessible design system
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Framework**: Express.js with TypeScript for RESTful API development
- **Database ORM**: Drizzle ORM for type-safe database operations and schema management
- **File Handling**: Multer for multipart file uploads with configurable storage and validation
- **Development Integration**: Custom Vite middleware for seamless full-stack development experience

## Data Storage Solutions
- **Primary Database**: PostgreSQL configured through Neon Database serverless connection
- **Schema Management**: Drizzle Kit for migrations and schema versioning
- **File Storage**: Local filesystem storage for evidence files with organized directory structure
- **Session Management**: Connect-pg-simple for PostgreSQL-backed session storage

## Core Data Models
- **Controls**: Compliance controls with categories, statuses, and descriptions
- **Evidence Files**: File attachments linked to controls with metadata and type classification
- **Audit Trail**: Activity logging for control status changes and evidence uploads
- **Enums**: PostgreSQL enums for compliance status and evidence types ensuring data consistency

## API Design Patterns
- **RESTful Endpoints**: Standard HTTP methods for CRUD operations on controls and evidence
- **Error Handling**: Centralized error middleware with consistent response formatting
- **Request Logging**: Custom middleware for API request tracking and performance monitoring
- **File Upload Pipeline**: Dedicated endpoints for evidence file upload with type validation

## Authentication & Authorization
- **Session-based**: Express sessions with PostgreSQL storage for user state management
- **File Access Control**: Server-side file serving with access validation
- **CORS Configuration**: Properly configured for development and production environments

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Modern TypeScript ORM for schema definition and query building

## UI Component Libraries
- **Radix UI**: Headless component primitives for accessibility and customization
- **shadcn/ui**: Pre-built component library built on Radix UI and Tailwind CSS
- **Lucide React**: Icon library for consistent iconography

## File Management
- **Multer**: Express middleware for handling multipart/form-data file uploads
- **File Type Validation**: Built-in MIME type checking for security and compatibility

## Development Tools
- **Replit Integration**: Custom plugins for Replit development environment
- **TypeScript**: End-to-end type safety across frontend and backend
- **ESBuild**: Fast bundling for production server builds

## Form Handling
- **React Hook Form**: Performant form library with validation support
- **Zod**: Schema validation library integrated with Drizzle for type safety
- **React Dropzone**: Drag-and-drop file upload interface

## Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx & tailwind-merge**: Conditional class name utilities
- **class-variance-authority**: Component variant management for design systems