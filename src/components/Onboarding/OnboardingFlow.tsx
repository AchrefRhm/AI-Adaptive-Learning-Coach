import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { BookOpen, Target, Sparkles, Brain } from 'lucide-react';

interface OnboardingFlowProps {
  onComplete: () => void;
}

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    skillLevel: 'beginner',
    learningGoals: '',
    learningStyle: 'visual',
    topic: '',
  });

  const skillLevels = [
    { value: 'beginner', label: 'Beginner', desc: 'Just starting out' },
    { value: 'intermediate', label: 'Intermediate', desc: 'Have some experience' },
    { value: 'advanced', label: 'Advanced', desc: 'Proficient in the field' },
    { value: 'expert', label: 'Expert', desc: 'Deep expertise' },
  ];

  const learningStyles = [
    { value: 'visual', label: 'Visual', desc: 'Learn through images and diagrams', icon: '👁️' },
    { value: 'reading', label: 'Reading', desc: 'Learn through text and articles', icon: '📖' },
    { value: 'practical', label: 'Practical', desc: 'Learn by doing and practicing', icon: '🛠️' },
    { value: 'interactive', label: 'Interactive', desc: 'Learn through discussions', icon: '💬' },
  ];

  const handleSubmit = async () => {
    if (!user) return;

    setLoading(true);

    try {
      const { error: profileError } = await supabase.from('user_profiles').insert({
        id: user.id,
        full_name: formData.fullName,
        current_skill_level: formData.skillLevel,
        learning_goals: formData.learningGoals,
        preferred_learning_style: formData.learningStyle,
      });

      if (profileError) throw profileError;

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-learning-path`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          topic: formData.topic,
          skillLevel: formData.skillLevel,
          learningGoals: formData.learningGoals,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate learning path');
      }

      onComplete();
    } catch (error) {
      console.error('Error creating profile:', error);
      alert('Failed to create profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-xl">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Let's Get Started</h1>
              <p className="text-gray-600 text-sm">Step {step} of 4</p>
            </div>
          </div>
          <div className="flex space-x-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-2 w-12 rounded-full transition-all ${
                  s <= step ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-bold mb-2">Welcome to Your Learning Journey</h2>
              <p className="text-gray-600">Tell us a bit about yourself</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What's your name?
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What do you want to learn?
              </label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Web Development, Machine Learning, Spanish..."
                required
              />
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!formData.fullName || !formData.topic}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Sparkles className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-bold mb-2">What's Your Current Level?</h2>
              <p className="text-gray-600">This helps us personalize your learning path</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {skillLevels.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setFormData({ ...formData, skillLevel: level.value })}
                  className={`p-6 rounded-xl border-2 transition-all text-left ${
                    formData.skillLevel === level.value
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <h3 className="font-semibold text-lg mb-1">{level.label}</h3>
                  <p className="text-sm text-gray-600">{level.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-all"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Brain className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-bold mb-2">How Do You Learn Best?</h2>
              <p className="text-gray-600">We'll adapt content to your style</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {learningStyles.map((style) => (
                <button
                  key={style.value}
                  onClick={() => setFormData({ ...formData, learningStyle: style.value })}
                  className={`p-6 rounded-xl border-2 transition-all text-left ${
                    formData.learningStyle === style.value
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="text-3xl mb-2">{style.icon}</div>
                  <h3 className="font-semibold text-lg mb-1">{style.label}</h3>
                  <p className="text-sm text-gray-600">{style.desc}</p>
                </button>
              ))}
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setStep(2)}
                className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-all"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="w-16 h-16 mx-auto mb-4 text-blue-600" />
              <h2 className="text-2xl font-bold mb-2">What Are Your Goals?</h2>
              <p className="text-gray-600">Help us understand what you want to achieve</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Describe your learning goals
              </label>
              <textarea
                value={formData.learningGoals}
                onChange={(e) => setFormData({ ...formData, learningGoals: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-32 resize-none"
                placeholder="e.g., I want to build my own website, prepare for a certification, or switch careers..."
                required
              />
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Your Profile Summary</h3>
              <div className="space-y-1 text-sm text-blue-800">
                <p><strong>Name:</strong> {formData.fullName}</p>
                <p><strong>Topic:</strong> {formData.topic}</p>
                <p><strong>Level:</strong> {formData.skillLevel}</p>
                <p><strong>Style:</strong> {formData.learningStyle}</p>
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={() => setStep(3)}
                className="flex-1 border border-gray-300 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-50 transition-all"
                disabled={loading}
              >
                Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!formData.learningGoals || loading}
                className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating Your Path...' : 'Start Learning'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
