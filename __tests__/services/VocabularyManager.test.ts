import VocabularyManager from '../../src/services/VocabularyManager';

describe('VocabularyManager', () => {
  const manager = VocabularyManager.getInstance();

  it('returns the same singleton instance', () => {
    const instance1 = VocabularyManager.getInstance();
    const instance2 = VocabularyManager.getInstance();
    expect(instance1).toBe(instance2);
  });

  it('getAllWords returns 50-100 words', () => {
    const words = manager.getAllWords();
    expect(words.length).toBeGreaterThanOrEqual(50);
    expect(words.length).toBeLessThanOrEqual(100);
  });

  it('getAllWords returns words with required fields', () => {
    const words = manager.getAllWords();
    words.forEach(word => {
      expect(word).toHaveProperty('id');
      expect(word).toHaveProperty('word');
      expect(word).toHaveProperty('category');
      expect(word).toHaveProperty('difficulty');
      expect(['easy', 'medium', 'hard']).toContain(word.difficulty);
    });
  });

  it('getRandomWords(10) returns exactly 10 words', () => {
    const words = manager.getRandomWords(10);
    expect(words).toHaveLength(10);
  });

  it('getRandomWords(10) returns no duplicates', () => {
    const words = manager.getRandomWords(10);
    const ids = words.map(w => w.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(10);
  });

  it('getRandomWords called twice returns different orders (probabilistic)', () => {
    const run1 = manager.getRandomWords(10).map(w => w.id);
    const run2 = manager.getRandomWords(10).map(w => w.id);
    // Extremely unlikely to be identical with 70 words
    const same = run1.every((id, i) => id === run2[i]);
    // This could theoretically fail but probability is ~1/(70!/(60!)) ≈ 0
    expect(same).toBe(false);
  });

  it('getWordsByCategory returns only words from that category', () => {
    const colors = manager.getWordsByCategory('colors');
    expect(colors.length).toBeGreaterThan(0);
    colors.forEach(word => {
      expect(word.category).toBe('colors');
    });
  });

  it('getWordById returns the correct word', () => {
    const word = manager.getWordById(1);
    expect(word).toBeDefined();
    expect(word!.word).toBe('yes');
  });

  it('getWordById returns undefined for nonexistent id', () => {
    const word = manager.getWordById(9999);
    expect(word).toBeUndefined();
  });

  it('getRandomWords(0) returns empty array', () => {
    const words = manager.getRandomWords(0);
    expect(words).toHaveLength(0);
  });

  it('getRandomWords with count > vocabulary length returns all words', () => {
    const all = manager.getAllWords();
    const words = manager.getRandomWords(all.length + 100);
    expect(words).toHaveLength(all.length);
  });

  it('getRandomWords with negative count returns empty array', () => {
    const words = manager.getRandomWords(-5);
    expect(words).toHaveLength(0);
  });
});
