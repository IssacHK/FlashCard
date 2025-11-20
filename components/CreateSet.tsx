import React, { useState, useMemo } from 'react';
import { CreateSetFormData } from '../types';
import { generateFlashcardsFromTopic, generateFlashcardsFromText } from '../services/geminiService';
import { Plus, Trash2, Sparkles, Loader2, Save, AlignLeft, FileSpreadsheet, X, ArrowRight } from 'lucide-react';

interface CreateSetProps {
  onSave: (data: CreateSetFormData) => void;
  onCancel: () => void;
}

export const CreateSet: React.FC<CreateSetProps> = ({ onSave, onCancel }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [cards, setCards] = useState<{ term: string; definition: string }[]>([
    { term: '', definition: '' },
    { term: '', definition: '' },
    { term: '', definition: '' }
  ]);
  
  // AI State
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiMode, setAiMode] = useState<'topic' | 'text' | null>(null);
  const [aiInput, setAiInput] = useState('');

  // Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [termSeparator, setTermSeparator] = useState<'tab' | 'comma' | 'custom'>('tab');
  const [cardSeparator, setCardSeparator] = useState<'newline' | 'semicolon' | 'custom'>('newline');
  const [customTermSep, setCustomTermSep] = useState('-');
  const [customCardSep, setCustomCardSep] = useState('\\n\\n');

  const handleCardChange = (index: number, field: 'term' | 'definition', value: string) => {
    const newCards = [...cards];
    newCards[index][field] = value;
    setCards(newCards);
  };

  const addCard = () => {
    setCards([...cards, { term: '', definition: '' }]);
  };

  const removeCard = (index: number) => {
    if (cards.length > 1) {
      setCards(cards.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validCards = cards.filter(c => c.term.trim() || c.definition.trim());
    if (!title.trim() || validCards.length === 0) {
      alert("Please provide a title and at least one card.");
      return;
    }
    // Filter out completely empty cards before saving
    onSave({ title, description, cards: validCards.filter(c => c.term.trim() && c.definition.trim()) });
  };

  const handleGenerate = async () => {
    if (!aiInput.trim()) return;
    setIsGenerating(true);
    try {
        let generatedCards = [];
        if (aiMode === 'topic') {
             generatedCards = await generateFlashcardsFromTopic(aiInput);
        } else {
             generatedCards = await generateFlashcardsFromText(aiInput);
        }
      
      setCards(prev => {
        const filled = prev.filter(c => c.term.trim() !== '' || c.definition.trim() !== '');
        return [...filled, ...generatedCards];
      });
      setAiMode(null);
      setAiInput('');
    } catch (error) {
      alert("Failed to generate cards. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Logic to parse imported text
  const parsedImportCards = useMemo(() => {
    if (!importText.trim()) return [];

    let tSep = '\t';
    if (termSeparator === 'comma') tSep = ',';
    if (termSeparator === 'custom') tSep = customTermSep;

    let cSep = '\n';
    if (cardSeparator === 'semicolon') cSep = ';';
    if (cardSeparator === 'custom') cSep = customCardSep.replace(/\\n/g, '\n'); // Allow user to type \n for newline

    // Split cards
    const rawCards = importText.split(cSep);
    
    return rawCards.map(line => {
      if (!line.trim()) return null;
      const parts = line.split(tSep);
      // If no separator found, put everything in term
      if (parts.length < 2) return { term: parts[0].trim(), definition: '' };
      
      // Join rest parts back in case the separator appears in definition
      const term = parts[0].trim();
      const definition = parts.slice(1).join(tSep).trim();
      
      return { term, definition };
    }).filter(Boolean) as { term: string, definition: string }[];
  }, [importText, termSeparator, cardSeparator, customTermSep, customCardSep]);

  const applyImport = () => {
    setCards(prev => {
       const filled = prev.filter(c => c.term.trim() !== '' || c.definition.trim() !== '');
       return [...filled, ...parsedImportCards];
    });
    setShowImportModal(false);
    setImportText('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create a new study set</h1>
        <button 
          onClick={handleSubmit}
          className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
        >
           <Save className="w-4 h-4" /> Create
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-8 transition-colors">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Biology 101 - Cell Structure"
              className="w-full px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              className="w-full px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all h-24 resize-none"
            />
          </div>
        </div>
      </div>

      {/* Toolbar: AI & Import */}
      <div className="flex flex-wrap gap-3 mb-8">
          <button
            onClick={() => setAiMode('topic')}
            className="flex items-center gap-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-lg border border-purple-100 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors font-medium text-sm"
          >
            <Sparkles className="w-4 h-4" />
            Auto-generate from Topic
          </button>
          <button
            onClick={() => setAiMode('text')}
            className="flex items-center gap-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-lg border border-purple-100 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors font-medium text-sm"
          >
            <AlignLeft className="w-4 h-4" />
            AI Extract from Text
          </button>
          <div className="w-px h-8 bg-gray-300 dark:bg-gray-600 mx-1 self-center hidden sm:block"></div>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium text-sm shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-green-600 dark:text-green-400" />
            Import from Word/Excel/CSV
          </button>
      </div>

      {/* Cards List */}
      <div className="space-y-4">
        {cards.map((card, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 group hover:border-gray-300 dark:hover:border-gray-500 transition-colors">
            <div className="flex justify-between items-center mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">
              <span className="text-sm font-medium text-gray-400">{index + 1}</span>
              <button 
                onClick={() => removeCard(index)}
                className="text-gray-300 hover:text-red-500 transition-colors p-1"
                tabIndex={-1}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1 tracking-wide">Term</label>
                <input
                  type="text"
                  value={card.term}
                  onChange={(e) => handleCardChange(index, 'term', e.target.value)}
                  className="w-full bg-transparent border-b-2 border-gray-200 dark:border-gray-600 focus:border-primary-500 dark:focus:border-primary-400 py-1 outline-none font-medium text-gray-900 dark:text-white transition-colors"
                  placeholder="Enter term"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase mb-1 tracking-wide">Definition</label>
                <input
                  type="text"
                  value={card.definition}
                  onChange={(e) => handleCardChange(index, 'definition', e.target.value)}
                  className="w-full bg-transparent border-b-2 border-gray-200 dark:border-gray-600 focus:border-primary-500 dark:focus:border-primary-400 py-1 outline-none text-gray-900 dark:text-white transition-colors"
                  placeholder="Enter definition"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={addCard}
        className="w-full mt-6 py-8 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl text-gray-500 dark:text-gray-400 font-medium hover:border-primary-400 dark:hover:border-primary-500 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all flex flex-col items-center justify-center gap-2"
      >
        <Plus className="w-6 h-6" />
        <span>Add Card</span>
      </button>

      {/* AI Modal */}
      {aiMode && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up border border-gray-200 dark:border-gray-700">
             <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
                <div className="flex items-center gap-2 mb-1">
                   <Sparkles className="w-5 h-5" />
                   <h3 className="font-bold text-lg">Magic Generator</h3>
                </div>
                <p className="text-purple-100 text-sm">
                    {aiMode === 'topic' ? "Enter a topic and we'll create cards for you." : "Paste your notes and we'll extract terms."}
                </p>
             </div>
             <div className="p-6">
                {aiMode === 'topic' ? (
                     <input
                     type="text"
                     value={aiInput}
                     onChange={(e) => setAiInput(e.target.value)}
                     placeholder="e.g., Photosynthesis, French Revolution..."
                     className="w-full px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg mb-4 focus:ring-2 focus:ring-purple-500 outline-none"
                     autoFocus
                   />
                ) : (
                    <textarea
                     value={aiInput}
                     onChange={(e) => setAiInput(e.target.value)}
                     placeholder="Paste text here..."
                     className="w-full px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg mb-4 focus:ring-2 focus:ring-purple-500 outline-none h-40 resize-none"
                     autoFocus
                   />
                )}
               
               <div className="flex justify-end gap-3">
                 <button 
                   onClick={() => { setAiMode(null); setAiInput(''); }}
                   className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                   disabled={isGenerating}
                 >
                   Cancel
                 </button>
                 <button 
                   onClick={handleGenerate}
                   disabled={isGenerating || !aiInput.trim()}
                   className="bg-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-purple-700 disabled:opacity-70 transition-colors flex items-center gap-2"
                 >
                   {isGenerating ? (
                     <>
                       <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                     </>
                   ) : (
                     "Generate"
                   )}
                 </button>
               </div>
             </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-gray-900/95 z-50 flex flex-col p-4 overflow-hidden">
          <div className="w-full max-w-6xl mx-auto flex flex-col h-full">
            {/* Import Header */}
            <div className="flex justify-between items-center mb-6 text-white shrink-0">
              <div>
                <h2 className="text-xl font-bold">Import your data</h2>
                <p className="text-gray-400 text-sm">Copy and Paste your data here (from Word, Excel, Google Docs, etc.)</p>
              </div>
              <button 
                onClick={() => setShowImportModal(false)} 
                className="p-2 hover:bg-gray-800 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Main Import Area */}
            <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
               {/* Left: Input */}
               <div className="flex-1 flex flex-col gap-4">
                  <textarea
                    className="flex-1 w-full bg-gray-800 border border-gray-700 rounded-lg p-4 text-gray-100 font-mono text-sm resize-none focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
                    placeholder={`Word 1\tDefinition 1\nWord 2\tDefinition 2\nWord 3\tDefinition 3`}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                  />
                  
                  {/* Settings */}
                  <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 shrink-0">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                           <label className="block text-xs font-bold text-gray-400 uppercase mb-3">Between Term and Definition</label>
                           <div className="space-y-2">
                              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                                 <input type="radio" name="termSep" checked={termSeparator === 'tab'} onChange={() => setTermSeparator('tab')} className="text-primary-600 focus:ring-primary-500 bg-gray-700 border-gray-600" />
                                 <span>Tab</span>
                              </label>
                              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                                 <input type="radio" name="termSep" checked={termSeparator === 'comma'} onChange={() => setTermSeparator('comma')} className="text-primary-600 focus:ring-primary-500 bg-gray-700 border-gray-600" />
                                 <span>Comma</span>
                              </label>
                              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                                 <input type="radio" name="termSep" checked={termSeparator === 'custom'} onChange={() => setTermSeparator('custom')} className="text-primary-600 focus:ring-primary-500 bg-gray-700 border-gray-600" />
                                 <span>Custom</span>
                                 {termSeparator === 'custom' && (
                                   <input 
                                     type="text" 
                                     value={customTermSep} 
                                     onChange={e => setCustomTermSep(e.target.value)} 
                                     className="ml-2 w-16 bg-gray-900 text-white border border-gray-600 rounded px-2 py-0.5 text-sm" 
                                   />
                                 )}
                              </label>
                           </div>
                        </div>

                        <div>
                           <label className="block text-xs font-bold text-gray-400 uppercase mb-3">Between Cards</label>
                           <div className="space-y-2">
                              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                                 <input type="radio" name="cardSep" checked={cardSeparator === 'newline'} onChange={() => setCardSeparator('newline')} className="text-primary-600 focus:ring-primary-500 bg-gray-700 border-gray-600" />
                                 <span>New Line</span>
                              </label>
                              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                                 <input type="radio" name="cardSep" checked={cardSeparator === 'semicolon'} onChange={() => setCardSeparator('semicolon')} className="text-primary-600 focus:ring-primary-500 bg-gray-700 border-gray-600" />
                                 <span>Semicolon</span>
                              </label>
                              <label className="flex items-center gap-2 text-gray-300 cursor-pointer">
                                 <input type="radio" name="cardSep" checked={cardSeparator === 'custom'} onChange={() => setCardSeparator('custom')} className="text-primary-600 focus:ring-primary-500 bg-gray-700 border-gray-600" />
                                 <span>Custom</span>
                                 {cardSeparator === 'custom' && (
                                   <input 
                                     type="text" 
                                     value={customCardSep} 
                                     onChange={e => setCustomCardSep(e.target.value)} 
                                     className="ml-2 w-16 bg-gray-900 text-white border border-gray-600 rounded px-2 py-0.5 text-sm"
                                     placeholder="\n\n" 
                                   />
                                 )}
                              </label>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Right: Preview */}
               <div className="flex-1 flex flex-col bg-gray-800 rounded-lg border border-gray-700 overflow-hidden min-h-[300px] lg:min-h-0">
                  <div className="p-3 bg-gray-900/50 border-b border-gray-700">
                     <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wide">
                        Preview <span className="text-gray-500 font-normal ml-2">{parsedImportCards.length} cards</span>
                     </h3>
                  </div>
                  <div className="overflow-y-auto p-4 space-y-3 flex-1 custom-scrollbar">
                     {parsedImportCards.length === 0 ? (
                        <div className="text-center text-gray-500 py-10">
                           Nothing to preview yet. Start typing or pasting on the left.
                        </div>
                     ) : (
                        parsedImportCards.map((c, i) => (
                           <div key={i} className="flex gap-4 p-3 bg-gray-700/50 rounded border border-gray-600/50">
                              <div className="flex-1 min-w-0">
                                 <div className="text-xs text-gray-500 mb-1 uppercase">Term</div>
                                 <div className="text-gray-200 text-sm truncate" title={c.term}>{c.term}</div>
                              </div>
                              <div className="flex-1 min-w-0 border-l border-gray-600/50 pl-4">
                                 <div className="text-xs text-gray-500 mb-1 uppercase">Definition</div>
                                 <div className="text-gray-200 text-sm truncate" title={c.definition}>{c.definition}</div>
                              </div>
                           </div>
                        ))
                     )}
                  </div>
               </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex justify-end gap-3 shrink-0">
               <button 
                 onClick={() => setShowImportModal(false)}
                 className="px-6 py-2 text-gray-300 hover:bg-gray-800 rounded-lg transition-colors font-medium"
               >
                 Cancel Import
               </button>
               <button 
                 onClick={applyImport}
                 disabled={parsedImportCards.length === 0}
                 className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-primary-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
               >
                 Import {parsedImportCards.length > 0 && `(${parsedImportCards.length})`}
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};