
import { Word } from '../types';

/**
 * Modern approach for multi-language (Chinese + Bangla) PDF generation.
 * Instead of jsPDF which fails with Unicode without external multi-megabyte fonts,
 * we trigger the browser's print engine which perfectly renders all glyphs.
 */
export const exportWordsToPDF = (_words: Word[]) => {
  // We trigger window.print(). 
  // The @media print styles in index.html handle the layout.
  // This is the most reliable way to preserve Hanzi and Bangla tone marks.
  window.print();
};
