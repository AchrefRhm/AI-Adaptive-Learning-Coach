import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Auth/Login';
import { Signup } from './components/Auth/Signup';
import { OnboardingFlow } from './components/Onboarding/OnboardingFlow';
import { Dashboard } from './components/Dashboard/Dashboard';
import { TopicLearning } from './components/Topic/TopicLearning';
import { QuizComponent } from './components/Quiz/QuizComponent';
import { ProgressTracking } from './components/Progress/ProgressTracking';
import { supabase } from './lib/supabase';

type View =
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'topic-learning'
  | 'quiz'
  | 'progress';

function AppContent() {
  const { user, loading } = useAuth();
  const [view, setView] = useState<View>('auth');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [hasProfile, setHasProfile] = useState(false);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [checkingProfile, setCheckingProfile] = useState(true);

  useEffect(() => {
    if (user) {
      checkUserProfile();
    } else {
      setCheckingProfile(false);
    }
  }, [user]);

  const checkUserProfile = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('id', user.id)
        .maybeSingle();

      if (data) {
        setHasProfile(true);
        setView('dashboard');
      } else {
        setHasProfile(false);
        setView('onboarding');
      }
    } catch (error) {
      console.error('Error checking profile:', error);
    } finally {
      setCheckingProfile(false);
    }
  };

  const handleOnboardingComplete = () => {
    setHasProfile(true);
    setView('dashboard');
  };

  const handleStartTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    setView('topic-learning');
  };

  const handleStartQuiz = (topicId: string) => {
    setSelectedTopicId(topicId);
    setView('quiz');
  };

  const handleBackToDashboard = () => {
    setSelectedTopicId(null);
    setView('dashboard');
  };

  const handleViewProgress = () => {
    setView('progress');
  };

  if (loading || checkingProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return authMode === 'login' ? (
      <Login onToggleMode={() => setAuthMode('signup')} />
    ) : (
      <Signup onToggleMode={() => setAuthMode('login')} />
    );
  }

  if (view === 'onboarding') {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  if (view === 'dashboard') {
    return <Dashboard onStartTopic={handleStartTopic} />;
  }

  if (view === 'topic-learning' && selectedTopicId) {
    return (
      <TopicLearning
        topicId={selectedTopicId}
        onBack={handleBackToDashboard}
        onComplete={handleBackToDashboard}
      />
    );
  }

  if (view === 'quiz' && selectedTopicId) {
    return (
      <QuizComponent
        topicId={selectedTopicId}
        onBack={handleBackToDashboard}
        onComplete={handleBackToDashboard}
      />
    );
  }

  if (view === 'progress') {
    return <ProgressTracking onBack={handleBackToDashboard} />;
  }

  return <Dashboard onStartTopic={handleStartTopic} />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
