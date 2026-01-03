import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, BookOpen, Lightbulb, FileText, MessageSquare, Brain, CheckCircle } from 'lucide-react';

interface Topic {
  id: string;
  title: string;
  description: string;
  content: string;
  estimated_minutes: number;
}

interface Explanation {
  id: string;
  explanation_style: string;
  content: string;
}

interface TopicLearningProps {
  topicId: string;
  onBack: () => void;
  onComplete: () => void;
}

export function TopicLearning({ topicId, onBack, onComplete }: TopicLearningProps) {
  const { user } = useAuth();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [explanations, setExplanations] = useState<Explanation[]>([]);
  const [selectedStyle, setSelectedStyle] = useState('detailed');
  const [loading, setLoading] = useState(true);
  const [timeSpent, setTimeSpent] = useState(0);
  const [understood, setUnderstood] = useState<boolean | null>(null);

  useEffect(() => {
    loadTopicData();
    const startTime = Date.now();

    return () => {
      const elapsedMinutes = Math.floor((Date.now() - startTime) / 60000);
      updateTimeSpent(elapsedMinutes);
    };
  }, [topicId]);

  const loadTopicData = async () => {
    try {
      const { data: topicData } = await supabase
        .from('topics')
        .select('*')
        .eq('id', topicId)
        .single();

      if (topicData) {
        setTopic(topicData);
      }

      const { data: explanationsData } = await supabase
        .from('concept_explanations')
        .select('*')
        .eq('topic_id', topicId);

      if (explanationsData) {
        setExplanations(explanationsData);
      }

      const { data: progressData } = await supabase
        .from('progress_tracking')
        .select('time_spent_minutes')
        .eq('user_id', user?.id)
        .eq('topic_id', topicId)
        .maybeSingle();

      if (progressData) {
        setTimeSpent(progressData.time_spent_minutes);
      }
    } catch (error) {
      console.error('Error loading topic:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateTimeSpent = async (minutes: number) => {
    if (!user || minutes === 0) return;

    try {
      const { data: existing } = await supabase
        .from('progress_tracking')
        .select('time_spent_minutes')
        .eq('user_id', user.id)
        .eq('topic_id', topicId)
        .maybeSingle();

      const newTimeSpent = (existing?.time_spent_minutes || 0) + minutes;

      await supabase
        .from('progress_tracking')
        .update({
          time_spent_minutes: newTimeSpent,
          last_accessed: new Date().toISOString(),
        })
        .eq('user_id', user.id)
        .eq('topic_id', topicId);
    } catch (error) {
      console.error('Error updating time spent:', error);
    }
  };

  const handleUnderstanding = async (didUnderstand: boolean) => {
    setUnderstood(didUnderstand);

    if (!didUnderstand && user) {
      await supabase.from('knowledge_gaps').insert({
        user_id: user.id,
        topic_id: topicId,
        gap_description: `User struggled with: ${topic?.title}`,
        severity: 'medium',
      });
    }
  };

  const handleMarkComplete = async () => {
    if (!user) return;

    try {
      await supabase
        .from('progress_tracking')
        .update({
          status: 'completed',
          completion_percentage: 100,
          completed_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)
        .eq('topic_id', topicId);

      if (understood === false) {
        await supabase
          .from('knowledge_gaps')
          .update({ resolved: true, resolved_at: new Date().toISOString() })
          .eq('user_id', user.id)
          .eq('topic_id', topicId)
          .eq('resolved', false);
      }

      onComplete();
    } catch (error) {
      console.error('Error marking complete:', error);
    }
  };

  const styleIcons: Record<string, any> = {
    simple: Lightbulb,
    detailed: FileText,
    analogy: MessageSquare,
    example: Brain,
  };

  const styleLabels: Record<string, string> = {
    simple: 'Simple',
    detailed: 'Detailed',
    analogy: 'Analogy',
    example: 'Example',
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading topic...</p>
        </div>
      </div>
    );
  }

  if (!topic) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Topic not found</p>
          <button onClick={onBack} className="mt-4 text-blue-600 hover:text-blue-700">
            Go back
          </button>
        </div>
      </div>
    );
  }

  const currentExplanation = explanations.find((e) => e.explanation_style === selectedStyle);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-2 rounded-lg">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="font-medium text-gray-900">Learning Mode</span>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-md p-8 mb-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{topic.title}</h1>
            <p className="text-gray-600">{topic.description}</p>
            <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500">
              <span>Estimated time: {topic.estimated_minutes} minutes</span>
              <span>•</span>
              <span>Time spent: {timeSpent} minutes</span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Your Learning Style</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {explanations.map((exp) => {
                const Icon = styleIcons[exp.explanation_style];
                return (
                  <button
                    key={exp.id}
                    onClick={() => setSelectedStyle(exp.explanation_style)}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      selectedStyle === exp.explanation_style
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <Icon className="w-6 h-6 mx-auto mb-2 text-blue-600" />
                    <p className="text-sm font-medium text-gray-900">
                      {styleLabels[exp.explanation_style]}
                    </p>
                  </button>
                );
              })}
            </div>

            {currentExplanation && (
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {currentExplanation.content}
                  </p>
                </div>
              </div>
            )}

            {understood === null && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-3">Do you understand this concept?</h3>
                <div className="flex space-x-4">
                  <button
                    onClick={() => handleUnderstanding(true)}
                    className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-all"
                  >
                    Yes, I understand
                  </button>
                  <button
                    onClick={() => handleUnderstanding(false)}
                    className="flex-1 px-6 py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-all"
                  >
                    I need more help
                  </button>
                </div>
              </div>
            )}

            {understood === false && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-orange-900 mb-3">Let's try a different approach!</h3>
                <p className="text-orange-800 mb-4">
                  Try switching to a different learning style above. Each style explains the concept differently,
                  so one might click better for you. Don't worry - everyone learns differently!
                </p>
                <button
                  onClick={() => setUnderstood(null)}
                  className="text-orange-700 hover:text-orange-900 font-medium"
                >
                  I want to try again
                </button>
              </div>
            )}

            {understood === true && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="flex items-start space-x-3 mb-4">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-green-900 mb-2">Great job!</h3>
                    <p className="text-green-800 mb-4">
                      You've completed this topic. Ready to test your knowledge with a quiz, or mark this as
                      complete?
                    </p>
                  </div>
                </div>
                <div className="flex space-x-4">
                  <button
                    onClick={handleMarkComplete}
                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
                  >
                    Mark as Complete
                  </button>
                  <button
                    onClick={() => setUnderstood(null)}
                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all"
                  >
                    Review Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
