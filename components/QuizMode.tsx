import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Flashcard } from '../types';
import { CheckCircle, XCircle, RotateCcw, Trophy, Type, MousePointer2, ArrowRight, ArrowRightLeft, CheckSquare, AlertCircle } from 'lucide-react';

interface QuizModeProps {
  cards: Flashcard[];
  onExit: () => void;
}

type QuizType = 'multiple-choice' | 'written';
type AnswerSide = 'term' | 'definition';

export const QuizMode: React.FC<QuizModeProps> = ({ cards, onExit }) => {
  // We use activeCards to determine which cards are currently being quizzed.
  // Initially, it's all cards. If "Review Mistakes" is clicked, it becomes the subset.
  const [activeCards, setActiveCards] = useState<Flashcard[]>(cards);
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  
  // Track incorrect answers to allow retrying them
  const [incorrectIds, setIncorrectIds] = useState<Set<string>>(new Set());
  
  // Configuration
  const [quizType, setQuizType] = useState<QuizType>('written');
  const [answerSide, setAnswerSide] = useState<AnswerSide>('term');
  
  // State for answering
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null); // For MC
  const [typedAnswer, setTypedAnswer] = useState(''); // For Written
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [wasOverridden, setWasOverridden] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // Reset state when card list changes (e.g. initial load)
  useEffect(() => {
    setActiveCards(cards);
    setIncorrectIds(new Set());
    setCurrentIndex(0);
    setScore(0);
    setIsComplete(false);
  }, [cards]);

  // Reset per question
  useEffect(() => {
    setSelectedAnswer(null);
    setTypedAnswer('');
    setIsCorrect(null);
    setShowFeedback(false);
    setWasOverridden(false);
    
    if (quizType === 'written' && !isComplete) {
      // Small delay to ensure render allows focus
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [currentIndex, quizType, isComplete, activeCards]);

  const currentCard = activeCards[currentIndex];

  const questionText = useMemo(() => {
    if (!currentCard) return '';
    return answerSide === 'term' ? currentCard.definition : currentCard.term;
  }, [currentCard, answerSide]);

  const correctAnswerText = useMemo(() => {
    if (!currentCard) return '';
    return answerSide === 'term' ? currentCard.term : currentCard.definition;
  }, [currentCard, answerSide]);

  const options = useMemo(() => {
    if (isComplete || !currentCard || quizType === 'written') return [];
    
    // Determine distractors from the FULL original deck (props.cards)
    // This ensures we always have enough distractors even if reviewing a small subset of mistakes.
    const otherCards = cards.filter(c => c.id !== currentCard.id);
    const distractors = otherCards.sort(() => 0.5 - Math.random()).slice(0, 3);
    
    const distractorTexts = distractors.map(d => answerSide === 'term' ? d.term : d.definition);
    
    const allOptions = [correctAnswerText, ...distractorTexts];
    return allOptions.sort(() => 0.5 - Math.random());
  }, [currentIndex, cards, activeCards, isComplete, quizType, answerSide, correctAnswerText, currentCard]);

  const handleMCAnswer = (answer: string) => {
    if (showFeedback) return;
    
    setSelectedAnswer(answer);
    const correct = answer === correctAnswerText;
    processAnswer(correct);
  };

  const handleWrittenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showFeedback || !typedAnswer.trim()) return;

    const input = typedAnswer.trim().toLowerCase();
    const target = correctAnswerText.trim().toLowerCase();
    
    // Simple fuzzy check could go here, but direct match for now
    const correct = input === target;
    processAnswer(correct);
  };

  const processAnswer = (correct: boolean) => {
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      setScore(s => s + 1);
      // If it was previously marked wrong in this session (unlikely in linear flow but good for safety), remove it
      setIncorrectIds(prev => {
        const next = new Set(prev);
        next.delete(currentCard.id);
        return next;
      });
      setTimeout(() => {
        nextQuestion();
      }, 1500);
    } else {
      // Mark as incorrect
      setIncorrectIds(prev => new Set(prev).add(currentCard.id));
    }
  };

  // Logic for "Override: I was correct"
  const handleOverride = () => {
    if (isCorrect) return; // Already correct
    
    setWasOverridden(true);
    setIsCorrect(true);
    setScore(s => s + 1);
    
    // Remove from incorrect list since user overrode it
    setIncorrectIds(prev => {
      const next = new Set(prev);
      next.delete(currentCard.id);
      return next;
    });
    
    // We don't auto-advance immediately to let user see the feedback change
  };

  const nextQuestion = () => {
    if (currentIndex < activeCards.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsComplete(true);
    }
  };

  const restartFull = () => {
    setActiveCards(cards); // Reset to full original deck
    setIncorrectIds(new Set());
    resetSession();
  };

  const restartMistakes = () => {
    // Filter the original full deck to get the card objects that match the incorrect IDs
    const missedCards = cards.filter(c => incorrectIds.has(c.id));
    setActiveCards(missedCards);
    setIncorrectIds(new Set()); // Reset tracking for the new round
    resetSession();
  };

  const resetSession = () => {
    setCurrentIndex(0);
    setScore(0);
    setIsComplete(false);
    setSelectedAnswer(null);
    setTypedAnswer('');
    setIsCorrect(null);
    setShowFeedback(false);
  };

  // Helper to render diff of user input vs expected
  const renderTextDiff = () => {
    const inputChars = typedAnswer.split('');
    const targetChars = correctAnswerText.toLowerCase().split('');
    
    return (
      <div className="text-lg font-medium break-words">
        {inputChars.map((char, idx) => {
          const isMatch = targetChars[idx] && char.toLowerCase() === targetChars[idx];
          return (
            <span 
              key={idx} 
              className={`${
                isMatch 
                  ? 'text-gray-700 dark:text-gray-300' 
                  : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 decoration-red-400 underline decoration-2 decoration-wavy px-0.5 rounded'
              }`}
            >
              {char}
            </span>
          );
        })}
      </div>
    );
  };

  if (isComplete) {
    const percentage = Math.round((score / activeCards.length) * 100);
    const hasMistakes = incorrectIds.size > 0;

    return (
      <div className="flex flex-col items-center justify-center py-12 animate-fade-in">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg text-center max-w-md w-full border border-gray-100 dark:border-gray-700 transition-colors">
          <div className={`p-4 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6 ${percentage === 100 ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-primary-100 dark:bg-primary-900/30'}`}>
            {percentage === 100 ? (
               <Trophy className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
            ) : (
               <CheckCircle className="w-10 h-10 text-primary-600 dark:text-primary-400" />
            )}
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {percentage === 100 ? "Perfect Score!" : "Quiz Complete!"}
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">You scored {score} out of {activeCards.length}</p>
          
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 mb-8 overflow-hidden">
            <div 
              className={`h-4 rounded-full transition-all duration-1000 ${percentage === 100 ? 'bg-yellow-500' : 'bg-primary-600'}`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>

          <div className="flex flex-col gap-3">
            {hasMistakes && (
              <button 
                onClick={restartMistakes}
                className="w-full px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <AlertCircle className="w-4 h-4" />
                Review {incorrectIds.size} Mistakes
              </button>
            )}

            <div className="flex gap-3">
              <button 
                onClick={onExit}
                className="flex-1 px-6 py-3 text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors border border-gray-200 dark:border-gray-700"
              >
                Back to Set
              </button>
              <button 
                onClick={restartFull}
                className="flex-1 px-6 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                Restart Full
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header: Settings & Progress */}
      <div className="mb-6 flex flex-col gap-4">
        
        {/* Settings Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-gray-800 p-2 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
           {/* Mode Toggle */}
           <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
              <button
                onClick={() => setQuizType('multiple-choice')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all ${
                  quizType === 'multiple-choice' 
                    ? 'bg-white dark:bg-gray-600 text-primary-700 dark:text-white shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <MousePointer2 className="w-4 h-4" />
                Choice
              </button>
              <button
                onClick={() => setQuizType('written')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-all ${
                  quizType === 'written' 
                    ? 'bg-white dark:bg-gray-600 text-primary-700 dark:text-white shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
              >
                <Type className="w-4 h-4" />
                Written
              </button>
           </div>

           {/* Answer Side Toggle */}
           <button
              onClick={() => setAnswerSide(prev => prev === 'term' ? 'definition' : 'term')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-600"
           >
              <ArrowRightLeft className="w-4 h-4 text-primary-600 dark:text-primary-400" />
              <span>Answer with: <strong>{answerSide === 'term' ? 'Term' : 'Definition'}</strong></span>
           </button>
        </div>
        
        <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 font-medium px-1">
             <span>Question {currentIndex + 1} / {activeCards.length}</span>
             <span>{score} Correct</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
           <div 
             className="bg-primary-500 h-full rounded-full transition-all duration-500 ease-out"
             style={{ width: `${((currentIndex) / activeCards.length) * 100}%` }}
           ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-8 mb-6 min-h-[160px] flex flex-col items-center justify-center text-center relative overflow-hidden transition-colors">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary-400 to-primary-600"></div>
        <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4">
          {answerSide === 'term' ? 'Definition' : 'Term'}
        </span>
        <h3 className="text-xl sm:text-2xl font-medium text-gray-900 dark:text-white leading-relaxed max-w-lg break-words">
            {questionText}
        </h3>
      </div>

      {/* Answer Section */}
      <div className="animate-fade-in">
        {quizType === 'multiple-choice' ? (
          <div className="grid grid-cols-1 gap-3">
            {options.map((opt, idx) => {
              const isSelected = selectedAnswer === opt;
              const isActualCorrect = opt === correctAnswerText;
              
              let btnClass = "p-4 rounded-xl text-left border-2 transition-all duration-200 outline-none ";
              
              if (showFeedback) {
                if (isActualCorrect) {
                   btnClass += "bg-green-50 dark:bg-green-900/20 border-green-500 text-green-800 dark:text-green-200";
                } else if (isSelected && !isActualCorrect) {
                   btnClass += "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-800 dark:text-red-200 opacity-50";
                } else {
                   btnClass += "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 opacity-40 text-gray-700 dark:text-gray-300";
                }
              } else {
                btnClass += "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:shadow-sm text-gray-700 dark:text-gray-200";
              }
    
              return (
                <button
                  key={idx}
                  onClick={() => handleMCAnswer(opt)}
                  disabled={showFeedback}
                  className={btnClass}
                >
                  <div className="flex items-center justify-between">
                    <span className="pr-4 font-medium break-words">{opt}</span>
                    {showFeedback && isActualCorrect && <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0" />}
                    {showFeedback && isSelected && !isActualCorrect && <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-6">
            <form onSubmit={handleWrittenSubmit} className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Type the {answerSide === 'term' ? 'Term' : 'Definition'}
              </label>
              <input
                ref={inputRef}
                type="text"
                value={typedAnswer}
                onChange={(e) => setTypedAnswer(e.target.value)}
                disabled={showFeedback}
                className={`w-full px-5 py-4 text-lg border-2 rounded-xl outline-none transition-all shadow-sm ${
                   showFeedback
                     ? isCorrect
                        ? 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-900 dark:text-green-200'
                        : 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-200'
                     : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border-gray-300 dark:border-gray-600 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10'
                }`}
                placeholder={`Type your answer...`}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck="false"
              />
              {!showFeedback && (
                 <div className="absolute right-3 top-[38px]">
                    <button 
                       type="submit"
                       disabled={!typedAnswer.trim()}
                       className="bg-gray-900 dark:bg-gray-600 text-white p-2 rounded-lg hover:bg-gray-700 dark:hover:bg-gray-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                       <ArrowRight className="w-5 h-5" />
                    </button>
                 </div>
              )}
            </form>

            {/* Feedback Area */}
            {showFeedback && (
              <div className={`rounded-xl p-6 border-2 animate-slide-up ${isCorrect ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'}`}>
                <div className="flex items-start gap-4">
                   <div className={`mt-1 p-1.5 rounded-full shrink-0 ${isCorrect ? 'bg-green-200 dark:bg-green-800 text-green-700 dark:text-green-200' : 'bg-red-200 dark:bg-red-800 text-red-700 dark:text-red-200'}`}>
                      {isCorrect ? <CheckCircle className="w-6 h-6" /> : <XCircle className="w-6 h-6" />}
                   </div>
                   <div className="flex-1 min-w-0">
                      <h4 className={`text-lg font-bold mb-1 ${isCorrect ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'}`}>
                         {isCorrect 
                           ? (wasOverridden ? 'Overridden: Marked as Correct' : 'Excellent!') 
                           : 'Needs study'}
                      </h4>
                      
                      {!isCorrect && (
                        <div className="mt-4 space-y-4">
                           {/* Correct Answer Block */}
                           <div className="bg-white/60 dark:bg-black/20 p-3 rounded-lg">
                              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Correct Answer</p>
                              <p className="text-lg text-green-700 dark:text-green-400 font-medium break-words">{correctAnswerText}</p>
                           </div>

                           {/* User Answer with Diff Highlighting */}
                           <div>
                              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">You Said</p>
                              {renderTextDiff()}
                           </div>
                           
                           {/* Override Button */}
                           <button 
                             onClick={handleOverride}
                             className="mt-2 text-sm font-semibold text-gray-500 dark:text-gray-400 underline hover:text-gray-800 dark:hover:text-gray-200 flex items-center gap-1.5 transition-colors"
                           >
                              <CheckSquare className="w-4 h-4" />
                              Override: I was correct
                           </button>
                        </div>
                      )}
                   </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Continue Button */}
      {showFeedback && (
        <button 
          onClick={nextQuestion}
          className="w-full mt-6 bg-gray-900 dark:bg-gray-700 text-white py-4 rounded-xl font-bold text-lg hover:bg-gray-800 dark:hover:bg-gray-600 transition-colors shadow-lg flex items-center justify-center gap-2"
        >
           Continue <ArrowRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};