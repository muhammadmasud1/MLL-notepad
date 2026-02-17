
import React, { useState } from 'react';
import { Word } from '../types';

interface WordCardProps {
  word: Word;
  onDelete: (id: string) => void;
  onEdit: (word: Word) => void;
}

const WordCard: React.FC<WordCardProps> = ({ word, onDelete, onEdit }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  return (
    <div className="word-card bg-white dark:bg-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 dark:border-slate-700 overflow-hidden flex flex-col">
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h2 className="hanzi-main text-4xl font-bold text-gray-900 dark:text-white font-chinese leading-tight">
            {word.hanzi}
          </h2>
          <div className="flex space-x-1 no-print">
            <button 
              onClick={() => onEdit(word)}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Edit"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button 
              onClick={() => setShowConfirmDelete(true)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              title="Delete"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-lg font-medium text-red-600 dark:text-red-400">
            {word.pinyin}
          </p>
          <p className="text-xl font-bengali text-gray-700 dark:text-gray-300">
            {word.bangla}
          </p>
        </div>
      </div>

      {word.examples.length > 0 && (
        <div className="border-t border-gray-100 dark:border-slate-700">
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="example-toggle-btn w-full flex items-center justify-between p-4 text-sm font-medium text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors"
          >
            <span>{isExpanded ? 'Hide' : 'Show'} Examples ({word.examples.length})</span>
            <svg 
              className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          
          <div className={`example-section p-4 bg-gray-50 dark:bg-slate-900 space-y-4 ${isExpanded ? 'block' : 'hidden'}`}>
            {word.examples.map((ex, idx) => (
              <div key={idx} className="border-b border-gray-200 dark:border-slate-700 last:border-0 pb-3 last:pb-0">
                <p className="font-chinese text-lg text-gray-900 dark:text-white mb-1">{ex.hanzi}</p>
                <p className="text-sm text-red-600 dark:text-red-400">{ex.pinyin}</p>
                <p className="text-sm font-bengali text-gray-600 dark:text-gray-400">{ex.bangla}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {showConfirmDelete && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black bg-opacity-40 no-print">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Delete Word?</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Are you sure you want to delete "{word.hanzi}"? This action cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button 
                onClick={() => onDelete(word.id)}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded-lg transition"
              >
                Delete
              </button>
              <button 
                onClick={() => setShowConfirmDelete(false)}
                className="flex-1 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-white font-bold py-2 rounded-lg transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WordCard;
