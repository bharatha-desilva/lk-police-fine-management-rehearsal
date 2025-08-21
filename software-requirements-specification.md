# Software Requirements Specification
## Sri Lanka Police Fine Management System

**Document Version:** 1.0  
**Date:** December 2024  
**Prepared by:** Senior Systems Analyst  
**Approved by:** Project Manager  

---

## 1. Introduction

### 1.1 Purpose
This document provides a comprehensive specification for the Sri Lanka Police Fine Management System, a web-based platform designed to streamline traffic violation management, payment processing, and administrative oversight. The system serves three primary user groups: drivers, police officers, and administrators.

### 1.2 Scope
The system encompasses user authentication, driver fine management, police officer fine issuance, and administrative oversight capabilities. The scope includes web-based interfaces, mobile application support, payment processing integration, and government database connectivity.

### 1.3 Definitions, Acronyms, and Abbreviations
- **SRS**: Software Requirements Specification
- **MVP**: Minimum Viable Product
- **OAuth**: Open Authorization
- **API**: Application Programming Interface
- **GPS**: Global Positioning System
- **SMS**: Short Message Service
- **CRUD**: Create, Read, Update, Delete

### 1.4 References
- IEEE 830-1998: IEEE Recommended Practice for Software Requirements Specifications
- Next.js 14 Documentation
- Prisma ORM Documentation
- Stripe API Documentation
- Google Maps API Documentation

### 1.5 Overview
This document is organized into three main sections: Introduction, Overall Description, and Specific Requirements. The Specific Requirements section details functional and non-functional requirements, followed by an MVP Development Plan with iterative deliverables.

---

## 2. Overall Description

### 2.1 Product Perspective
The Sri Lanka Police Fine Management System is a standalone web application built on Next.js 14 with TypeScript, utilizing a modern tech stack including Prisma ORM, Neon PostgreSQL, and NextAuth.js for authentication. The system integrates with external services including Stripe for payments, Google Maps for location services, and government databases for validation.

### 2.2 Product Functions
- **User Authentication**: Multi-role authentication system with Google OAuth 2.0
- **Driver Portal**: Fine viewing, payment processing, and dispute management
- **Police Officer Portal**: Fine issuance, status monitoring, and field operations
- **Administrative Portal**: User management, system analytics, and configuration
- **Payment Processing**: Secure online payment integration via Stripe
- **Location Services**: Google Maps integration for violation location mapping

### 2.3 User Classes and Characteristics
- **Drivers**: Primary end-users who receive and pay fines
- **Police Officers**: Field personnel who issue fines and monitor enforcement
- **Administrators**: System managers who oversee operations and user management

### 2.4 Operating Environment
- **Runtime**: Node.js 22.18.0 (LTS)
- **Frontend**: Next.js 14 with App Router, TypeScript, Tailwind CSS
- **Backend**: Prisma ORM, Neon PostgreSQL
- **Authentication**: NextAuth.js with Google OAuth 2.0
- **Deployment**: Vercel with Edge Functions
- **Mobile**: Progressive Web App (PWA) capabilities

### 2.5 Design and Implementation Constraints
- Must comply with Sri Lankan government data protection regulations
- Integration with existing government databases required
- PCI DSS compliance for payment processing
- Mobile-responsive design mandatory
- Offline capability for police officer mobile app

### 2.6 Assumptions and Dependencies
- Government database APIs are available and accessible
- Stripe payment gateway integration is approved
- Google Maps API access is granted
- Users have access to internet connectivity
- Mobile devices support GPS functionality

---

## 3. Specific Requirements

### 3.1 Functional Requirements

#### 3.1.1 User Authentication System

**FR-1.1: Driver Registration**
- **Requirement**: The system shall allow drivers to register accounts using their license information
- **Input**: License number, full name, email address, phone number, password
- **Process**: Validate license against government database, send email verification
- **Output**: Account creation confirmation or validation error
- **Error Handling**: 
  - Invalid license number: Display "License number not found in government database"
  - Duplicate email: Display "Email address already registered"
  - Weak password: Display "Password must contain at least 8 characters, including uppercase, lowercase, number, and special character"
  - Network error: Display "Unable to verify license. Please try again later"

**FR-1.2: Police Officer Account Creation**
- **Requirement**: Administrators shall create police officer accounts with badge validation
- **Input**: Badge number, officer name, station assignment, contact information
- **Process**: Validate badge number, generate temporary password, send email
- **Output**: Account creation confirmation with temporary credentials
- **Error Handling**:
  - Invalid badge number: Display "Badge number not found in police database"
  - Duplicate badge: Display "Officer account already exists for this badge number"
  - Email failure: Log error and notify administrator

**FR-1.3: Multi-Factor Authentication**
- **Requirement**: All users shall authenticate using Google OAuth 2.0 with session management
- **Input**: Google account credentials
- **Process**: OAuth flow, role assignment, session creation
- **Output**: Authenticated session with role-based access
- **Error Handling**:
  - OAuth failure: Display "Authentication failed. Please try again"
  - Unauthorized domain: Display "Access denied. Please use authorized Google account"
  - Session timeout: Redirect to login with "Session expired" message

#### 3.1.2 Driver Portal Features

**FR-2.1: Fine Viewing and Management**
- **Requirement**: Drivers shall view all their traffic fines with status and details
- **Input**: Driver license number (from authenticated session)
- **Process**: Query database for fines, apply sorting and filtering
- **Output**: Paginated list of fines with status, amount, violation type, date, location
- **Error Handling**:
  - No fines found: Display "No traffic fines found for your license"
  - Database error: Display "Unable to load fines. Please refresh the page"
  - Network timeout: Display "Connection timeout. Please check your internet connection"

**FR-2.3: Fine Details with Location Mapping**
- **Requirement**: Drivers shall view fine details with interactive Google Maps location
- **Input**: Fine ID and location coordinates
- **Process**: Fetch fine details, render Google Maps with violation location
- **Output**: Fine details page with interactive map showing violation location
- **Error Handling**:
  - Invalid coordinates: Display "Location information unavailable"
  - Maps API error: Display "Map loading failed. Please try again later"
  - Fine not found: Display "Fine details not found"

#### 3.1.3 Police Officer Portal Features

**FR-3.1: Fine Creation and Issuance**
- **Requirement**: Police officers shall create and issue traffic violation fines
- **Input**: Violation type, driver license number, vehicle details, location, notes, photos
- **Process**: Validate driver information, calculate fine amount, create fine record
- **Output**: Fine creation confirmation with unique fine ID
- **Error Handling**:
  - Invalid license: Display "Driver license not found in database"
  - Location capture failure: Display "Unable to capture location. Please try again"
  - Photo upload failure: Display "Photo upload failed. Please retry"
  - Network offline: Store fine locally and sync when connection restored

**FR-3.2: Fine Management and Monitoring**
- **Requirement**: Police officers shall view and manage all fines they have issued
- **Input**: Officer ID (from authenticated session)
- **Process**: Query database for officer's fines, apply filters and sorting
- **Output**: Paginated list of issued fines with status and payment information
- **Error Handling**:
  - No fines found: Display "No fines issued yet"
  - Database error: Display "Unable to load fines. Please refresh"
  - Export failure: Display "Export failed. Please try again"

**FR-3.3: Fine Notes and Documentation**
- **Requirement**: Police officers shall add and edit notes on fines they issued
- **Input**: Fine ID, note content, timestamp
- **Process**: Validate officer permissions, store note with metadata
- **Output**: Note addition confirmation with timestamp
- **Error Handling**:
  - Unauthorized access: Display "You can only add notes to fines you issued"
  - Note too long: Display "Note exceeds maximum length of 1000 characters"
  - Edit time expired: Display "Notes can only be edited within 24 hours"

#### 3.1.4 Administrative Portal Features

**FR-4.1: User Management System**
- **Requirement**: Administrators shall manage all system users and assign roles
- **Input**: User search criteria, role assignments, bulk operations
- **Process**: Query users, apply role changes, generate audit logs
- **Output**: User management interface with search, filter, and bulk operation results
- **Error Handling**:
  - User not found: Display "User not found in system"
  - Role assignment failure: Display "Unable to assign role. Please try again"
  - Bulk operation failure: Display "Some operations failed. Please review and retry"

**FR-4.3: Traffic Violation Type Management**
- **Requirement**: Administrators shall manage traffic violation types and associated fines
- **Input**: Violation type details, fine amounts, categories, severity levels
- **Process**: CRUD operations on violation types, maintain change history
- **Output**: Violation type management interface with current configurations
- **Error Handling**:
  - Duplicate violation type: Display "Violation type already exists"
  - Invalid fine amount: Display "Fine amount must be greater than 0"
  - Active fines affected: Display "Warning: Changing this violation type may affect existing fines"

### 3.2 Non-Functional Requirements

#### 3.2.1 Performance Requirements
- **Response Time**: System shall respond to user requests within 3 seconds
- **Throughput**: System shall handle 1,000 concurrent users
- **Availability**: System shall maintain 99.5% uptime
- **Scalability**: System shall scale horizontally to support 10,000+ users

#### 3.2.2 Security Requirements
- **Authentication**: All user sessions shall use HTTPS with secure cookies
- **Authorization**: Role-based access control shall be enforced on all endpoints
- **Data Protection**: All sensitive data shall be encrypted at rest and in transit
- **Audit Logging**: All user actions shall be logged with timestamp and user identification
- **Payment Security**: PCI DSS compliance for all payment processing

#### 3.2.3 Usability Requirements
- **User Interface**: Interface shall be responsive and accessible on desktop and mobile devices
- **Navigation**: Users shall be able to complete tasks within 3 clicks
- **Error Messages**: Error messages shall be clear, actionable, and user-friendly
- **Loading States**: System shall display loading indicators for operations exceeding 1 second

#### 3.2.4 Reliability Requirements
- **Data Integrity**: System shall maintain data consistency across all operations
- **Backup**: Database shall be backed up daily with point-in-time recovery
- **Error Recovery**: System shall gracefully handle and recover from errors
- **Offline Capability**: Police officer mobile app shall function offline with data sync

#### 3.2.5 Compatibility Requirements
- **Browsers**: System shall support Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: System shall support iOS 14+ and Android 10+
- **Screen Sizes**: Interface shall be responsive from 320px to 1920px width
- **API Compatibility**: System shall maintain backward compatibility for API versions

---

## 4. MVP Development Plan

### Iteration 1: Foundation & Authentication (Weeks 1-2)

#### Functional Requirements
- FR-1.1: Driver Registration
- FR-1.2: Police Officer Account Creation  
- FR-1.3: Multi-Factor Authentication

#### Technical Implementation Notes
- Set up Next.js 14 project with TypeScript and Tailwind CSS
- Configure Prisma ORM with Neon PostgreSQL
- Implement NextAuth.js with Google OAuth 2.0
- Create user models and database schema
- Set up Vercel deployment pipeline

#### Deliverables
- User authentication system
- User registration forms
- Role-based access control
- Database schema and migrations
- Deployed foundation application

#### Acceptance Criteria
- Users can register with Google OAuth
- Administrators can create police officer accounts
- Role-based navigation works correctly
- Database stores user information securely
- Application deploys successfully on Vercel

### Iteration 2: Driver Portal Core (Weeks 3-4)

#### Functional Requirements
- FR-2.1: Fine Viewing and Management

#### Technical Implementation Notes
- Create driver dashboard with shadcn/ui components
- Implement fine listing with React Query
- Add search and filtering capabilities
- Create responsive pagination
- Set up Cloudinary for image handling

#### Deliverables
- Driver dashboard interface
- Fine listing and search functionality
- Responsive design implementation
- Image upload and storage system

#### Acceptance Criteria
- Drivers can view all their fines
- Search and filter functions work correctly
- Interface is responsive on all devices
- Images upload and display properly

### Iteration 3: Police Officer Portal (Weeks 5-6)

#### Functional Requirements
- FR-3.1: Fine Creation and Issuance
- FR-3.2: Fine Management and Monitoring
- FR-3.3: Fine Notes and Documentation

#### Technical Implementation Notes
- Create police officer dashboard
- Implement fine creation form with validation
- Add GPS location capture functionality
- Create fine management interface
- Implement notes system with rich text editing

#### Deliverables
- Police officer dashboard
- Fine creation and management system
- Location capture functionality
- Notes and documentation system

#### Acceptance Criteria
- Officers can create fines with all required fields
- GPS location capture works accurately
- Fine management interface displays all issued fines
- Notes system allows adding and editing documentation

### Iteration 4: Administrative Features (Weeks 7-8)

#### Functional Requirements
- FR-4.1: User Management System
- FR-4.3: Traffic Violation Type Management

#### Technical Implementation Notes
- Create administrative dashboard
- Implement user management CRUD operations
- Create violation type management system
- Add bulk operations and export functionality
- Implement audit logging system

#### Deliverables
- Administrative dashboard
- User management interface
- Violation type management system
- Audit logging and reporting

#### Acceptance Criteria
- Administrators can manage all users
- Violation types can be created, edited, and deleted
- Bulk operations work correctly
- Audit logs capture all administrative actions

### Iteration 5: Enhanced Features (Weeks 9-10)

#### Functional Requirements
- FR-2.3: Fine Details with Location Mapping

#### Technical Implementation Notes
- Integrate Google Maps API
- Create fine details page with map visualization
- Implement location services
- Add street view functionality
- Optimize map performance

#### Deliverables
- Google Maps integration
- Fine details page with location mapping
- Interactive map functionality
- Performance optimizations

#### Acceptance Criteria
- Fine details display with interactive map
- Location coordinates show accurate violation location
- Map is responsive and performs well
- Street view functionality works correctly

---

## 5. Technical Architecture

### 5.1 Technology Stack Details

#### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe JavaScript development
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: High-quality React components
- **Lucide Icons**: Beautiful and consistent iconography
- **React Query**: Server state management
- **React Hook Form**: Form handling and validation
- **Zod**: Schema validation

#### Backend & Database
- **Prisma ORM**: Type-safe database client
- **Neon PostgreSQL**: Serverless PostgreSQL database
- **NextAuth.js**: Authentication framework
- **Google OAuth 2.0**: Authentication provider

#### External Services
- **Stripe SDK**: Payment processing
- **Cloudinary SDK**: Image and file management
- **SendGrid**: Email delivery service
- **Google Maps API**: Location services

#### Development Tools
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Prisma Studio**: Database management
- **Postman/Hoppscotch**: API testing

#### Deployment & Infrastructure
- **Vercel**: Hosting and deployment platform
- **Vercel Edge Functions**: Serverless functions
- **Vercel Analytics**: Performance monitoring
- **GitHub CI/CD**: Continuous integration and deployment

### 5.2 Database Schema Overview

```sql
-- Users table for all user types
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role ENUM('DRIVER', 'OFFICER', 'ADMIN') NOT NULL,
  license_number VARCHAR(50),
  badge_number VARCHAR(50),
  station VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Traffic violation types
CREATE TABLE violation_types (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  fine_amount DECIMAL(10,2) NOT NULL,
  category VARCHAR(100),
  severity_level ENUM('LOW', 'MEDIUM', 'HIGH') NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Fines table
CREATE TABLE fines (
  id UUID PRIMARY KEY,
  driver_id UUID REFERENCES users(id),
  officer_id UUID REFERENCES users(id),
  violation_type_id UUID REFERENCES violation_types(id),
  amount DECIMAL(10,2) NOT NULL,
  location_lat DECIMAL(10,8),
  location_lng DECIMAL(11,8),
  location_address TEXT,
  status ENUM('PENDING', 'PAID', 'DISPUTED', 'CANCELLED') DEFAULT 'PENDING',
  notes TEXT,
  evidence_photos TEXT[],
  issued_at TIMESTAMP DEFAULT NOW(),
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Fine notes for additional documentation
CREATE TABLE fine_notes (
  id UUID PRIMARY KEY,
  fine_id UUID REFERENCES fines(id),
  officer_id UUID REFERENCES users(id),
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### 5.3 API Endpoints Overview

#### Authentication Endpoints
- `POST /api/auth/signin` - User sign in
- `POST /api/auth/signout` - User sign out
- `GET /api/auth/session` - Get current session

#### Driver Endpoints
- `GET /api/driver/fines` - Get driver's fines
- `GET /api/driver/fines/[id]` - Get specific fine details
- `POST /api/driver/fines/[id]/dispute` - Dispute a fine

#### Police Officer Endpoints
- `POST /api/officer/fines` - Create new fine
- `GET /api/officer/fines` - Get officer's issued fines
- `PUT /api/officer/fines/[id]/notes` - Add/update fine notes

#### Administrative Endpoints
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/[id]/role` - Update user role
- `GET /api/admin/violation-types` - Get violation types
- `POST /api/admin/violation-types` - Create violation type
- `PUT /api/admin/violation-types/[id]` - Update violation type

---

## 6. Testing Strategy

### 6.1 Unit Testing
- Component testing with Jest and React Testing Library
- API endpoint testing with Supertest
- Database operation testing with Prisma test client

### 6.2 Integration Testing
- End-to-end testing with Playwright
- API integration testing
- Database integration testing

### 6.3 User Acceptance Testing
- Role-based user scenarios
- Payment flow testing
- Mobile responsiveness testing
- Cross-browser compatibility testing

---

## 7. Deployment and DevOps

### 7.1 CI/CD Pipeline
- GitHub Actions for automated testing
- Vercel automatic deployment on main branch
- Environment-specific deployments (staging, production)

### 7.2 Monitoring and Analytics
- Vercel Analytics for performance monitoring
- Error tracking with Sentry
- Database performance monitoring
- User behavior analytics

### 7.3 Security Measures
- Environment variable management
- API key rotation
- Regular security audits
- Automated vulnerability scanning

---

## 8. Maintenance and Support

### 8.1 Regular Maintenance
- Database backups and optimization
- Security updates and patches
- Performance monitoring and optimization
- User feedback collection and analysis

### 8.2 Support Procedures
- Bug reporting and tracking system
- User support documentation
- Training materials for administrators
- Emergency response procedures

---

**Document End**
