'use client';

import { Suspense, useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { QuestionCard } from '@/components/questionnaire/QuestionCard';
import { ProgressBar } from '@/components/questionnaire/ProgressBar';
import { NavigationControls, CompletionControls } from '@/components/questionnaire/NavigationControls';
import { QuestionOption } from '@/types';

interface Question {
  id: string;
  code: string;
  category: string;
  text: string;
  type: 'SINGLE_CHOICE' | 'MULTI_CHOICE';
  options: QuestionOption[];
  weight: number;
  isRequired: boolean;
}

interface Progress {
  answered: number;
  total: number;
  percentage: number;
}

function QuestionnaireContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [progress, setProgress] = useState<Progress>({ answered: 0, total: 0, percentage: 0 });
  const [isComplete, setIsComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize session
  const initSession = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Check for existing session in URL or localStorage
      const urlSessionId = searchParams.get('session');
      const storedSessionId = typeof window !== 'undefined'
        ? localStorage.getItem('questionnaire_session')
        : null;
      const existingSessionId = urlSessionId || storedSessionId;

      let sid = existingSessionId;

      if (existingSessionId) {
        // Try to resume existing session
        const response = await fetch(`/api/sessions/${existingSessionId}`);
        if (response.ok) {
          const session = await response.json();
          if (session.status !== 'COMPLETED') {
            sid = existingSessionId;
          } else {
            // Session already completed, redirect to results
            router.push(`/results/${existingSessionId}`);
            return;
          }
        } else {
          // Session not found or expired, create new
          sid = null;
        }
      }

      if (!sid) {
        // Create new session
        const response = await fetch('/api/sessions', { method: 'POST' });
        if (!response.ok) {
          throw new Error('Failed to create session');
        }
        const newSession = await response.json();
        sid = newSession.id;
      }

      setSessionId(sid);

      // Store session ID
      if (typeof window !== 'undefined' && sid) {
        localStorage.setItem('questionnaire_session', sid);
      }

      // Update URL with session ID
      if (sid && !urlSessionId) {
        window.history.replaceState({}, '', `?session=${sid}`);
      }

      // Get next question
      if (sid) {
        await fetchNextQuestion(sid);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize');
    } finally {
      setIsLoading(false);
    }
  }, [searchParams, router]);

  // Fetch next question
  const fetchNextQuestion = async (sid: string) => {
    try {
      const response = await fetch(`/api/sessions/${sid}/next`);
      if (!response.ok) {
        throw new Error('Failed to fetch question');
      }

      const data = await response.json();
      setCurrentQuestion(data.question);
      setProgress(data.progress);
      setIsComplete(data.isComplete);
      setSelectedOptions([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch question');
    }
  };

  // Submit answer
  const submitAnswer = async (isSkipped: boolean = false) => {
    if (!sessionId || !currentQuestion) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/sessions/${sessionId}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          selectedOptions: isSkipped ? [] : selectedOptions,
          isSkipped,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }

      const data = await response.json();
      setCurrentQuestion(data.question);
      setProgress(data.progress);
      setIsComplete(data.isComplete);
      setSelectedOptions([]);

      // If complete, redirect to results
      if (data.isComplete) {
        router.push(`/results/${sessionId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answer');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle option selection
  const handleSelect = (value: string) => {
    if (currentQuestion?.type === 'SINGLE_CHOICE') {
      setSelectedOptions([value]);
    } else {
      setSelectedOptions((prev) => [...prev, value]);
    }
  };

  const handleDeselect = (value: string) => {
    setSelectedOptions((prev) => prev.filter((v) => v !== value));
  };

  // Handle next button
  const handleNext = () => {
    submitAnswer(false);
  };

  // Handle skip
  const handleSkip = () => {
    submitAnswer(true);
  };

  // Handle view results
  const handleViewResults = () => {
    if (sessionId) {
      router.push(`/results/${sessionId}`);
    }
  };

  // Initialize on mount
  useEffect(() => {
    initSession();
  }, [initSession]);

  // Loading state
  if (isLoading && !currentQuestion && !isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md mx-auto text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">出错了</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => {
              localStorage.removeItem('questionnaire_session');
              window.location.href = '/';
            }}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            重新开始
          </button>
        </div>
      </div>
    );
  }

  // Completion state
  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md mx-auto text-center">
          <div className="text-green-500 text-6xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">问卷完成！</h2>
          <p className="text-gray-600 mb-6">
            感谢您的耐心作答，系统正在为您生成个性化的数据需求画像。
          </p>
          <CompletionControls
            onViewResults={handleViewResults}
            isLoading={isLoading}
          />
        </div>
      </div>
    );
  }

  // Question display
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">数据需求调研</h1>
          <p className="text-gray-600 mt-1">3分钟了解您的数据需求</p>
        </div>

        {/* Progress */}
        <ProgressBar
          answered={progress.answered}
          total={progress.total}
          percentage={progress.percentage}
        />

        {/* Question Card */}
        {currentQuestion && (
          <QuestionCard
            code={currentQuestion.code}
            category={currentQuestion.category}
            text={currentQuestion.text}
            type={currentQuestion.type}
            options={currentQuestion.options}
            isRequired={currentQuestion.isRequired}
            selectedOptions={selectedOptions}
            onSelect={handleSelect}
            onDeselect={handleDeselect}
          />
        )}

        {/* Navigation */}
        {currentQuestion && (
          <div className="max-w-2xl mx-auto mt-6">
            <NavigationControls
              onNext={handleNext}
              onSkip={handleSkip}
              isLoading={isLoading}
              canProceed={selectedOptions.length > 0}
              isRequired={currentQuestion.isRequired}
              showSkip={!currentQuestion.isRequired}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
        <p className="text-gray-600">加载中...</p>
      </div>
    </div>
  );
}

export default function QuestionnairePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <QuestionnaireContent />
    </Suspense>
  );
}
