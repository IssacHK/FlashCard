import React, { useState } from 'react';
import { StudySet } from '../types';
import { FlashcardViewer } from './FlashcardViewer';
import { QuizMode } from './QuizMode';
import { ArrowLeft, ArrowRight, Layers, BrainCircuit, RotateCcw, Volume2, Star, Pencil, ChevronDown, ChevronUp } from 'lucide-react';

interface StudySetViewProps {
  set: StudySet;
  onBack: () => void;
  onToggleStar: (cardId: string) => void;
}

export const StudySetView: React.FC<StudySetViewProps> = ({ set, onBack, onToggleStar }) => {
  const [mode, setMode] = useState<'cards' | 'quiz'>('cards');
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const nextCard = () => {
    if (currentCardIndex < set.cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev + 1), 150);
    }
  };

  const prevCard = () => {
    if (currentCardIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev - 1), 150);
    }
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const starredCount = set.cards.filter(c => c.starred).length;
  const notStarredCount = set.cards.length - starredCount;

  return (
    <div className="max-w-4xl mx-auto px-4 pb-20 pt-6">
      <button 
        onClick={onBack}
        className="mb-6 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white flex items-center gap-1 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{set.title}</h1>
        <p className="text-gray-500 dark:text-gray-400">{set.description}</p>
        <div className="flex gap-4 mt-3">
             <div className="flex items-center gap-2">
                <span className="bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 text-xs font-bold px-2.5 py-1 rounded-md">
                    {set.cards.length} Terms
                </span>
             </div>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="flex gap-4 mb-8 border-b border-gray-200 dark:border-gray-700 pb-1">
        <button
          onClick={() => setMode('cards')}
          className={`pb-3 px-2 flex items-center gap-2 font-medium text-sm transition-colors relative ${
            mode === 'cards' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          <Layers className="w-4 h-4" />
          Flashcards
          {mode === 'cards' && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 dark:bg-primary-400 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setMode('quiz')}
          className={`pb-3 px-2 flex items-center gap-2 font-medium text-sm transition-colors relative ${
            mode === 'quiz' ? 'text-primary-600 dark:text-primary-400' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          <BrainCircuit className="w-4 h-4" />
          Learn Mode
          {mode === 'quiz' && (
            <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 dark:bg-primary-400 rounded-t-full" />
          )}
        </button>
      </div>

      {mode === 'cards' ? (
        <>
            <div className="flex flex-col items-center mb-16">
            <FlashcardViewer 
                card={set.cards[currentCardIndex]}
                isFlipped={isFlipped}
                onFlip={() => setIsFlipped(!isFlipped)}
                onToggleStar={() => onToggleStar(set.cards[currentCardIndex].id)}
            />

            <div className="flex items-center gap-6 mt-8">
                <button 
                onClick={prevCard}
                disabled={currentCardIndex === 0}
                className="p-4 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                <ArrowLeft className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </button>
                
                <span className="text-gray-500 dark:text-gray-400 font-medium tabular-nums">
                {currentCardIndex + 1} / {set.cards.length}
                </span>

                <button 
                onClick={nextCard}
                disabled={currentCardIndex === set.cards.length - 1}
                className="p-4 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                <ArrowRight className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </button>
            </div>
            
            <button 
                onClick={() => setIsFlipped(!isFlipped)}
                className="mt-4 text-sm text-gray-400 dark:text-gray-500 flex items-center gap-1 hover:text-gray-600 dark:hover:text-gray-300"
            >
                <RotateCcw className="w-3 h-3" /> Space to flip
            </button>
            </div>

            {/* Terms List Section */}
            <div className="mt-12">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Terms in this set ({set.cards.length})</h3>
                </div>

                {starredCount > 0 && (
                    <div className="mb-8">
                         <h4 className="text-sm font-bold text-yellow-600 dark:text-yellow-500 uppercase mb-3 flex items-center gap-2">
                            <Star className="w-4 h-4 fill-yellow-500" /> Still learning ({starredCount})
                         </h4>
                         <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">You've marked these terms to review later. Keep up the good work!</p>
                         <div className="space-y-3">
                            {set.cards.filter(c => c.starred).map((card) => (
                                <div key={card.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row overflow-hidden">
                                    <div className="w-full sm:w-1/3 p-4 sm:p-6 border-b sm:border-b-0 sm:border-r border-gray-200 dark:border-gray-700 border-l-4 border-l-yellow-400 dark:border-l-yellow-500">
                                        <div className="h-full flex items-center justify-between sm:justify-start gap-2">
                                            <span className="text-gray-900 dark:text-gray-100 font-medium">{card.term}</span>
                                            <button onClick={() => speak(card.term)} className="text-gray-400 hover:text-primary-500 p-1">
                                                <Volume2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="w-full sm:w-2/3 p-4 sm:p-6 flex items-center justify-between">
                                        <span className="text-gray-700 dark:text-gray-300">{card.definition}</span>
                                        <div className="flex items-center gap-2 ml-4 shrink-0">
                                            <button onClick={() => onToggleStar(card.id)} className="text-yellow-500 hover:text-yellow-600 p-2">
                                                <Star className="w-5 h-5 fill-yellow-500" />
                                            </button>
                                            <button onClick={() => speak(card.definition)} className="text-gray-400 hover:text-primary-500 p-2">
                                                <Volume2 className="w-5 h-5" />
                                            </button>
                                            <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-2">
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                         </div>
                    </div>
                )}

                <div className="space-y-3">
                    {starredCount > 0 && (
                         <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase mb-3 mt-8">
                            All Terms
                         </h4>
                    )}
                    {set.cards.map((card) => (
                        <div key={card.id} className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row overflow-hidden ${card.starred ? 'opacity-60 hover:opacity-100 transition-opacity' : ''}`}>
                            <div className="w-full sm:w-1/3 p-4 sm:p-6 border-b sm:border-b-0 sm:border-r border-gray-200 dark:border-gray-700 border-l-4 border-l-gray-300 dark:border-l-gray-600">
                                <div className="h-full flex items-center justify-between sm:justify-start gap-2">
                                    <span className="text-gray-900 dark:text-gray-100 font-medium">{card.term}</span>
                                    <button onClick={() => speak(card.term)} className="text-gray-400 hover:text-primary-500 p-1">
                                        <Volume2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <div className="w-full sm:w-2/3 p-4 sm:p-6 flex items-center justify-between">
                                <span className="text-gray-700 dark:text-gray-300">{card.definition}</span>
                                <div className="flex items-center gap-2 ml-4 shrink-0">
                                    <button onClick={() => onToggleStar(card.id)} className={`p-2 transition-colors ${card.starred ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-500'}`}>
                                        <Star className={`w-5 h-5 ${card.starred ? 'fill-yellow-500' : ''}`} />
                                    </button>
                                    <button onClick={() => speak(card.definition)} className="text-gray-400 hover:text-primary-500 p-2">
                                        <Volume2 className="w-5 h-5" />
                                    </button>
                                    <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-2">
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
      ) : (
        <QuizMode cards={set.cards} onExit={() => setMode('cards')} />
      )}
    </div>
  );
};