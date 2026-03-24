import type {Word} from '../types';
import vocabularyData from '../assets/vocabulary.json';

class VocabularyManager {
  private static instance: VocabularyManager;
  private words: Word[];

  private constructor() {
    this.words = vocabularyData.words as Word[];
  }

  static getInstance(): VocabularyManager {
    if (!VocabularyManager.instance) {
      VocabularyManager.instance = new VocabularyManager();
    }
    return VocabularyManager.instance;
  }

  getAllWords(): Word[] {
    return [...this.words];
  }

  getRandomWords(count: number): Word[] {
    if (count <= 0) {
      return [];
    }
    const available = [...this.words];
    const safeCount = Math.min(count, available.length);

    // Fisher-Yates shuffle
    for (let i = available.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }

    return available.slice(0, safeCount);
  }

  getWordsByCategory(category: string): Word[] {
    return this.words.filter(w => w.category === category);
  }

  getWordById(id: number): Word | undefined {
    return this.words.find(w => w.id === id);
  }
}

export default VocabularyManager;
