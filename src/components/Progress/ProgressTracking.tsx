import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, TrendingUp, Award, Target, AlertCircle, BookOpen } from 'lucide-react';

interface ProgressData {
  topic_id: string;
  topic_title: string;
  status: string;
  completion_percentage: number;
  time_spent_minutes: number;
  completed_at: string | null;
}

interface QuizAttempt {
  quiz_id: string;
  score: number;
  completed_at: string;
  topic_title: string;
}

interface KnowledgeGap {
  gap_description: string;
  severity: string;
  detected_at: string;
  resolved: boolean;
  topic_title: string;
}

interface ProgressTrackingProps {
  onBack: () => void;
}

export function ProgressTracking({ onBack }: ProgressTrackingProps) {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<ProgressData[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [knowledgeGaps, setKnowledgeGaps] = useState<KnowledgeGap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgressData();
  }, [user]);

  const loadProgressData = async () => {
    if (!user) return;

    try {
      const { data: learningPath } = await supabase
        .from('learning_paths')
        .select('id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .maybeSingle();

      if (!learningPath) return;

      const { data: topics } = await supabase
        .from('topics')
        .select('id, title')
        .eq('learning_path_id', learningPath.id);

      const { data: progress } = await supabase
        .from('progress_tracking')
        .select('*')
        .eq('user_id', user.id);

      if (topics && progress) {
        const progressWithTitles = progress.map((p) => {
          const topic = topics.find((t) => t.id === p.topic_id);
          return {
            topic_id: p.topic_id,
            topic_title: topic?.title || 'Unknown',
            status: p.status,
            completion_percentage: p.completion_percentage,
            time_spent_minutes: p.time_spent_minutes,
            completed_at: p.completed_at,
          };
        });
        setProgressData(progressWithTitles);
      }

      const { data: quizData } = await supabase
        .from('quiz_attempts')
        .select('quiz_id, score, completed_at')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(10);

      if (quizData) {
        const attemptsWithTopics = await Promise.all(
          quizData.map(async (attempt) => {
            const { data: quiz } = await supabase
              .from('quizzes')
              .select('topic_id')
              .eq('id', attempt.quiz_id)
              .single();

            if (quiz) {
              const topic = topics?.find((t) => t.id === quiz.topic_id);
              return {
                quiz_id: attempt.quiz_id,
                score: attempt.score,
                completed_at: attempt.completed_at,
                topic_title: topic?.title || 'Unknown',
              };
            }
            return null;
          })
        );

        setQuizAttempts(attemptsWithTopics.filter((a) => a !== null) as QuizAttempt[]);
      }

      const { data: gapsData } = await supabase
        .from('knowledge_gaps')
        .select('gap_description, severity, detected_at, resolved, topic_id')
        .eq('user_id', user.id)
        .order('detected_at', { ascending: false });

      if (gapsData) {
        const gapsWithTopics = gapsData.map((gap) => {
          const topic = topics?.find((t) => t.id === gap.topic_id);
          return {
            gap_description: gap.gap_description,
            severity: gap.severity,
            detected_at: gap.detected_at,
            resolved: gap.resolved,
            topic_title: topic?.title || 'Unknown',
          };
        });
        setKnowledgeGaps(gapsWithTopics);
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'mastered':
        return 'text-green-600 bg-green-100';
      case 'in_progress':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  const overallProgress =
    progressData.length > 0
      ? Math.round(
          progressData.reduce((sum, p) => sum + p.completion_percentage, 0) / progressData.length
        )
      : 0;

  const totalTimeSpent = progressData.reduce((sum, p) => sum + p.time_spent_minutes, 0);

  const avgQuizScore =
    quizAttempts.length > 0
      ? Math.round(quizAttempts.reduce((sum, a) => sum + a.score, 0) / quizAttempts.length)
      : 0;

  const unresolvedGaps = knowledgeGaps.filter((g) => !g.resolved).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="font-medium text-gray-900">Progress Analytics</span>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-600">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600 text-sm font-medium">Overall Progress</p>
              <TrendingUp className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{overallProgress}%</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-600">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600 text-sm font-medium">Avg Quiz Score</p>
              <Award className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{avgQuizScore}%</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-indigo-600">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600 text-sm font-medium">Time Invested</p>
              <BookOpen className="w-5 h-5 text-indigo-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{totalTimeSpent}m</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-600">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gray-600 text-sm font-medium">Knowledge Gaps</p>
              <AlertCircle className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{unresolvedGaps}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Target className="w-5 h-5 mr-2 text-blue-600" />
              Topic Progress
            </h2>
            <div className="space-y-4">
              {progressData.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No progress data yet</p>
              ) : (
                progressData.map((p) => (
                  <div key={p.topic_id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{p.topic_title}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          p.status
                        )}`}
                      >
                        {p.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                      <span>{p.completion_percentage}% complete</span>
                      <span>{p.time_spent_minutes}m spent</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all"
                        style={{ width: `${p.completion_percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Award className="w-5 h-5 mr-2 text-green-600" />
              Recent Quiz Scores
            </h2>
            <div className="space-y-3">
              {quizAttempts.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No quiz attempts yet</p>
              ) : (
                quizAttempts.map((attempt, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900 text-sm">
                          {attempt.topic_title}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {new Date(attempt.completed_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`text-2xl font-bold ${
                            attempt.score >= 80
                              ? 'text-green-600'
                              : attempt.score >= 60
                              ? 'text-yellow-600'
                              : 'text-red-600'
                          }`}
                        >
                          {attempt.score}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-orange-600" />
            Knowledge Gaps & Learning Insights
          </h2>
          <div className="space-y-3">
            {knowledgeGaps.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                No knowledge gaps detected - great job!
              </p>
            ) : (
              knowledgeGaps.map((gap, index) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${
                    gap.resolved ? 'border-green-200 bg-green-50' : 'border-orange-200 bg-orange-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(
                            gap.severity
                          )}`}
                        >
                          {gap.severity}
                        </span>
                        {gap.resolved && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100">
                            Resolved
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-gray-900 text-sm mb-1">
                        {gap.topic_title}
                      </h3>
                      <p className="text-sm text-gray-700">{gap.gap_description}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(gap.detected_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
