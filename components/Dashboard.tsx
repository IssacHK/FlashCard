import React, { useState } from 'react';
import { StudySet, Folder } from '../types';
import { Plus, BookOpen, Clock, Folder as FolderIcon, ChevronRight, Home, FolderPlus, X, PlusCircle, Search } from 'lucide-react';

interface DashboardProps {
  sets: StudySet[];
  folders: Folder[];
  currentFolder: Folder | null;
  onCreateClick: () => void;
  onSetClick: (set: StudySet) => void;
  onFolderClick: (folderId: string | null) => void;
  onCreateFolder: (name: string, description: string) => void;
  onMoveSet: (setId: string, folderId: string | null) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  sets, 
  folders,
  currentFolder,
  onCreateClick, 
  onSetClick,
  onFolderClick,
  onCreateFolder,
  onMoveSet
}) => {
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showAddSetModal, setShowAddSetModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderDesc, setNewFolderDesc] = useState('');

  // Filter Logic
  const isSearching = searchQuery.trim().length > 0;

  const visibleSets = sets.filter(set => {
    if (isSearching) {
      return set.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
             set.description.toLowerCase().includes(searchQuery.toLowerCase());
    }
    if (currentFolder) {
      return set.folderId === currentFolder.id;
    }
    return !set.folderId; // Only show loose sets at root
  });

  const visibleFolders = folders.filter(folder => {
    if (isSearching) {
      return folder.name.toLowerCase().includes(searchQuery.toLowerCase());
    }
    return true; // Show all folders at root if not searching
  });

  // Sets available to be added to this folder (i.e., sets NOT currently in this folder)
  const availableSets = currentFolder 
    ? sets.filter(s => s.folderId !== currentFolder.id) 
    : [];

  const handleCreateFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFolderName.trim()) {
      onCreateFolder(newFolderName, newFolderDesc);
      setNewFolderName('');
      setNewFolderDesc('');
      setShowFolderModal(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Search Bar Area */}
      <div className="mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Breadcrumbs (Hidden when searching) */}
        {!isSearching ? (
          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
            <button 
              onClick={() => onFolderClick(null)}
              className={`flex items-center gap-1 hover:text-primary-600 dark:hover:text-primary-400 transition-colors ${!currentFolder ? 'text-gray-900 dark:text-white font-bold' : ''}`}
            >
              <Home className="w-4 h-4" /> Library
            </button>
            
            {currentFolder && (
              <>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <div className="flex items-center gap-1 text-gray-900 dark:text-white font-bold">
                  <FolderIcon className="w-4 h-4 text-primary-600 dark:text-primary-400 fill-primary-50 dark:fill-primary-900/30" />
                  {currentFolder.name}
                </div>
              </>
            )}
          </div>
        ) : (
           <div className="text-xl font-bold text-gray-900 dark:text-white">
             Search Results
           </div>
        )}

        {/* Search Input */}
        <div className="w-full sm:max-w-md relative group">
           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
             <Search className="h-5 w-5 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
           </div>
           <input
             type="text"
             className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg leading-5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all sm:text-sm shadow-sm"
             placeholder="Search for flashcards or folders..."
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
           />
        </div>
      </div>

      {/* Header Section (Hidden if searching) */}
      {!isSearching && (
        <div className="flex justify-between items-end mb-8">
          <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                {currentFolder ? currentFolder.name : 'Your Library'}
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {currentFolder ? (currentFolder.description || 'Folder contents') : 'Manage your study sets and folders'}
              </p>
          </div>
          
          <div className="flex gap-3">
              {currentFolder && (
                <button 
                  onClick={() => setShowAddSetModal(true)}
                  className="flex items-center gap-2 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors shadow-sm"
                >
                  <PlusCircle className="w-4 h-4" /> Add Set
                </button>
              )}
              {!currentFolder && (
                <button 
                  onClick={() => setShowFolderModal(true)}
                  className="hidden sm:flex items-center gap-2 text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 px-4 py-2 rounded-lg font-medium hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors"
                >
                  <FolderPlus className="w-4 h-4" /> New Folder
                </button>
              )}
          </div>
        </div>
      )}

      {/* Folders Section (Only visible at Root or Search) */}
      {(!currentFolder || isSearching) && visibleFolders.length > 0 && (
        <div className="mb-10">
          <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
            <FolderIcon className="w-3 h-3" /> Folders
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-4">
             {visibleFolders.map(folder => {
                // Count sets in this folder
                const count = sets.filter(s => s.folderId === folder.id).length;
                
                return (
                  <div 
                    key={folder.id}
                    onClick={() => {
                      setSearchQuery('');
                      onFolderClick(folder.id);
                    }}
                    className="group bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 cursor-pointer hover:shadow-md hover:border-primary-300 dark:hover:border-primary-600 transition-all flex items-center gap-4"
                  >
                    <div className="w-10 h-10 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center shrink-0 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 transition-colors">
                       <FolderIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="min-w-0">
                       <h4 className="font-bold text-gray-900 dark:text-white truncate group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">{folder.name}</h4>
                       <p className="text-xs text-gray-500 dark:text-gray-400">{count} sets</p>
                    </div>
                  </div>
                );
             })}
          </div>
        </div>
      )}

      {/* Sets Section */}
      <div>
        {(currentFolder || isSearching) && (
          <h3 className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
             <BookOpen className="w-3 h-3" /> Study Sets
          </h3>
        )}

        {visibleSets.length === 0 && visibleFolders.length === 0 && !currentFolder && !isSearching ? (
          // Empty Root State
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-200 dark:border-gray-700 flex flex-col items-center">
             <div className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
                <BookOpen className="w-8 h-8 text-gray-300 dark:text-gray-500" />
             </div>
             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No study sets yet</h3>
             <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-xs mx-auto">Create your first flashcard set or folder to start learning efficiently.</p>
             <div className="flex gap-3">
               <button 
                 onClick={() => setShowFolderModal(true)}
                 className="bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 px-6 py-3 rounded-full font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors flex items-center gap-2"
               >
                 <FolderPlus className="w-5 h-5" />
                 New Folder
               </button>
               <button 
                 onClick={onCreateClick}
                 className="bg-primary-600 text-white px-6 py-3 rounded-full font-medium hover:bg-primary-700 transition-colors shadow-lg shadow-primary-500/30 flex items-center gap-2"
               >
                 <Plus className="w-5 h-5" />
                 Create Set
               </button>
             </div>
          </div>
        ) : visibleSets.length === 0 && currentFolder && !isSearching ? (
          // Empty Folder State
          <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700">
             <p className="text-gray-500 dark:text-gray-400 mb-4">This folder is empty.</p>
             <div className="flex justify-center gap-3">
                <button 
                   onClick={() => setShowAddSetModal(true)}
                   className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 px-5 py-2.5 rounded-full font-medium hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors shadow-sm flex items-center gap-2"
                >
                   <PlusCircle className="w-4 h-4" />
                   Add existing set
                </button>
                <button 
                   onClick={onCreateClick}
                   className="bg-primary-600 text-white px-5 py-2.5 rounded-full font-medium hover:bg-primary-700 transition-colors shadow-sm flex items-center gap-2"
                 >
                   <Plus className="w-4 h-4" />
                   Create Set Here
                 </button>
             </div>
          </div>
        ) : isSearching && visibleSets.length === 0 && visibleFolders.length === 0 ? (
           // No Search Results
           <div className="text-center py-12">
              <Search className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">No results found</h3>
              <p className="text-gray-500 dark:text-gray-400">We couldn't find any sets or folders matching "{searchQuery}"</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Create New Card (Visual helper) - Hide when searching */}
            {!isSearching && (
              <div 
                 onClick={onCreateClick}
                 className="group cursor-pointer bg-gray-50 dark:bg-gray-800/50 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 flex flex-col items-center justify-center min-h-[160px] hover:border-primary-400 dark:hover:border-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all"
              >
                 <div className="w-10 h-10 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Plus className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                 </div>
                 <span className="font-medium text-gray-600 dark:text-gray-300 group-hover:text-primary-700 dark:group-hover:text-primary-400">
                   {currentFolder ? 'Add Set to Folder' : 'Create New Set'}
                 </span>
              </div>
            )}
  
            {visibleSets.map((set) => (
              <div 
                key={set.id}
                onClick={() => onSetClick(set)}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 cursor-pointer hover:shadow-md hover:border-primary-200 dark:hover:border-primary-800 transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-primary-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 line-clamp-1 group-hover:text-primary-700 dark:group-hover:text-primary-400">{set.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2 h-10">{set.description || "No description"}</p>
                
                <div className="flex items-center gap-4 text-xs text-gray-400 font-medium">
                  <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-md">{set.cards.length} Terms</span>
                  <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(set.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
           <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-scale-up border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
                 <h3 className="text-lg font-bold text-gray-900 dark:text-white">Create New Folder</h3>
                 <button onClick={() => setShowFolderModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                    <X className="w-5 h-5" />
                 </button>
              </div>
              <form onSubmit={handleCreateFolderSubmit} className="p-6">
                 <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Folder Name</label>
                    <input 
                      type="text" 
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="e.g., Mathematics, History..."
                      className="w-full px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none placeholder-gray-400 dark:placeholder-gray-500"
                      autoFocus
                      required
                    />
                 </div>
                 <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description (Optional)</label>
                    <input 
                      type="text" 
                      value={newFolderDesc}
                      onChange={(e) => setNewFolderDesc(e.target.value)}
                      placeholder="What's inside?"
                      className="w-full px-4 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none placeholder-gray-400 dark:placeholder-gray-500"
                    />
                 </div>
                 <div className="flex justify-end gap-3">
                    <button 
                      type="button"
                      onClick={() => setShowFolderModal(false)}
                      className="px-4 py-2 text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      className="bg-primary-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-primary-700 transition-colors shadow-sm"
                      disabled={!newFolderName.trim()}
                    >
                      Create Folder
                    </button>
                 </div>
              </form>
           </div>
        </div>
      )}

      {/* Add Set to Folder Modal */}
      {showAddSetModal && currentFolder && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
           <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-lg w-full overflow-hidden animate-scale-up flex flex-col max-h-[80vh] border border-gray-200 dark:border-gray-700">
              <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700 shrink-0">
                 <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Add Set to "{currentFolder.name}"</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Select existing sets to move to this folder</p>
                 </div>
                 <button onClick={() => setShowAddSetModal(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                    <X className="w-5 h-5" />
                 </button>
              </div>
              
              <div className="overflow-y-auto p-4 flex-1 custom-scrollbar">
                 {availableSets.length === 0 ? (
                   <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                     <BookOpen className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                     <p>No other sets available to add.</p>
                     <p className="text-xs mt-1">Create a new set in the library first.</p>
                   </div>
                 ) : (
                   <div className="space-y-3">
                     {availableSets.map(set => (
                       <div key={set.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-300 dark:hover:border-primary-600 hover:bg-primary-50/50 dark:hover:bg-primary-900/20 transition-all group">
                          <div className="min-w-0 mr-4">
                             <h4 className="font-bold text-gray-900 dark:text-white truncate">{set.title}</h4>
                             <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{set.cards.length} terms • {set.description || "No description"}</p>
                          </div>
                          <button 
                            onClick={() => {
                              onMoveSet(set.id, currentFolder.id);
                              setShowAddSetModal(false);
                            }}
                            className="shrink-0 p-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-full hover:bg-primary-600 hover:text-white hover:border-primary-600 dark:hover:bg-primary-600 dark:hover:text-white dark:hover:border-primary-600 transition-all"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                       </div>
                     ))}
                   </div>
                 )}
              </div>

              <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shrink-0 flex justify-end">
                 <button 
                   onClick={() => setShowAddSetModal(false)}
                   className="px-4 py-2 text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                 >
                   Close
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};