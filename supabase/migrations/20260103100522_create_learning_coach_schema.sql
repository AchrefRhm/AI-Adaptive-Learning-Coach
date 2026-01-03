/*
  # AI Learning Coach Database Schema

  ## Overview
  Complete database schema for an adaptive learning platform with AI-powered features.

  ## New Tables
  
  ### 1. `user_profiles`
  Stores user information, goals, and skill levels
  - `id` (uuid, primary key) - Links to auth.users
  - `full_name` (text) - User's full name
  - `current_skill_level` (text) - beginner, intermediate, advanced, expert
  - `learning_goals` (text) - User's learning objectives
  - `preferred_learning_style` (text) - visual, auditory, reading, kinesthetic
  - `created_at` (timestamptz) - Profile creation date
  - `updated_at` (timestamptz) - Last update
  
  ### 2. `learning_paths`
  Personalized learning roadmaps generated for users
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `title` (text) - Path title
  - `description` (text) - Path description
  - `difficulty` (text) - Overall difficulty level
  - `estimated_duration` (text) - Estimated completion time
  - `is_active` (boolean) - Currently active path
  - `created_at` (timestamptz)
  
  ### 3. `topics`
  Individual learning topics within paths
  - `id` (uuid, primary key)
  - `learning_path_id` (uuid, foreign key) - References learning_paths
  - `title` (text) - Topic title
  - `description` (text) - Topic description
  - `content` (text) - Main learning content
  - `difficulty` (text) - Topic difficulty
  - `order_index` (integer) - Order in the path
  - `estimated_minutes` (integer) - Time to complete
  - `prerequisites` (text[]) - Required prior topics
  - `created_at` (timestamptz)
  
  ### 4. `concept_explanations`
  Multiple explanation styles for each topic
  - `id` (uuid, primary key)
  - `topic_id` (uuid, foreign key) - References topics
  - `explanation_style` (text) - simple, detailed, visual, example-based, analogy
  - `content` (text) - Explanation content
  - `created_at` (timestamptz)
  
  ### 5. `quizzes`
  Auto-generated quizzes for topics
  - `id` (uuid, primary key)
  - `topic_id` (uuid, foreign key) - References topics
  - `title` (text) - Quiz title
  - `difficulty` (text) - Quiz difficulty
  - `questions` (jsonb) - Array of question objects
  - `created_at` (timestamptz)
  
  ### 6. `quiz_attempts`
  Track user quiz attempts and scores
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `quiz_id` (uuid, foreign key) - References quizzes
  - `score` (integer) - Score achieved
  - `total_questions` (integer) - Total questions
  - `answers` (jsonb) - User's answers
  - `time_taken_seconds` (integer) - Time taken
  - `completed_at` (timestamptz)
  
  ### 7. `progress_tracking`
  Track user progress on topics
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `topic_id` (uuid, foreign key) - References topics
  - `status` (text) - not_started, in_progress, completed, mastered
  - `completion_percentage` (integer) - Progress percentage
  - `time_spent_minutes` (integer) - Time spent on topic
  - `last_accessed` (timestamptz) - Last access time
  - `started_at` (timestamptz) - When user started
  - `completed_at` (timestamptz) - When user completed
  
  ### 8. `knowledge_gaps`
  Detected knowledge gaps and weaknesses
  - `id` (uuid, primary key)
  - `user_id` (uuid, foreign key) - References user_profiles
  - `topic_id` (uuid, foreign key) - References topics
  - `gap_description` (text) - Description of the gap
  - `severity` (text) - low, medium, high
  - `detected_at` (timestamptz) - When gap was detected
  - `resolved` (boolean) - Whether gap is resolved
  - `resolved_at` (timestamptz) - When gap was resolved

  ## Security
  - Enable RLS on all tables
  - Users can only access their own data
  - Authenticated users required for all operations
*/

-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  current_skill_level text NOT NULL DEFAULT 'beginner',
  learning_goals text NOT NULL,
  preferred_learning_style text DEFAULT 'visual',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create learning_paths table
CREATE TABLE IF NOT EXISTS learning_paths (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  difficulty text NOT NULL DEFAULT 'beginner',
  estimated_duration text NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Create topics table
CREATE TABLE IF NOT EXISTS topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  learning_path_id uuid NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  content text NOT NULL,
  difficulty text NOT NULL DEFAULT 'beginner',
  order_index integer NOT NULL DEFAULT 0,
  estimated_minutes integer DEFAULT 30,
  prerequisites text[] DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Create concept_explanations table
CREATE TABLE IF NOT EXISTS concept_explanations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  explanation_style text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create quizzes table
CREATE TABLE IF NOT EXISTS quizzes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  title text NOT NULL,
  difficulty text NOT NULL DEFAULT 'beginner',
  questions jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create quiz_attempts table
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  quiz_id uuid NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  score integer NOT NULL,
  total_questions integer NOT NULL,
  answers jsonb NOT NULL,
  time_taken_seconds integer DEFAULT 0,
  completed_at timestamptz DEFAULT now()
);

-- Create progress_tracking table
CREATE TABLE IF NOT EXISTS progress_tracking (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'not_started',
  completion_percentage integer DEFAULT 0,
  time_spent_minutes integer DEFAULT 0,
  last_accessed timestamptz DEFAULT now(),
  started_at timestamptz,
  completed_at timestamptz,
  UNIQUE(user_id, topic_id)
);

-- Create knowledge_gaps table
CREATE TABLE IF NOT EXISTS knowledge_gaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  gap_description text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  detected_at timestamptz DEFAULT now(),
  resolved boolean DEFAULT false,
  resolved_at timestamptz
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_explanations ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE progress_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_gaps ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_profiles
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- RLS Policies for learning_paths
CREATE POLICY "Users can view own learning paths"
  ON learning_paths FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own learning paths"
  ON learning_paths FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own learning paths"
  ON learning_paths FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own learning paths"
  ON learning_paths FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- RLS Policies for topics
CREATE POLICY "Users can view topics in their learning paths"
  ON topics FOR SELECT
  TO authenticated
  USING (
    learning_path_id IN (
      SELECT id FROM learning_paths WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert topics in their learning paths"
  ON topics FOR INSERT
  TO authenticated
  WITH CHECK (
    learning_path_id IN (
      SELECT id FROM learning_paths WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update topics in their learning paths"
  ON topics FOR UPDATE
  TO authenticated
  USING (
    learning_path_id IN (
      SELECT id FROM learning_paths WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    learning_path_id IN (
      SELECT id FROM learning_paths WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete topics in their learning paths"
  ON topics FOR DELETE
  TO authenticated
  USING (
    learning_path_id IN (
      SELECT id FROM learning_paths WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for concept_explanations
CREATE POLICY "Users can view explanations for their topics"
  ON concept_explanations FOR SELECT
  TO authenticated
  USING (
    topic_id IN (
      SELECT t.id FROM topics t
      JOIN learning_paths lp ON t.learning_path_id = lp.id
      WHERE lp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert explanations for their topics"
  ON concept_explanations FOR INSERT
  TO authenticated
  WITH CHECK (
    topic_id IN (
      SELECT t.id FROM topics t
      JOIN learning_paths lp ON t.learning_path_id = lp.id
      WHERE lp.user_id = auth.uid()
    )
  );

-- RLS Policies for quizzes
CREATE POLICY "Users can view quizzes for their topics"
  ON quizzes FOR SELECT
  TO authenticated
  USING (
    topic_id IN (
      SELECT t.id FROM topics t
      JOIN learning_paths lp ON t.learning_path_id = lp.id
      WHERE lp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert quizzes for their topics"
  ON quizzes FOR INSERT
  TO authenticated
  WITH CHECK (
    topic_id IN (
      SELECT t.id FROM topics t
      JOIN learning_paths lp ON t.learning_path_id = lp.id
      WHERE lp.user_id = auth.uid()
    )
  );

-- RLS Policies for quiz_attempts
CREATE POLICY "Users can view own quiz attempts"
  ON quiz_attempts FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own quiz attempts"
  ON quiz_attempts FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for progress_tracking
CREATE POLICY "Users can view own progress"
  ON progress_tracking FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own progress"
  ON progress_tracking FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own progress"
  ON progress_tracking FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for knowledge_gaps
CREATE POLICY "Users can view own knowledge gaps"
  ON knowledge_gaps FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own knowledge gaps"
  ON knowledge_gaps FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own knowledge gaps"
  ON knowledge_gaps FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_learning_paths_user_id ON learning_paths(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_paths_active ON learning_paths(user_id, is_active);
CREATE INDEX IF NOT EXISTS idx_topics_learning_path_id ON topics(learning_path_id);
CREATE INDEX IF NOT EXISTS idx_topics_order ON topics(learning_path_id, order_index);
CREATE INDEX IF NOT EXISTS idx_concept_explanations_topic_id ON concept_explanations(topic_id);
CREATE INDEX IF NOT EXISTS idx_quizzes_topic_id ON quizzes(topic_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz_id ON quiz_attempts(quiz_id);
CREATE INDEX IF NOT EXISTS idx_progress_tracking_user_id ON progress_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_tracking_topic_id ON progress_tracking(topic_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_gaps_user_id ON knowledge_gaps(user_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_gaps_unresolved ON knowledge_gaps(user_id, resolved);