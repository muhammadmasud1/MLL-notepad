
export interface ExampleSentence {
  hanzi: string;
  pinyin: string;
  bangla: string;
}

export interface Word {
  id: string;
  hanzi: string;
  pinyin: string;
  bangla: string;
  examples: ExampleSentence[];
  createdAt: number;
}

export type Theme = 'light' | 'dark';
