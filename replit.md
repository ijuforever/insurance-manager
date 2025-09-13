# Overview

This is a full-stack insurance policy management system built for managing insurance policies, beneficiaries, and coverage details. The system provides a comprehensive dashboard for tracking insurance policies, managing beneficiary information, and analyzing coverage statistics. It's designed as a bilingual application with primary support for Traditional Chinese and includes features for policy management, beneficiary tracking, coverage analysis, document management, and data export capabilities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state management and data fetching
- **UI Components**: Radix UI components with shadcn/ui design system for consistent, accessible interfaces
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript with ESM modules for modern JavaScript features
- **API Design**: RESTful architecture with consistent error handling and request/response patterns
- **Development Setup**: Hot module replacement and development middleware integration

## Data Storage Solutions
- **Database**: PostgreSQL as the primary relational database
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema Design**: Normalized relational structure with separate tables for insured persons, policies, beneficiaries, and coverage items
- **Database Provider**: Neon serverless PostgreSQL for cloud deployment
- **Migrations**: Drizzle Kit for database schema versioning and migrations

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple
- **Security**: CORS configuration and secure session handling (authentication system appears to be planned but not yet implemented)

## External Dependencies
- **Database**: Neon PostgreSQL serverless database (@neondatabase/serverless)
- **Session Store**: connect-pg-simple for PostgreSQL-based session persistence
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Date Processing**: date-fns for date manipulation and formatting
- **File Processing**: Planned CSV export functionality for data export features
- **Development Tools**: Replit-specific plugins for development environment integration