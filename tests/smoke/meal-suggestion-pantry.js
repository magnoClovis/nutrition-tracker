// openMealSuggestions requires a nonempty pantry. Keep reads and saves local
// to this document, including each theme reload, regardless of account state.
const pantry = JSON.stringify([
  { id: 's8-rice', name: 'Arroz integral', unit: 'g', protein100: 2.6, kcal100: 124 },
  { id: 's8-chicken', name: 'Frango grelhado', unit: 'g', protein100: 31, kcal100: 165 },
  { id: 's8-broccoli', name: 'Brócolis', unit: 'g', protein100: 2.8, kcal100: 34 },
]);

async function installPantryFixture(page) {
  await page.addInitScript(initialPantry => {
    let installedStorage;
    let pantryState = initialPantry;
    function decorateStorage(storage) {
      if (!storage || storage.__selectionControlsFixture) return storage;
      const originalGet = storage.get.bind(storage);
      const originalSet = storage.set.bind(storage);
      storage.get = async key => key === 'pantry_v2' ? { value: pantryState } : originalGet(key);
      storage.set = async (key, value) => {
        if (key === 'pantry_v2') { pantryState = value; return true; }
        return originalSet(key, value);
      };
      Object.defineProperty(storage, '__selectionControlsFixture', { value: true });
      return storage;
    }
    Object.defineProperty(window, 'storage', {
      configurable: true,
      get: () => installedStorage,
      set: value => { installedStorage = decorateStorage(value); },
    });
  }, pantry);
}

module.exports = { installPantryFixture };
