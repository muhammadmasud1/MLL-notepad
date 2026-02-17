
import React, { useRef, useState } from 'react';
import { Theme, Word } from '../types';
import SearchBar from './SearchBar';
import { exportWordsToPDF } from '../utils/pdfGenerator';
import { extractWordsFromPDF } from '../utils/geminiExtractor';

interface HeaderProps {
  theme: Theme;
  toggleTheme: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  wordsToExport: Word[];
  onAddWord: () => void;
  onImportWords: (words: Word[]) => void;
  onShowNotification: (msg: string) => void;
}

const Header: React.FC<HeaderProps> = ({
  theme,
  toggleTheme,
  searchQuery,
  setSearchQuery,
  wordsToExport,
  onAddWord,
  onImportWords,
  onShowNotification
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  // PDF Extraction Logic
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      onShowNotification('Please upload a PDF file.');
      return;
    }
    setIsExtracting(true);
    onShowNotification('AI is extracting vocabulary...');
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = (reader.result as string).split(',')[1];
        try {
          const extracted = await extractWordsFromPDF(base64);
          const formattedWords = extracted.map(w => ({
            ...w,
            id: crypto.randomUUID(),
            createdAt: Date.now()
          } as Word));
          onImportWords(formattedWords);
          onShowNotification(`Successfully imported ${formattedWords.length} words!`);
        } catch (err) {
          onShowNotification('Extraction failed.');
        } finally {
          setIsExtracting(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setIsExtracting(false);
      onShowNotification('Error reading file.');
    }
  };

  // Backup Data (Export JSON)
  const handleBackup = () => {
    if (wordsToExport.length === 0) {
      onShowNotification('No words to backup.');
      return;
    }
    const dataStr = JSON.stringify(wordsToExport, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `MLL_Note_Backup_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    onShowNotification('Backup downloaded successfully!');
  };

  // Restore Data (Import JSON)
  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          onImportWords(json);
          onShowNotification(`Restored ${json.length} words!`);
        } else {
          onShowNotification('Invalid backup file format.');
        }
      } catch (err) {
        onShowNotification('Error parsing backup file.');
      }
      if (backupInputRef.current) backupInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col space-y-3 md:space-y-0 md:flex-row md:items-center md:justify-between">
          
          <div className="flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-[#C62128] rounded-2xl flex items-center justify-center text-white text-3xl font-chinese shadow-sm">华</div>
              <div className="flex flex-col leading-none">
                <span className="text-2xl font-black text-gray-900 dark:text-white tracking-tighter">MASUD</span>
                <span className="text-[9px] font-bold text-gray-500 dark:text-gray-400 tracking-[0.15em] uppercase">Language Lab</span>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 md:hidden">
              <button onClick={toggleTheme} className="p-2 bg-gray-100 dark:bg-slate-800 rounded-xl transition">
                {theme === 'light' ? <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg> : <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
              </button>
            </div>
          </div>

          <div className="flex-1 md:mx-6">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>

          <div className="flex items-center space-x-2 justify-end">
            <button
              onClick={handleBackup}
              title="Backup Data (Download JSON)"
              className="p-2.5 text-gray-500 hover:text-red-600 dark:text-gray-400 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" /></svg>
            </button>
            
            <input type="file" ref={backupInputRef} onChange={handleRestore} accept=".json" className="hidden" />
            <button
              onClick={() => backupInputRef.current?.click()}
              title="Restore Data (Upload JSON)"
              className="p-2.5 text-gray-500 hover:text-red-600 dark:text-gray-400 transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            </button>

            <div className="h-6 w-[1px] bg-gray-200 dark:bg-slate-700 mx-1 hidden lg:block"></div>

            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="application/pdf" className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isExtracting}
              className="flex items-center space-x-2 px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition disabled:opacity-50"
            >
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              <span className="hidden lg:inline">AI PDF</span>
            </button>

            <button
              onClick={() => exportWordsToPDF(wordsToExport)}
              className="hidden md:flex items-center space-x-2 px-3 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              <span className="hidden lg:inline">Print</span>
            </button>

            <button
              onClick={onAddWord}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg transition-all flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              <span className="hidden xs:inline">Add</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
