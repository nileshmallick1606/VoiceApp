// Global mock for react-native-mmkv
jest.mock('react-native-mmkv', () => {
  const storage = new Map();
  return {
    createMMKV: () => ({
      getString: (key) => storage.get(key),
      getNumber: (key) => storage.get(key),
      getBoolean: (key) => storage.get(key),
      set: (key, value) => storage.set(key, value),
      remove: (key) => storage.delete(key),
      contains: (key) => storage.has(key),
      getAllKeys: () => [...storage.keys()],
      clearAll: () => storage.clear(),
    }),
  };
});
