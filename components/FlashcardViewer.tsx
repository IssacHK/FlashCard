import React, { useState, useEffect } from 'react';
import { Flashcard } from '../types';
import { Volume2, Star } from 'lucide-react';

interface FlashcardViewerProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
  onToggleStar?: () => void;
}

export const FlashcardViewer: React.FC<FlashcardViewerProps> = ({ card, isFlipped, onFlip, onToggleStar }) => {
  
  const speak = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop previous
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleStarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleStar?.();
  };

  return (
    <div 
      className="w-full h-80 sm:h-96 perspective-1000 cursor-pointer group"
      onClick={onFlip}
    >
      <div 
        className={`relative w-full h-full transition-transform duration-500 transform-style-3d shadow-xl rounded-2xl ${
          isFlipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Front */}
        <div className="absolute w-full h-full backface-hidden bg-white dark:bg-gray-800 rounded-2xl flex flex-col items-center justify-center p-8 border-2 border-gray-100 dark:border-gray-700 text-center transition-colors">
           
           {/* Top Controls */}
           <div className="absolute top-4 right-4 flex gap-2 z-10">
              <button 
                onClick={(e) => speak(e, card.term)}
                className="p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-primary-600 dark:hover:text-primary-400 transition-all"
                title="Listen"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <button 
                onClick={handleStarClick}
                className={`p-2 rounded-full transition-all ${
                  card.starred 
                    ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' 
                    : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-yellow-500'
                }`}
                title={card.starred ? "Unstar" : "Star"}
              >
                <Star className={`w-5 h-5 ${card.starred ? 'fill-yellow-500' : ''}`} />
              </button>
           </div>

           <span className="absolute top-4 left-4 text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Term</span>
           <p className="text-2xl sm:text-3xl font-medium text-gray-800 dark:text-gray-100">{card.term}</p>
           <p className="absolute bottom-6 text-sm text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">Click to flip</p>
        </div>

        {/* Back */}
        <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-indigo-50 dark:bg-indigo-900/30 rounded-2xl flex flex-col items-center justify-center p-8 border-2 border-indigo-100 dark:border-indigo-900/50 text-center transition-colors">
           
           {/* Top Controls */}
           <div className="absolute top-4 right-4 flex gap-2 z-10">
              <button 
                onClick={(e) => speak(e, card.definition)}
                className="p-2 rounded-full text-indigo-300 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 hover:text-indigo-600 dark:hover:text-indigo-200 transition-all"
                title="Listen"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <button 
                onClick={handleStarClick}
                className={`p-2 rounded-full transition-all ${
                  card.starred 
                    ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' 
                    : 'text-indigo-300 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900 hover:text-yellow-500'
                }`}
                title={card.starred ? "Unstar" : "Star"}
              >
                <Star className={`w-5 h-5 ${card.starred ? 'fill-yellow-500' : ''}`} />
              </button>
           </div>

           <span className="absolute top-4 left-4 text-xs font-semibold text-indigo-400 dark:text-indigo-300 uppercase tracking-wider">Definition</span>
           <p className="text-lg sm:text-xl text-gray-700 dark:text-gray-200 leading-relaxed">{card.definition}</p>
        </div>
      </div>
    </div>
  );
};