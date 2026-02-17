
import React, { useState, useEffect } from 'react';
import { Word, ExampleSentence } from '../types';

interface WordFormProps {
  onSave: (word: Word) => void;
  onClose: () => void;
  initialData?: Word;
}

const WordForm: React.FC<WordFormProps> = ({ onSave, onClose, initialData }) => {
  const [hanzi, setHanzi] = useState(initialData?.hanzi || '');
  const [pinyin, setPinyin] = useState(initialData?.pinyin || '');
  const [bangla, setBangla] = useState(initialData?.bangla || '');
  const [examples, setExamples] = useState<ExampleSentence[]>(
    initialData?.examples || 
    Array(5).fill(null).map(() => ({ hanzi: '', pinyin: '', bangla: '' }))
  );
  const [errors, setErrors] = useState<string[]>([]);

  const handleExampleChange = (index: number, field: keyof ExampleSentence, value: string) => {
    const updatedExamples = [...examples];
    updatedExamples[index] = { ...updatedExamples[index], [field]: value };
    setExamples(updatedExamples);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = [];
    if (!hanzi.trim()) newErrors.push("Hanzi is required");
    if (!pinyin.trim()) newErrors.push("Pinyin is required");
    if (!bangla.trim()) newErrors.push("Bangla meaning is required");

    if (newErrors.length > 0) {
      setErrors(newErrors);
      return;
    }

    const word: Word = {
      id: initialData?.id || crypto.randomUUID(),
      hanzi,
      pinyin,
      bangla,
      examples: examples.filter(ex => ex.hanzi || ex.pinyin || ex.bangla),
      createdAt: initialData?.createdAt || Date.now()
    };

    onSave(word);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all">
        <div className="p-6 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {initialData ? 'Edit Word' : 'Add New Word'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {errors.length > 0 && (
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 mb-4">
              <ul className="list-disc list-inside text-red-600 dark:text-red-400 text-sm">
                {errors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Hanzi*</label>
              <input
                type="text"
                value={hanzi}
                onChange={(e) => setHanzi(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-transparent dark:text-white focus:ring-2 focus:ring-red-500 outline-none font-chinese text-lg"
                placeholder="汉字"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pinyin*</label>
              <input
                type="text"
                value={pinyin}
                onChange={(e) => setPinyin(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-transparent dark:text-white focus:ring-2 focus:ring-red-500 outline-none"
                placeholder="Pīnyīn"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bangla*</label>
              <input
                type="text"
                value={bangla}
                onChange={(e) => setBangla(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-transparent dark:text-white focus:ring-2 focus:ring-red-500 outline-none font-bengali"
                placeholder="বাংলা অর্থ"
              />
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Example Sentences (Max 5)</h3>
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
              {examples.map((ex, index) => (
                <div key={index} className="p-4 border border-gray-200 dark:border-slate-700 rounded-xl bg-gray-50 dark:bg-slate-900/50 space-y-3">
                  <div className="flex items-center space-x-2 text-red-500 font-bold mb-1">
                    <span>Example {index + 1}</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Hanzi"
                      value={ex.hanzi}
                      onChange={(e) => handleExampleChange(index, 'hanzi', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-red-400 font-chinese"
                    />
                    <input
                      type="text"
                      placeholder="Pinyin"
                      value={ex.pinyin}
                      onChange={(e) => handleExampleChange(index, 'pinyin', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-red-400"
                    />
                    <input
                      type="text"
                      placeholder="Bangla"
                      value={ex.bangla}
                      onChange={(e) => handleExampleChange(index, 'bangla', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 dark:text-white outline-none focus:ring-1 focus:ring-red-400 font-bengali"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex space-x-3 pt-4 border-t border-gray-100 dark:border-slate-700">
            <button
              type="submit"
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition duration-200"
            >
              {initialData ? 'Update Word' : 'Save to Pad'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-white font-bold py-3 rounded-xl transition duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WordForm;
