import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { CreateSet } from './components/CreateSet';
import { StudySetView } from './components/StudySetView';
import { StudySet, ViewState, CreateSetFormData, Folder } from './types';
import { v4 as uuidv4 } from 'uuid';
import { Download, Upload, X, Database, AlertTriangle, CheckCircle, Loader2, FileJson, ArrowRight } from 'lucide-react';

// Mock data for initial load if storage is empty
const MOCK_SETS: StudySet[] = [
  {
    id: '1',
    title: 'Capital Cities of Europe',
    description: 'Geography basics for grade 10',
    createdAt: Date.now(),
    cards: [
      { id: '1', term: 'France', definition: 'Paris', starred: false },
      { id: '2', term: 'Germany', definition: 'Berlin', starred: true },
      { id: '3', term: 'Spain', definition: 'Madrid', starred: false },
      { id: '4', term: 'Italy', definition: 'Rome', starred: false },
      { id: '5', term: 'United Kingdom', definition: 'London', starred: false },
    ]
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('dashboard');
  
  // Data State
  const [sets, setSets] = useState<StudySet[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  
  // Navigation State
  const [activeSet, setActiveSet] = useState<StudySet | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  
  // UI State
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [restoreData, setRestoreData] = useState<{sets: number, folders: number, data: any} | null>(null);

  // Initialize from LocalStorage
  useEffect(() => {
    const savedSets = localStorage.getItem('flashgenius_sets');
    const savedFolders = localStorage.getItem('flashgenius_folders');
    const savedDarkMode = localStorage.getItem('flashgenius_darkmode');

    if (savedSets) {
      try {
        setSets(JSON.parse(savedSets));
      } catch (e) { console.error("Failed to parse sets", e); setSets(MOCK_SETS); }
    } else {
      setSets(MOCK_SETS);
    }

    if (savedFolders) {
      try {
        setFolders(JSON.parse(savedFolders));
      } catch (e) { console.error("Failed to parse folders", e); }
    }

    if (savedDarkMode === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem('flashgenius_sets', JSON.stringify(sets));
  }, [sets]);

  useEffect(() => {
    localStorage.setItem('flashgenius_folders', JSON.stringify(folders));
  }, [folders]);

  useEffect(() => {
    localStorage.setItem('flashgenius_darkmode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handlers

  const handleCreateSet = (data: CreateSetFormData) => {
    const newSet: StudySet = {
      id: uuidv4(),
      ...data,
      createdAt: Date.now(),
      cards: data.cards.map(c => ({ ...c, id: uuidv4() })),
      folderId: currentFolderId || undefined
    };
    setSets(prev => [newSet, ...prev]);
    setView('dashboard');
  };

  const handleCreateFolder = (name: string, description: string) => {
    const newFolder: Folder = {
      id: uuidv4(),
      name,
      description,
      createdAt: Date.now()
    };
    setFolders(prev => [...prev, newFolder]);
  };

  const handleMoveSet = (setId: string, folderId: string | null) => {
    setSets(prev => prev.map(s => s.id === setId ? { ...s, folderId: folderId || undefined } : s));
  };

  const handleSetClick = (set: StudySet) => {
    setActiveSet(set);
    setView('study');
  };

  const handleToggleStar = (cardId: string) => {
    if (!activeSet) return;
    
    const updatedSet = {
      ...activeSet,
      cards: activeSet.cards.map(c => 
        c.id === cardId ? { ...c, starred: !c.starred } : c
      )
    };
    
    setActiveSet(updatedSet);
    setSets(prev => prev.map(s => s.id === activeSet.id ? updatedSet : s));
  };

  // Backup & Restore Logic
  const handleBackup = () => {
    const data = {
      version: 1,
      timestamp: Date.now(),
      sets,
      folders
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flashgenius_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingFile(true);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = (event.target?.result as string).trim();
        const data = JSON.parse(text);
        
        if (!data.sets && !Array.isArray(data)) {
           throw new Error("Invalid format");
        }

        // Support both full backup object and simple array of sets
        const setsToRestore = Array.isArray(data) ? data : (data.sets || []);
        const foldersToRestore = data.folders || [];

        // Show confirmation modal instead of immediate restore
        setRestoreData({
            sets: setsToRestore.length,
            folders: foldersToRestore.length,
            data: data
        });
      } catch (error) {
        alert('Invalid backup file format');
        console.error(error);
      } finally {
        setIsProcessingFile(false);
      }
    };
    reader.readAsText(file);
  };

  const confirmRestore = () => {
     if (!restoreData) return;
     
     const data = restoreData.data;
     const setsToRestore = Array.isArray(data) ? data : (data.sets || []);
     const foldersToRestore = data.folders || [];
     
     setSets(setsToRestore);
     setFolders(foldersToRestore);
     setRestoreData(null);
     setShowSettingsModal(false);
     setView('dashboard');
     alert("Data restored successfully!");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Header 
        onHomeClick={() => {
          setView('dashboard');
          setActiveSet(null);
          setCurrentFolderId(null);
        }}
        onCreateClick={() => setView('create')}
        onSettingsClick={() => setShowSettingsModal(true)}
        darkMode={darkMode}
        toggleDarkMode={() => setDarkMode(!darkMode)}
      />

      <main className="transition-opacity duration-300 ease-in-out">
        {view === 'dashboard' && (
          <Dashboard 
            sets={sets}
            folders={folders}
            currentFolder={folders.find(f => f.id === currentFolderId) || null}
            onCreateClick={() => setView('create')}
            onSetClick={handleSetClick}
            onFolderClick={setCurrentFolderId}
            onCreateFolder={handleCreateFolder}
            onMoveSet={handleMoveSet}
          />
        )}

        {view === 'create' && (
          <CreateSet 
            onSave={handleCreateSet}
            onCancel={() => setView('dashboard')}
          />
        )}

        {view === 'study' && activeSet && (
          <StudySetView 
            set={activeSet}
            onBack={() => setView('dashboard')}
            onToggleStar={handleToggleStar}
          />
        )}
      </main>

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full p-6 border border-gray-200 dark:border-gray-700">
             <div className="flex justify-between items-center mb-6">
               <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                 <Database className="w-5 h-5" /> Data Management
               </h2>
               <button onClick={() => setShowSettingsModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                 <X className="w-5 h-5" />
               </button>
             </div>

             <div className="space-y-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-750 rounded-xl border border-gray-100 dark:border-gray-700">
                   <h3 className="font-medium text-gray-900 dark:text-white mb-1">Backup Data</h3>
                   <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Download a copy of your flashcards and folders.</p>
                   <button 
                     onClick={handleBackup}
                     className="w-full flex items-center justify-center gap-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                   >
                     <Download className="w-4 h-4" /> Export JSON
                   </button>
                </div>

                <div className="p-4 bg-gray-50 dark:bg-gray-750 rounded-xl border border-gray-100 dark:border-gray-700">
                   <h3 className="font-medium text-gray-900 dark:text-white mb-1">Restore Data</h3>
                   <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Import a previously saved backup file.</p>
                   
                   <div className="relative">
                     <input 
                       type="file"
                       id="restore-file"
                       accept=".json"
                       className="hidden"
                       onClick={(e) => (e.target as HTMLInputElement).value = ''} 
                       onChange={handleFileSelect}
                     />
                     <label 
                       htmlFor="restore-file"
                       className={`w-full flex items-center justify-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors cursor-pointer ${isProcessingFile ? 'opacity-70 cursor-wait' : ''}`}
                     >
                       {isProcessingFile ? (
                         <>
                           <Loader2 className="w-4 h-4 animate-spin" /> Reading file...
                         </>
                       ) : (
                         <>
                           <Upload className="w-4 h-4" /> Restore from Backup
                         </>
                       )}
                     </label>
                   </div>
                </div>

                <div className="pt-4 text-center">
                    <p className="text-xs text-gray-400">Version 1.0.0</p>
                </div>
             </div>
          </div>
        </div>
      )}

      {/* Restore Confirmation Modal */}
      {restoreData && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
           <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-sm w-full p-6 border border-gray-200 dark:border-gray-700 animate-scale-up">
              <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-4 mx-auto">
                 <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-500" />
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 dark:text-white text-center mb-2">Replace existing data?</h3>
              
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 mb-6 text-sm">
                 <p className="text-gray-600 dark:text-gray-300 mb-2 text-center">Found in backup:</p>
                 <div className="flex justify-center gap-4">
                    <div className="flex flex-col items-center">
                       <span className="font-bold text-lg text-gray-900 dark:text-white">{restoreData.sets}</span>
                       <span className="text-xs text-gray-500 uppercase">Sets</span>
                    </div>
                    <div className="w-px bg-gray-300 dark:bg-gray-600"></div>
                    <div className="flex flex-col items-center">
                       <span className="font-bold text-lg text-gray-900 dark:text-white">{restoreData.folders}</span>
                       <span className="text-xs text-gray-500 uppercase">Folders</span>
                    </div>
                 </div>
              </div>

              <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
                 This will <strong>overwrite</strong> your current library. This action cannot be undone.
              </p>

              <div className="flex gap-3">
                 <button 
                   onClick={() => { setRestoreData(null); setIsProcessingFile(false); }}
                   className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                 >
                   Cancel
                 </button>
                 <button 
                   onClick={confirmRestore}
                   className="flex-1 px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                 >
                   Yes, Restore
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;