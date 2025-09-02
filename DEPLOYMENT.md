# University Application Tracker - Deployment Guide

## Prerequisites

1. **Supabase Account**: Create a free account at [supabase.com](https://supabase.com)
2. **Vercel Account**: Create a free account at [vercel.com](https://vercel.com)
3. **GitHub Repository**: Push your code to GitHub

## Setup Instructions

### 1. Supabase Setup

1. Create a new Supabase project
2. In the SQL Editor, run the migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_universities.sql`
3. Go to Settings > API to get your:
   - Project URL
   - Anon public key  
   - Service role key
4. Go to Settings > Database to get your database connection string

### 2. Vercel Deployment

1. Import your GitHub repository to Vercel
2. In Vercel project settings, add these environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key  
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   DATABASE_URL=your_supabase_database_url
   NEXTAUTH_SECRET=your_random_secret_string
   ```
3. Deploy the project

### 3. Local Development

1. Copy `.env.example` to `.env.local`
2. Fill in your Supabase credentials
3. Run `npm install`
4. Run `npm run dev`

### 4. Testing

Run tests with:
```bash
npm test
npm run test:coverage
```

### 5. Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User profiles and roles
- `universities` - University information
- `applications` - Student applications
- `application_requirements` - Checklists and requirements
- `deadlines` - Important dates and reminders
- `notifications` - System notifications
- `parent_notes` - Parent notes and observations

### 6. Features

- **Student Dashboard**: Track applications, deadlines, and progress
- **Parent Dashboard**: Monitor student progress and add notes
- **University Search**: Browse and filter universities
- **Requirements Tracking**: Detailed checklists for each application
- **Notifications**: Automated deadline reminders
- **Role-based Access**: Secure access control for students and parents

### 7. Cron Jobs

The application includes automated deadline notifications that run daily at 9 AM via Vercel Cron Jobs.

### 8. Security

- Row Level Security (RLS) policies protect all data
- JWT-based authentication via Supabase Auth
- Role-based access control
- Secure API routes with user verification