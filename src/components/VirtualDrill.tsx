import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Progress } from './ui/progress';
import { Badge } from './ui/badge';
import { 
  Timer, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Award,
  Target,
  Zap,
  ChevronRight
} from 'lucide-react';
import { ConfettiEffect } from './ConfettiEffect';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface VirtualDrillProps {
  drillType: string;
  onComplete: (result: DrillResult) => void;
  onBack: () => void;
}

interface DrillQuestion {
  id: string;
  scenario: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  timeLimit: number;
}

interface DrillResult {
  drillType: string;
  score: number;
  timeTaken: number;
  answers: Array<{
    questionId: string;
    selectedAnswer: number;
    correct: boolean;
    timeSpent: number;
  }>;
}

const drillData: Record<string, {
  title: string;
  icon: string;
  description: string;
  color: string;
  questions: DrillQuestion[];
}> = {
  earthquake: {
    title: 'Earthquake Safety Drill',
    icon: '🌍',
    description: 'Learn and practice the Drop, Cover, and Hold technique',
    color: 'from-blue-500 to-cyan-500',
    questions: [
      {
        id: 'eq1',
        scenario: 'You are in your classroom when you feel the ground shaking. The earthquake has just started.',
        question: 'What should be your FIRST action?',
        options: [
          'Run towards the door immediately',
          'Drop to your hands and knees',
          'Stand still and wait for instructions',
          'Hide under your desk without dropping'
        ],
        correctAnswer: 1,
        explanation: 'DROP to your hands and knees immediately. This prevents you from being knocked over and gives you better control.',
        timeLimit: 15
      },
      {
        id: 'eq2',
        scenario: 'You have dropped to your hands and knees. The shaking continues and objects are falling around you.',
        question: 'What should you do next?',
        options: [
          'Cover your head and neck with your hands',
          'Take cover under a sturdy desk or table',
          'Move to an open doorway',
          'Stay in the drop position without cover'
        ],
        correctAnswer: 1,
        explanation: 'Take COVER under a sturdy desk or table if available. If not, cover your head and neck with your arms.',
        timeLimit: 12
      },
      {
        id: 'eq3',
        scenario: 'You are now under a desk, but it starts to move due to the earthquake shaking.',
        question: 'How should you respond?',
        options: [
          'Let go and find a different hiding spot',
          'Hold on to the desk and move with it',
          'Stay still and don\'t touch the desk',
          'Get out from under the desk'
        ],
        correctAnswer: 1,
        explanation: 'HOLD ON to your shelter and move with it. Stay in your protected position until the shaking stops.',
        timeLimit: 10
      },
      {
        id: 'eq4',
        scenario: 'The earthquake has stopped. You are safe under the desk with no injuries.',
        question: 'What should you do now?',
        options: [
          'Immediately run outside',
          'Check for injuries and hazards before moving',
          'Call your parents first',
          'Take a photo to share on social media'
        ],
        correctAnswer: 1,
        explanation: 'Check yourself and others for injuries. Look for hazards like broken glass or unstable objects before moving.',
        timeLimit: 15
      }
    ]
  },
  fire: {
    title: 'Fire Evacuation Drill',
    icon: '🔥',
    description: 'Practice safe fire evacuation procedures',
    color: 'from-red-500 to-orange-500',
    questions: [
      {
        id: 'fire1',
        scenario: 'You smell smoke in your building and hear the fire alarm ringing.',
        question: 'What is your first priority?',
        options: [
          'Gather your belongings',
          'Alert others and prepare to evacuate',
          'Call the fire department',
          'Open windows for ventilation'
        ],
        correctAnswer: 1,
        explanation: 'Alert others immediately and prepare to evacuate. Time is critical in fire emergencies.',
        timeLimit: 12
      },
      {
        id: 'fire2',
        scenario: 'You need to exit through a door, but you\'re not sure if there\'s fire on the other side.',
        question: 'How should you check if it\'s safe to open the door?',
        options: [
          'Open it quickly and look',
          'Feel the door handle and door for heat',
          'Listen for sounds of fire',
          'Peek through the keyhole'
        ],
        correctAnswer: 1,
        explanation: 'Feel the door handle and door surface. If hot, don\'t open - find an alternate route.',
        timeLimit: 10
      },
      {
        id: 'fire3',
        scenario: 'You encounter smoke while evacuating through a hallway.',
        question: 'How should you move through the smoke?',
        options: [
          'Stand tall and move quickly',
          'Crawl low under the smoke',
          'Cover your face and run',
          'Turn back and find another route'
        ],
        correctAnswer: 1,
        explanation: 'Crawl low under the smoke. Heat and toxic gases rise, so cleaner air is near the floor.',
        timeLimit: 12
      },
      {
        id: 'fire4',
        scenario: 'You have safely evacuated the building and are outside.',
        question: 'What should you do next?',
        options: [
          'Go back to get your belongings',
          'Move to the designated meeting point',
          'Leave the area immediately',
          'Help fight the fire'
        ],
        correctAnswer: 1,
        explanation: 'Move to your designated meeting point and wait for instructions. Never re-enter a burning building.',
        timeLimit: 10
      }
    ]
  },
  flood: {
    title: 'Flood Safety Drill',
    icon: '🌊',
    description: 'Learn flood response and water safety',
    color: 'from-cyan-500 to-blue-500',
    questions: [
      {
        id: 'flood1',
        scenario: 'Heavy rain has been falling for hours and water is rising in your area.',
        question: 'What should be your priority?',
        options: [
          'Wait to see if it gets worse',
          'Move to higher ground immediately',
          'Drive to a safer location',
          'Start moving belongings upstairs'
        ],
        correctAnswer: 1,
        explanation: 'Move to higher ground immediately. Don\'t wait for the situation to worsen.',
        timeLimit: 12
      },
      {
        id: 'flood2',
        scenario: 'You see water flowing across a road you need to cross.',
        question: 'How should you determine if it\'s safe to cross?',
        options: [
          'If you can see the road surface, it\'s safe',
          'Turn around - don\'t attempt to cross',
          'Test with a stick first',
          'Follow other cars crossing'
        ],
        correctAnswer: 1,
        explanation: 'Turn around, don\'t drown. Just 6 inches of moving water can knock you down.',
        timeLimit: 10
      },
      {
        id: 'flood3',
        scenario: 'You are trapped in a building with rising water levels.',
        question: 'Where should you go?',
        options: [
          'Basement for protection',
          'Highest floor available',
          'Stay on the ground floor',
          'Try to swim out'
        ],
        correctAnswer: 1,
        explanation: 'Go to the highest floor available. Avoid basements and areas where water can trap you.',
        timeLimit: 8
      },
      {
        id: 'flood4',
        scenario: 'Flood waters have receded and you want to return to your home.',
        question: 'What precaution should you take?',
        options: [
          'Enter immediately to assess damage',
          'Check for structural damage and contamination',
          'Turn on electricity to see what works',
          'Start cleaning up right away'
        ],
        correctAnswer: 1,
        explanation: 'Check for structural damage and contamination before entering. Flood water carries many hazards.',
        timeLimit: 15
      }
    ]
  },
  cyclone: {
    title: 'Cyclone Preparedness Drill',
    icon: '🌪',
    description: 'Practice cyclone safety and shelter procedures',
    color: 'from-purple-500 to-violet-500',
    questions: [
      {
        id: 'cyclone1',
        scenario: 'A cyclone warning has been issued for your area with landfall expected in 12 hours.',
        question: 'What should be your immediate action?',
        options: [
          'Wait for more updates',
          'Start preparing emergency supplies and shelter',
          'Plan to evacuate at the last minute',
          'Continue normal activities'
        ],
        correctAnswer: 1,
        explanation: 'Start preparing immediately. 12 hours may seem like a lot, but preparation takes time.',
        timeLimit: 15
      },
      {
        id: 'cyclone2',
        scenario: 'You need to choose a safe room in your house for the cyclone.',
        question: 'Which room would be safest?',
        options: [
          'Room with large windows for visibility',
          'Interior room on the lowest floor, away from windows',
          'Upstairs room with a view outside',
          'Garage or basement'
        ],
        correctAnswer: 1,
        explanation: 'Choose an interior room on the lowest floor, away from windows. Avoid basements due to flooding risk.',
        timeLimit: 12
      },
      {
        id: 'cyclone3',
        scenario: 'The cyclone has arrived and winds are very strong. You hear breaking glass.',
        question: 'How should you protect yourself?',
        options: [
          'Stay away from windows and exterior walls',
          'Look outside to see what\'s happening',
          'Open windows to equalize pressure',
          'Move to a room with windows'
        ],
        correctAnswer: 0,
        explanation: 'Stay away from windows and exterior walls. Cover yourself with blankets or mattresses for protection.',
        timeLimit: 10
      },
      {
        id: 'cyclone4',
        scenario: 'The wind has suddenly stopped and it\'s very quiet outside.',
        question: 'What is likely happening?',
        options: [
          'The cyclone has passed',
          'You are in the eye of the cyclone',
          'It\'s safe to go outside',
          'The emergency is over'
        ],
        correctAnswer: 1,
        explanation: 'You are likely in the eye of the cyclone. Stay inside - the other side of the storm is coming.',
        timeLimit: 12
      }
    ]
  }
};

export function VirtualDrill({ drillType, onComplete, onBack }: VirtualDrillProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<DrillResult['answers']>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [totalTimeSpent, setTotalTimeSpent] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [showResults, setShowResults] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const drill = drillData[drillType];
  const currentQuestion = drill?.questions[currentQuestionIndex];

  useEffect(() => {
    if (currentQuestion && isActive) {
      setTimeLeft(currentQuestion.timeLimit);
      setQuestionStartTime(Date.now());
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  }, [currentQuestionIndex, currentQuestion, isActive]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && timeLeft > 0 && !showExplanation) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0 && !showExplanation && selectedAnswer === null) {
      // Time's up, auto-select wrong answer
      handleAnswerSelect(-1);
    }
    
    return () => clearInterval(interval);
  }, [isActive, timeLeft, showExplanation, selectedAnswer]);

  const startDrill = () => {
    setIsActive(true);
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setTotalTimeSpent(0);
    setShowResults(false);
  };

  const handleAnswerSelect = (answerIndex: number) => {
    if (selectedAnswer !== null) return;
    
    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    const isCorrect = answerIndex === currentQuestion.correctAnswer;
    
    setSelectedAnswer(answerIndex);
    setShowExplanation(true);
    setIsActive(false);
    
    const newAnswer = {
      questionId: currentQuestion.id,
      selectedAnswer: answerIndex,
      correct: isCorrect,
      timeSpent
    };
    
    setAnswers(prev => [...prev, newAnswer]);
    setTotalTimeSpent(prev => prev + timeSpent);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < drill.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setIsActive(true);
    } else {
      finishDrill();
    }
  };

  const finishDrill = async () => {
    const correctAnswers = answers.filter(a => a.correct).length;
    const score = Math.round((correctAnswers / drill.questions.length) * 100);
    
    const result: DrillResult = {
      drillType,
      score,
      timeTaken: totalTimeSpent,
      answers
    };

    // Submit drill result to backend
    try {
      const session = JSON.parse(localStorage.getItem('dpres-session') || '{}');
      const accessToken = session.access_token || publicAnonKey;

      await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-6ebd7e4d/drill/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(result)
      });
    } catch (error) {
      console.error('Failed to submit drill result:', error);
    }

    setShowResults(true);
    
    if (score >= 80) {
      setShowConfetti(true);
    }
  };

  const resetDrill = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowExplanation(false);
    setAnswers([]);
    setTimeLeft(0);
    setIsActive(false);
    setTotalTimeSpent(0);
    setShowResults(false);
  };

  if (!drill) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="p-8 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-destructive" />
          <h2 className="text-xl font-semibold mb-2">Drill Not Found</h2>
          <p className="text-muted-foreground mb-4">The requested drill type is not available.</p>
          <Button onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  if (showResults) {
    const correctAnswers = answers.filter(a => a.correct).length;
    const score = Math.round((correctAnswers / drill.questions.length) * 100);
    const avgTimePerQuestion = Math.round(totalTimeSpent / drill.questions.length);
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
        <ConfettiEffect trigger={showConfetti} onComplete={() => setShowConfetti(false)} />
        
        <div className="max-w-2xl mx-auto">
          <Card className="p-8 text-center">
            <div className={`w-20 h-20 bg-gradient-to-br ${drill.color} rounded-full flex items-center justify-center mx-auto mb-6`}>
              <span className="text-4xl">{drill.icon}</span>
            </div>
            
            <h2 className="text-3xl font-bold mb-2">Drill Complete!</h2>
            <p className="text-muted-foreground mb-8">{drill.title}</p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <div className={`text-3xl font-bold ${score >= 80 ? 'text-green-600' : score >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {score}%
                </div>
                <div className="text-sm text-muted-foreground">Score</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {correctAnswers}/{drill.questions.length}
                </div>
                <div className="text-sm text-muted-foreground">Correct</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">
                  {avgTimePerQuestion}s
                </div>
                <div className="text-sm text-muted-foreground">Avg Time</div>
              </div>
            </div>

            <div className="text-left mb-8">
              <h3 className="font-semibold mb-4">Question Review:</h3>
              <div className="space-y-3">
                {answers.map((answer, index) => (
                  <div key={answer.questionId} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <span className="text-sm">Question {index + 1}</span>
                    <div className="flex items-center gap-2">
                      {answer.correct ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className="text-sm text-muted-foreground">{answer.timeSpent}s</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4">
              <Button variant="outline" onClick={resetDrill} className="flex-1">
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
              <Button onClick={() => onComplete({
                drillType,
                score,
                timeTaken: totalTimeSpent,
                answers
              })} className="flex-1">
                <Award className="w-4 h-4 mr-2" />
                Complete
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold">{drill.title}</h1>
            <p className="text-muted-foreground">{drill.description}</p>
          </div>
          
          <div className="text-right">
            <div className="text-sm text-muted-foreground">Question</div>
            <div className="text-xl font-bold">
              {currentQuestionIndex + 1} / {drill.questions.length}
            </div>
          </div>
        </div>

        {!isActive && currentQuestionIndex === 0 && answers.length === 0 ? (
          /* Start Screen */
          <Card className="p-8 text-center">
            <div className={`w-24 h-24 bg-gradient-to-br ${drill.color} rounded-full flex items-center justify-center mx-auto mb-6`}>
              <span className="text-5xl">{drill.icon}</span>
            </div>
            
            <h2 className="text-3xl font-bold mb-4">{drill.title}</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              {drill.description}
            </p>
            
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              <div className="text-center">
                <Target className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                <div className="font-semibold">Interactive Scenarios</div>
                <div className="text-sm text-muted-foreground">Real-world situations</div>
              </div>
              <div className="text-center">
                <Timer className="w-8 h-8 mx-auto mb-2 text-green-600" />
                <div className="font-semibold">Timed Questions</div>
                <div className="text-sm text-muted-foreground">Test your quick thinking</div>
              </div>
              <div className="text-center">
                <Zap className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                <div className="font-semibold">Instant Feedback</div>
                <div className="text-sm text-muted-foreground">Learn as you practice</div>
              </div>
            </div>
            
            <Button size="lg" onClick={startDrill} className="px-8">
              <Play className="w-5 h-5 mr-2" />
              Start Drill
            </Button>
          </Card>
        ) : (
          /* Question Screen */
          <div className="space-y-6">
            {/* Progress Bar */}
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progress</span>
                <span className="text-sm text-muted-foreground">
                  {Math.round((currentQuestionIndex / drill.questions.length) * 100)}%
                </span>
              </div>
              <Progress value={(currentQuestionIndex / drill.questions.length) * 100} className="h-2" />
            </Card>

            {/* Timer */}
            <Card className="p-4">
              <div className="flex items-center justify-center gap-4">
                <Timer className={`w-6 h-6 ${timeLeft <= 5 ? 'text-red-500 animate-pulse' : 'text-blue-500'}`} />
                <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-500' : 'text-blue-600'}`}>
                  {timeLeft}s
                </div>
                {isActive ? (
                  <Pause className="w-6 h-6 text-muted-foreground" />
                ) : (
                  <Play className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
            </Card>

            {/* Question */}
            <Card className="p-8">
              <div className="mb-6">
                <Badge variant="outline" className="mb-4">
                  Scenario {currentQuestionIndex + 1}
                </Badge>
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg mb-6">
                  <p className="text-blue-800 dark:text-blue-200 font-medium">
                    {currentQuestion?.scenario}
                  </p>
                </div>
                <h3 className="text-xl font-semibold mb-6">
                  {currentQuestion?.question}
                </h3>
              </div>

              <div className="grid gap-3 mb-6">
                {currentQuestion?.options.map((option, index) => (
                  <Button
                    key={index}
                    variant={
                      selectedAnswer === index
                        ? showExplanation
                          ? index === currentQuestion.correctAnswer
                            ? 'default'
                            : 'destructive'
                          : 'default'
                        : 'outline'
                    }
                    className={`p-4 h-auto text-left justify-start ${
                      showExplanation && index === currentQuestion.correctAnswer
                        ? 'bg-green-100 border-green-500 text-green-800 dark:bg-green-900/20 dark:text-green-200'
                        : ''
                    }`}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={selectedAnswer !== null}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-bold">
                        {String.fromCharCode(65 + index)}
                      </div>
                      <span>{option}</span>
                      {showExplanation && index === currentQuestion.correctAnswer && (
                        <CheckCircle className="w-5 h-5 ml-auto text-green-600" />
                      )}
                      {showExplanation && selectedAnswer === index && index !== currentQuestion.correctAnswer && (
                        <XCircle className="w-5 h-5 ml-auto text-red-600" />
                      )}
                    </div>
                  </Button>
                ))}
              </div>

              {showExplanation && (
                <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg mb-6 animate-fade-in">
                  <h4 className="font-semibold mb-2 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-blue-600" />
                    Explanation
                  </h4>
                  <p className="text-muted-foreground">{currentQuestion?.explanation}</p>
                </div>
              )}

              {showExplanation && (
                <div className="flex justify-end">
                  <Button onClick={nextQuestion}>
                    {currentQuestionIndex < drill.questions.length - 1 ? 'Next Question' : 'Finish Drill'}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}