export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string;
          full_name: string;
          current_skill_level: string;
          learning_goals: string;
          preferred_learning_style: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          current_skill_level?: string;
          learning_goals: string;
          preferred_learning_style?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          current_skill_level?: string;
          learning_goals?: string;
          preferred_learning_style?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      learning_paths: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          description: string;
          difficulty: string;
          estimated_duration: string;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          description: string;
          difficulty?: string;
          estimated_duration: string;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          description?: string;
          difficulty?: string;
          estimated_duration?: string;
          is_active?: boolean;
          created_at?: string;
        };
      };
      topics: {
        Row: {
          id: string;
          learning_path_id: string;
          title: string;
          description: string;
          content: string;
          difficulty: string;
          order_index: number;
          estimated_minutes: number;
          prerequisites: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          learning_path_id: string;
          title: string;
          description: string;
          content: string;
          difficulty?: string;
          order_index?: number;
          estimated_minutes?: number;
          prerequisites?: string[];
          created_at?: string;
        };
        Update: {
          id?: string;
          learning_path_id?: string;
          title?: string;
          description?: string;
          content?: string;
          difficulty?: string;
          order_index?: number;
          estimated_minutes?: number;
          prerequisites?: string[];
          created_at?: string;
        };
      };
      concept_explanations: {
        Row: {
          id: string;
          topic_id: string;
          explanation_style: string;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          topic_id: string;
          explanation_style: string;
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          topic_id?: string;
          explanation_style?: string;
          content?: string;
          created_at?: string;
        };
      };
      quizzes: {
        Row: {
          id: string;
          topic_id: string;
          title: string;
          difficulty: string;
          questions: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          topic_id: string;
          title: string;
          difficulty?: string;
          questions: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          topic_id?: string;
          title?: string;
          difficulty?: string;
          questions?: Json;
          created_at?: string;
        };
      };
      quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          quiz_id: string;
          score: number;
          total_questions: number;
          answers: Json;
          time_taken_seconds: number;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          quiz_id: string;
          score: number;
          total_questions: number;
          answers: Json;
          time_taken_seconds?: number;
          completed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          quiz_id?: string;
          score?: number;
          total_questions?: number;
          answers?: Json;
          time_taken_seconds?: number;
          completed_at?: string;
        };
      };
      progress_tracking: {
        Row: {
          id: string;
          user_id: string;
          topic_id: string;
          status: string;
          completion_percentage: number;
          time_spent_minutes: number;
          last_accessed: string;
          started_at: string | null;
          completed_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          topic_id: string;
          status?: string;
          completion_percentage?: number;
          time_spent_minutes?: number;
          last_accessed?: string;
          started_at?: string | null;
          completed_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          topic_id?: string;
          status?: string;
          completion_percentage?: number;
          time_spent_minutes?: number;
          last_accessed?: string;
          started_at?: string | null;
          completed_at?: string | null;
        };
      };
      knowledge_gaps: {
        Row: {
          id: string;
          user_id: string;
          topic_id: string;
          gap_description: string;
          severity: string;
          detected_at: string;
          resolved: boolean;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          topic_id: string;
          gap_description: string;
          severity?: string;
          detected_at?: string;
          resolved?: boolean;
          resolved_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          topic_id?: string;
          gap_description?: string;
          severity?: string;
          detected_at?: string;
          resolved?: boolean;
          resolved_at?: string | null;
        };
      };
    };
  };
}
