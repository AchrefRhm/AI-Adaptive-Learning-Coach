import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, CheckCircle, XCircle, Award, TrendingUp } from 'lucide-react';

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

interface Quiz {
  id: string;
  title: string;
  questions: Question[];
}

interface QuizComponentProps {
  topicId: string;
  onBack: () => void;
  onComplete: () => void;
}

export function QuizComponent({ topicId, onBack, onComplete }: QuizComponentProps) {
  const { user } = useAuth();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    loadQuiz();
  }, [topicId]);

  const loadQuiz = async () => {
    try {
      const { data: quizData } = await supabase
        .from('quizzes')
        .select('*')
        .eq('topic_id', topicId)
        .maybeSingle();

      if (quizData) {
        setQuiz({
          id: quizData.id,
          title: quizData.title,
          questions: quizData.questions as Question[],
        });
      }
    } catch (error) {
      console.error('Error loading quiz:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (showResult) return;
    setSelectedAnswer(answerIndex);
  };

  const handleSubmitAnswer = () => {
    if (selectedAnswer === null || !quiz) return;

    const currentQuestion = quiz.questions[currentQuestionIndex];
    const newAnswers = { ...answers, [currentQuestion.id]: selectedAnswer };
    setAnswers(newAnswers);
    setShowResult(true);
  };

  const handleNextQuestion = () => {
    if (!quiz) return;

    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    if (!quiz || !user) return;

    const correctAnswers = quiz.questions.filter(
      (q) => answers[q.id] === q.correctAnswer
    ).length;
    const finalScore = Math.round((correctAnswers / quiz.questions.length) * 100);
    setScore(finalScore);
    setQuizCompleted(true);

    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    try {
      await supabase.from('quiz_attempts').insert({
        user_id: user.id,
        quiz_id: quiz.id,
        score: finalScore,
        total_questions: quiz.questions.length,
        answers: answers,
        time_taken_seconds: timeTaken,
      });

      if (finalScore < 70) {
        await supabase.from('knowledge_gaps').insert({
          user_id: user.id,
          topic_id: topicId,
          gap_description: `Low quiz score: ${finalScore}%`,
          severity: finalScore < 50 ? 'high' : 'medium',
        });
      }

      if (finalScore >= 80) {
        await supabase
          .from('progress_tracking')
          .update({
            status: 'mastered',
            completion_percentage: 100,
          })
          .eq('user_id', user.id)
          .eq('topic_id', topicId);
      }
    } catch (error) {
      console.error('Error saving quiz results:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Quiz not found</p>
          <button onClick={onBack} className="mt-4 text-blue-600 hover:text-blue-700">
            Go back
          </button>
        </div>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <nav className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <div className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center mb-6 ${
              score >= 80 ? 'bg-green-100' : score >= 60 ? 'bg-yellow-100' : 'bg-red-100'
            }`}>
              {score >= 80 ? (
                <Award className="w-12 h-12 text-green-600" />
              ) : (
                <TrendingUp className="w-12 h-12 text-yellow-600" />
              )}
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">Quiz Complete!</h1>
            <p className="text-xl text-gray-600 mb-8">You scored {score}%</p>

            <div className="bg-gray-50 rounded-lg p-6 mb-8">
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Score</p>
                  <p className="text-2xl font-bold text-gray-900">{score}%</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Correct</p>
                  <p className="text-2xl font-bold text-green-600">
                    {quiz.questions.filter((q) => answers[q.id] === q.correctAnswer).length}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{quiz.questions.length}</p>
                </div>
              </div>
            </div>

            {score >= 80 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-green-900 mb-2">Excellent Work!</h3>
                <p className="text-green-800">
                  You've mastered this topic! Your understanding is strong and you're ready to move forward.
                </p>
              </div>
            )}

            {score >= 60 && score < 80 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-yellow-900 mb-2">Good Effort!</h3>
                <p className="text-yellow-800">
                  You have a solid understanding, but reviewing the material once more could help strengthen
                  your knowledge.
                </p>
              </div>
            )}

            {score < 60 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-red-900 mb-2">Keep Learning!</h3>
                <p className="text-red-800">
                  This topic needs more attention. Try reviewing the material with different learning styles
                  before retaking the quiz.
                </p>
              </div>
            )}

            <div className="flex space-x-4 justify-center">
              <button
                onClick={onComplete}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                Continue Learning
              </button>
              <button
                onClick={() => {
                  setQuizCompleted(false);
                  setCurrentQuestionIndex(0);
                  setSelectedAnswer(null);
                  setShowResult(false);
                  setAnswers({});
                  setScore(0);
                }}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-all"
              >
                Retake Quiz
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isCorrect = selectedAnswer === currentQuestion.correctAnswer;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
          <div className="text-sm text-gray-600">
            Question {currentQuestionIndex + 1} of {quiz.questions.length}
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-xl shadow-md p-8">
          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div
                className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
                }}
              ></div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{currentQuestion.question}</h2>
          </div>

          <div className="space-y-3 mb-6">
            {currentQuestion.options.map((option, index) => {
              let bgColor = 'bg-white border-gray-300';
              let hoverColor = 'hover:border-blue-400';

              if (showResult) {
                if (index === currentQuestion.correctAnswer) {
                  bgColor = 'bg-green-50 border-green-500';
                  hoverColor = '';
                } else if (index === selectedAnswer) {
                  bgColor = 'bg-red-50 border-red-500';
                  hoverColor = '';
                }
              } else if (selectedAnswer === index) {
                bgColor = 'bg-blue-50 border-blue-500';
                hoverColor = '';
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(index)}
                  disabled={showResult}
                  className={`w-full text-left p-4 border-2 rounded-lg transition-all ${bgColor} ${hoverColor} ${
                    showResult ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-gray-900">{option}</span>
                    {showResult && index === currentQuestion.correctAnswer && (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    )}
                    {showResult && index === selectedAnswer && index !== currentQuestion.correctAnswer && (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {showResult && (
            <div
              className={`rounded-lg p-6 mb-6 ${
                isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
              }`}
            >
              <h3
                className={`font-semibold mb-2 ${
                  isCorrect ? 'text-green-900' : 'text-red-900'
                }`}
              >
                {isCorrect ? 'Correct!' : 'Incorrect'}
              </h3>
              <p className={isCorrect ? 'text-green-800' : 'text-red-800'}>
                {currentQuestion.explanation}
              </p>
            </div>
          )}

          <div className="flex justify-end">
            {!showResult && (
              <button
                onClick={handleSubmitAnswer}
                disabled={selectedAnswer === null}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Answer
              </button>
            )}
            {showResult && (
              <button
                onClick={handleNextQuestion}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 transition-all"
              >
                {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
