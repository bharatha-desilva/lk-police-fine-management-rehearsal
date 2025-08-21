# Sri Lanka Police Fine Management System

A comprehensive web-based platform for managing traffic violations, fines, and administrative oversight in Sri Lanka. Built with Next.js 14, TypeScript, and modern web technologies.

## 🚀 Features

### Phase 0 Iteration 1 (Current)
- ✅ **Authentication System**: Google OAuth 2.0 integration with NextAuth.js
- ✅ **Role-Based Access Control**: Driver, Police Officer, and Administrator roles
- ✅ **Database Schema**: Complete Prisma schema with PostgreSQL
- ✅ **API Endpoints**: Core REST APIs for users and violation types
- ✅ **Responsive UI**: Modern interface with Tailwind CSS and shadcn/ui
- ✅ **Type Safety**: Full TypeScript implementation
- ✅ **Production Ready**: Vercel deployment configuration

### Upcoming Features
- 🔄 **Driver Portal**: View and manage personal fines
- 🔄 **Police Officer Portal**: Issue and track fines
- 🔄 **Admin Portal**: User and system management
- 🔄 **Payment Integration**: Stripe payment processing
- 🔄 **Location Services**: Google Maps integration
- 🔄 **Mobile Support**: Progressive Web App (PWA)

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Prisma ORM, Neon PostgreSQL, NextAuth.js
- **Authentication**: Google OAuth 2.0
- **Styling**: Tailwind CSS, shadcn/ui components, Lucide Icons
- **Forms**: React Hook Form, Zod validation
- **State Management**: React Query (TanStack Query)
- **Deployment**: Vercel
- **Testing**: Jest, React Testing Library, Playwright

## 📋 Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- npm or yarn package manager
- PostgreSQL database (Neon recommended for production)
- Google OAuth 2.0 credentials

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd police-fine-system
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Copy the environment variables template:

```bash
cp env.example .env.local
```

Fill in your environment variables:

```env
# Database
DATABASE_URL="postgresql://username:password@host:port/database"

# NextAuth.js
NEXTAUTH_SECRET="your-nextauth-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth 2.0
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Admin Configuration
ADMIN_EMAILS="admin@yourdomain.com,superadmin@yourdomain.com"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Important:** 
- Replace `admin@yourdomain.com` with your actual admin email(s)
- Multiple admin emails can be separated by commas
- Users with these emails will automatically get ADMIN role when they sign in

### 4. Database Setup

**Option 1: Quick Setup (Recommended)**
```bash
# Run the automated setup script
npm run db:setup
```

**Option 2: Manual Setup**
```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed the database with sample data
npm run db:seed
```

**Important Notes:**
- Make sure your `DATABASE_URL` is correctly set in `.env.local`
- The database will be automatically created if it doesn't exist
- Sample data includes violation types and test users
- Real users will be created automatically when they sign in with Google OAuth

### 5. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔧 Development

### Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema changes to database
npm run db:migrate      # Run database migrations
npm run db:studio       # Open Prisma Studio
npm run db:seed         # Seed database with sample data

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run type-check      # Run TypeScript type checking

# Testing
npm test                # Run tests
npm run test:watch      # Run tests in watch mode
npm run test:e2e        # Run end-to-end tests
```

### Project Structure

```
police-fine-system/
├── .github/workflows/     # CI/CD pipelines
├── prisma/               # Database schema and migrations
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── (auth)/       # Authentication pages
│   │   ├── api/          # API routes
│   │   └── dashboard/    # Dashboard pages
│   ├── components/       # React components
│   │   ├── ui/           # Reusable UI components
│   │   ├── auth/         # Authentication components
│   │   └── layout/       # Layout components
│   ├── lib/              # Utility libraries
│   ├── types/            # TypeScript type definitions
│   └── hooks/            # Custom React hooks
├── .env.example          # Environment variables template
├── package.json          # Dependencies and scripts
└── README.md            # Project documentation
```

### Database Schema

The application uses the following main entities:

- **Users**: Drivers, Police Officers, and Administrators
- **ViolationTypes**: Different types of traffic violations
- **Fines**: Individual fine records
- **FineNotes**: Additional documentation for fines

### API Endpoints

#### Authentication
- `POST /api/auth/signin` - User sign in
- `POST /api/auth/signout` - User sign out
- `GET /api/auth/session` - Get current session

#### Users
- `GET /api/users` - Get all users (Admin only)
- `POST /api/users` - Create new user (Admin only)

#### Violation Types
- `GET /api/violation-types` - Get all violation types
- `POST /api/violation-types` - Create new violation type (Admin only)

## 🧪 Testing

### Running Tests

```bash
# Unit tests
npm test

# Tests in watch mode
npm run test:watch

# End-to-end tests
npm run test:e2e
```

### Test Coverage

The project includes:
- Unit tests for components and utilities
- Integration tests for API endpoints
- End-to-end tests for user workflows

## 🚀 Deployment

### Vercel Deployment

1. **Connect Repository**: Link your GitHub repository to Vercel
2. **Environment Variables**: Set up environment variables in Vercel dashboard
3. **Database**: Use Neon PostgreSQL for production
4. **Deploy**: Automatic deployment on push to main branch

### Environment Variables for Production

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth.js
NEXTAUTH_SECRET="your-production-secret"
NEXTAUTH_URL="https://your-app.vercel.app"

# Google OAuth 2.0
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Application
NEXT_PUBLIC_APP_URL="https://your-app.vercel.app"
```

### Manual Deployment

```bash
# Build the application
npm run build

# Deploy to Vercel
vercel --prod
```

## 🔐 Security

### Authentication
- Google OAuth 2.0 for secure authentication
- JWT tokens for session management
- Role-based access control

### Data Protection
- Environment variables for sensitive data
- HTTPS enforcement in production
- Input validation with Zod schemas

### Database Security
- Prepared statements via Prisma ORM
- Connection pooling
- Regular backups (recommended)

## 🤝 Contributing

### Development Workflow

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Code Standards

- Follow TypeScript best practices
- Use ESLint and Prettier for code formatting
- Write meaningful commit messages
- Include tests for new features
- Update documentation as needed

### Branching Strategy

- `main`: Production-ready code
- `develop`: Development branch
- `feature/*`: New features
- `bugfix/*`: Bug fixes
- `hotfix/*`: Critical production fixes

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Common Issues

#### Database Connection
```bash
# Check database connection
npx prisma db pull

# Reset database (development only)
npx prisma migrate reset
```

#### Authentication Issues
- Verify Google OAuth credentials
- Check environment variables
- Ensure callback URLs are correct

#### Build Errors
```bash
# Clear Next.js cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install
```

### Getting Help

- 📖 [Documentation](docs/)
- 🐛 [Issue Tracker](issues)
- 💬 [Discussions](discussions)

## 🗺 Roadmap

### Phase 1: Core Features
- [ ] Driver fine viewing and management
- [ ] Police officer fine issuance
- [ ] Payment processing integration
- [ ] Location services

### Phase 2: Advanced Features
- [ ] Mobile application
- [ ] Offline capabilities
- [ ] Advanced reporting
- [ ] Integration with government systems

### Phase 3: Enterprise Features
- [ ] Multi-tenant support
- [ ] Advanced analytics
- [ ] API for third-party integrations
- [ ] Compliance and audit features

---

**Built with ❤️ for the Sri Lanka Police Department**
