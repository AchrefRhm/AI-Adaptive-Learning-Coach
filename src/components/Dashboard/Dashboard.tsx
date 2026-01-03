import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { BookOpen, Target, TrendingUp, Award, LogOut, Play, CheckCircle, Clock } from 'lucide-react';

interface Topic {
  id: string;
  title: string;
  description: string;
  order_index: number;
  estimated_minutes: number;
}

interface Progress {
  topic_id: string;
  status: string;
  completion_percentage: number;
  time_spent_minutes: number;
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  estimated_duration: string;
}

interface DashboardProps {
  onStartTopic: (topicId: string) => void;
}

export function Dashboard({ onStartTopic }: DashboardProps) {
  const { user, signOut } = useAuth();
  const [learningPath, setLearningPath] = useState<LearningPath | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [progress, setProgress] = useState<Record<string, Progress>>({});
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      if (profile) {
        setUserName(profile.full_name);
      }

      const { data: pathData } = await supabase
        .from('learning_paths')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .single();

      if (pathData) {
        setLearningPath(pathData);

        const { data: topicsData } = await supabase
          .from('topics')
          .select('*')
          .eq('learning_path_id', pathData.id)
          .order('order_index');

        if (topicsData) {
          setTopics(topicsData);
        }

        const { data: progressData } = await supabase
          .from('progress_tracking')
          .select('*')
          .eq('user_id', user.id);

        if (progressData) {
          const progressMap = progressData.reduce((acc, p) => {
            acc[p.topic_id] = p;
            return acc;
          }, {} as Record<string, Progress>);
          setProgress(progressMap);
        }
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getOverallProgress = () => {
    if (topics.length === 0) return 0;
    const totalProgress = Object.values(progress).reduce(
      (sum, p) => sum + p.completion_percentage,
      0
    );
    return Math.round(totalProgress / topics.length);
  };

  const getCompletedTopics = () => {
    return Object.values(progress).filter((p) => p.status === 'completed' || p.status === 'mastered').length;
  };

  const getTotalTimeSpent = () => {
    return Object.values(progress).reduce((sum, p) => sum + p.time_spent_minutes, 0);
  };

  const getStatusIcon = (topicId: string) => {
    const p = progress[topicId];
    if (!p || p.status === 'not_started') {
      return <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center"><Clock className="w-5 h-5 text-gray-400" /></div>;
    }
    if (p.status === 'completed' || p.status === 'mastered') {
      return <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center"><CheckCircle className="w-5 h-5 text-green-600" /></div>;
    }
    return <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center"><Play className="w-5 h-5 text-blue-600" /></div>;
  };

  const getStatusColor = (topicId: string) => {
    const p = progress[topicId];
    if (!p || p.status === 'not_started') return 'border-gray-200 hover:border-gray-300';
    if (p.status === 'completed' || p.status === 'mastered') return 'border-green-200 bg-green-50';
    return 'border-blue-200 bg-blue-50';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your learning path...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">AI Learning Coach</h1>
              <p className="text-sm text-gray-600">Welcome back, {userName}!</p>
            </div>
          </div>
          <button
            onClick={signOut}
            className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Overall Progress</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{getOverallProgress()}%</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Topics Completed</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {getCompletedTopics()}/{topics.length}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Award className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-indigo-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Time Invested</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{getTotalTimeSpent()}m</p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Clock className="w-8 h-8 text-indigo-600" />
              </div>
            </div>
          </div>
        </div>

        {learningPath && (
          <div className="bg-white rounded-xl shadow-md p-8 mb-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{learningPath.title}</h2>
                <p className="text-gray-600">{learningPath.description}</p>
                <p className="text-sm text-gray-500 mt-2">
                  Estimated Duration: {learningPath.estimated_duration}
                </p>
              </div>
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-lg">
                <Target className="w-8 h-8 text-white" />
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
              <div
                className="bg-gradient-to-r from-blue-600 to-indigo-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${getOverallProgress()}%` }}
              ></div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md p-8">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Your Learning Path</h3>
          <div className="space-y-4">
            {topics.map((topic, index) => {
              const topicProgress = progress[topic.id];
              const isLocked = index > 0 && (!progress[topics[index - 1].id] ||
                progress[topics[index - 1].id].status === 'not_started');

              return (
                <div
                  key={topic.id}
                  className={`border-2 rounded-xl p-6 transition-all ${
                    isLocked
                      ? 'border-gray-200 bg-gray-50 opacity-60'
                      : getStatusColor(topic.id)
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      {getStatusIcon(topic.id)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-lg font-semibold text-gray-900 mb-1">
                            {index + 1}. {topic.title}
                          </h4>
                          <p className="text-gray-600 text-sm mb-3">{topic.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center">
                              <Clock className="w-4 h-4 mr-1" />
                              {topic.estimated_minutes} minutes
                            </span>
                            {topicProgress && (
                              <span className="text-blue-600 font-medium">
                                {topicProgress.completion_percentage}% complete
                              </span>
                            )}
                          </div>
                        </div>
                        {!isLocked && (
                          <button
                            onClick={() => onStartTopic(topic.id)}
                            className="ml-4 px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
                          >
                            {topicProgress?.status === 'completed' ? 'Review' : 'Start'}
                          </button>
                        )}
                        {isLocked && (
                          <div className="ml-4 px-6 py-2 bg-gray-300 text-gray-600 rounded-lg font-medium">
                            Locked
                          </div>
                        )}
                      </div>
                      {topicProgress && topicProgress.completion_percentage > 0 && (
                        <div className="mt-3">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${topicProgress.completion_percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
