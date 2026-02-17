
import React, { useState, useMemo, useEffect } from 'react';
import { Word, Theme } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import Header from './components/Header';
import WordForm from './components/WordForm';
import WordCard from './components/WordCard';

const App: React.FC = () => {
  const [words, setWords] = useLocalStorage<Word[]>('mllnote-words', []);
  const [theme, setTheme] = useLocalStorage<Theme>('mllnote-theme', 'light');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingWord, setEditingWord] = useState<Word | undefined>(undefined);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const filteredWords = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return [...words].sort((a, b) => b.createdAt - a.createdAt);
    
    return words.filter(word => {
      const inMain = 
        word.hanzi.includes(query) || 
        word.pinyin.toLowerCase().includes(query) || 
        word.bangla.toLowerCase().includes(query);
      
      const inExamples = word.examples.some(ex => 
        ex.hanzi.includes(query) || 
        ex.pinyin.toLowerCase().includes(query) || 
        ex.bangla.toLowerCase().includes(query)
      );
      
      return inMain || inExamples;
    }).sort((a, b) => b.createdAt - a.createdAt);
  }, [words, searchQuery]);

  const handleSaveWord = (word: Word) => {
    if (editingWord) {
      setWords(prev => prev.map(w => w.id === word.id ? word : w));
      showNotification('Word updated!');
    } else {
      setWords(prev => [word, ...prev]);
      showNotification('Word saved to browser!');
    }
    setIsFormOpen(false);
    setEditingWord(undefined);
  };

  const handleDeleteWord = (id: string) => {
    setWords(prev => prev.filter(w => w.id !== id));
    showNotification('Word deleted.');
  };

  const handleEditClick = (word: Word) => {
    setEditingWord(word);
    setIsFormOpen(true);
  };

  const handleImportWords = (newWords: Word[]) => {
    // Merge new words, avoiding potential ID duplicates if any
    setWords(prev => {
      const existingIds = new Set(prev.map(w => w.id));
      const uniqueNewWords = newWords.filter(w => !existingIds.has(w.id));
      return [...uniqueNewWords, ...prev];
    });
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="min-h-screen pb-20 font-sans bg-gray-50 dark:bg-slate-950 transition-colors duration-200">
      <Header 
        theme={theme}
        toggleTheme={toggleTheme}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        wordsToExport={filteredWords}
        onAddWord={() => { setEditingWord(undefined); setIsFormOpen(true); }}
        onImportWords={handleImportWords}
        onShowNotification={showNotification}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex items-center justify-between mb-8 print:hidden">
          <div className="flex flex-col">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center">
              {searchQuery ? 'Search Results' : 'Vocabulary Bank'}
              <span className="ml-3 px-3 py-1 bg-white dark:bg-slate-800 rounded-full text-sm font-medium shadow-sm text-gray-500 dark:text-gray-400">
                {filteredWords.length} {filteredWords.length === 1 ? 'word' : 'words'}
              </span>
            </h2>
            <div className="flex items-center mt-1 text-[10px] text-gray-400 dark:text-slate-500 font-medium tracking-wide uppercase">
              <svg className="w-3 h-3 mr-1 text-green-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              Auto-saved to Local Storage
            </div>
          </div>
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-sm text-red-600 dark:text-red-400 hover:underline font-medium"
            >
              Clear Search
            </button>
          )}
        </div>

        {filteredWords.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWords.map(word => (
              <WordCard 
                key={word.id} 
                word={word} 
                onDelete={handleDeleteWord} 
                onEdit={handleEditClick} 
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 bg-gray-50 dark:bg-slate-900/50 rounded-3xl border-2 border-dashed border-gray-200 dark:border-slate-800 print:hidden">
            <div className="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 text-gray-400">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No words found</h3>
            <p className="text-gray-500 dark:text-gray-400 text-center max-w-xs px-4">
              {searchQuery ? `Nothing matches "${searchQuery}".` : "Start building your dictionary! Words will be saved locally in this browser."}
            </p>
          </div>
        )}
      </main>

      <button
        onClick={() => { setEditingWord(undefined); setIsFormOpen(true); }}
        className="md:hidden fixed bottom-8 right-6 w-14 h-14 bg-red-600 rounded-full shadow-2xl flex items-center justify-center text-white z-50 hover:scale-110 transition-transform active:scale-95 print:hidden"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
      </button>

      {isFormOpen && (
        <WordForm 
          onSave={handleSaveWord} 
          onClose={() => { setIsFormOpen(false); setEditingWord(undefined); }}
          initialData={editingWord}
        />
      )}

      {notification && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100]">
          <div className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-3 rounded-full shadow-2xl font-bold flex items-center space-x-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
            <span>{notification}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
