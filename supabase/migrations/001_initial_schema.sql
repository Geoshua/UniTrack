-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create user_roles enum
CREATE TYPE user_role AS ENUM ('student', 'parent', 'teacher', 'admin');

-- Create application_status enum
CREATE TYPE application_status AS ENUM ('not_started', 'in_progress', 'submitted', 'accepted', 'rejected', 'waitlisted', 'deferred');

-- Create requirement_status enum
CREATE TYPE requirement_status AS ENUM ('not_started', 'in_progress', 'completed', 'submitted');

-- Create users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_relationships table (for parent-student connections)
CREATE TABLE user_relationships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relationship_type TEXT DEFAULT 'parent',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(parent_id, student_id)
);

-- Create universities table
CREATE TABLE universities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    location TEXT,
    country TEXT DEFAULT 'USA',
    website_url TEXT,
    acceptance_rate DECIMAL(5,2),
    tuition_in_state DECIMAL(10,2),
    tuition_out_state DECIMAL(10,2),
    ranking_national INTEGER,
    ranking_global INTEGER,
    description TEXT,
    logo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create programs table
CREATE TABLE programs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    degree_type TEXT NOT NULL, -- Bachelor's, Master's, PhD, etc.
    duration_years INTEGER,
    description TEXT,
    requirements TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create applications table
CREATE TABLE applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    university_id UUID NOT NULL REFERENCES universities(id) ON DELETE CASCADE,
    program_id UUID REFERENCES programs(id) ON DELETE SET NULL,
    status application_status NOT NULL DEFAULT 'not_started',
    application_deadline DATE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    decision_date DATE,
    notes TEXT,
    essay_prompts TEXT[],
    application_fee DECIMAL(10,2),
    priority_ranking INTEGER, -- 1-10, where 1 is highest priority
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(student_id, university_id)
);

-- Create application_requirements table
CREATE TABLE application_requirements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    requirement_name TEXT NOT NULL,
    requirement_type TEXT NOT NULL, -- essay, transcript, recommendation, test_score, etc.
    description TEXT,
    status requirement_status NOT NULL DEFAULT 'not_started',
    due_date DATE,
    submitted_at TIMESTAMP WITH TIME ZONE,
    document_url TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create test_scores table
CREATE TABLE test_scores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    test_type TEXT NOT NULL, -- SAT, ACT, TOEFL, GRE, etc.
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    test_date DATE,
    retake_planned BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create deadlines table
CREATE TABLE deadlines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    due_date DATE NOT NULL,
    reminder_date DATE,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create parent_notes table
CREATE TABLE parent_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
    note TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info', -- info, warning, deadline, success
    read BOOLEAN DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_applications_student_id ON applications(student_id);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_application_requirements_application_id ON application_requirements(application_id);
CREATE INDEX idx_application_requirements_status ON application_requirements(status);
CREATE INDEX idx_deadlines_student_id ON deadlines(student_id);
CREATE INDEX idx_deadlines_due_date ON deadlines(due_date);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(read);
CREATE INDEX idx_test_scores_student_id ON test_scores(student_id);
CREATE INDEX idx_parent_notes_student_id ON parent_notes(student_id);

-- Create Row Level Security (RLS) policies

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_relationships ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE deadlines ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Parents can view their students" ON users FOR SELECT USING (
    auth.uid() IN (
        SELECT parent_id FROM user_relationships WHERE student_id = users.id
    )
);

-- Applications table policies
CREATE POLICY "Students can manage own applications" ON applications FOR ALL USING (auth.uid() = student_id);
CREATE POLICY "Parents can view student applications" ON applications FOR SELECT USING (
    auth.uid() IN (
        SELECT parent_id FROM user_relationships WHERE student_id = applications.student_id
    )
);

-- Application requirements table policies
CREATE POLICY "Students can manage own requirements" ON application_requirements FOR ALL USING (
    auth.uid() IN (
        SELECT student_id FROM applications WHERE id = application_requirements.application_id
    )
);
CREATE POLICY "Parents can view student requirements" ON application_requirements FOR SELECT USING (
    auth.uid() IN (
        SELECT ur.parent_id FROM user_relationships ur
        JOIN applications a ON ur.student_id = a.student_id
        WHERE a.id = application_requirements.application_id
    )
);

-- Test scores table policies
CREATE POLICY "Students can manage own test scores" ON test_scores FOR ALL USING (auth.uid() = student_id);
CREATE POLICY "Parents can view student test scores" ON test_scores FOR SELECT USING (
    auth.uid() IN (
        SELECT parent_id FROM user_relationships WHERE student_id = test_scores.student_id
    )
);

-- Deadlines table policies
CREATE POLICY "Students can manage own deadlines" ON deadlines FOR ALL USING (auth.uid() = student_id);
CREATE POLICY "Parents can view student deadlines" ON deadlines FOR SELECT USING (
    auth.uid() IN (
        SELECT parent_id FROM user_relationships WHERE student_id = deadlines.student_id
    )
);

-- Parent notes table policies
CREATE POLICY "Parents can manage own notes" ON parent_notes FOR ALL USING (auth.uid() = parent_id);
CREATE POLICY "Students can view notes about them" ON parent_notes FOR SELECT USING (auth.uid() = student_id);

-- Notifications table policies
CREATE POLICY "Users can manage own notifications" ON notifications FOR ALL USING (auth.uid() = user_id);

-- User relationships policies
CREATE POLICY "Parents can view own relationships" ON user_relationships FOR SELECT USING (auth.uid() = parent_id);
CREATE POLICY "Students can view relationships about them" ON user_relationships FOR SELECT USING (auth.uid() = student_id);
CREATE POLICY "Parents can create relationships" ON user_relationships FOR INSERT WITH CHECK (auth.uid() = parent_id);

-- Universities and programs are public (read-only for all authenticated users)
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can view universities" ON universities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can view programs" ON programs FOR SELECT TO authenticated USING (true);

-- Create functions and triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_universities_updated_at BEFORE UPDATE ON universities FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_application_requirements_updated_at BEFORE UPDATE ON application_requirements FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_deadlines_updated_at BEFORE UPDATE ON deadlines FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();