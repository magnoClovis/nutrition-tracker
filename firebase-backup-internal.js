/**
 * Internal full-account backup and restoration service for Trofia.
 *
 * This module exports, validates, previews, and imports real user data while
 * `firebase-storage.js` remains the only public facade. Firestore access is
 * injected through narrow callbacks; the module never reads browser globals or
 * publishes the public backup functions itself.
 *
 * Merge behavior is supplied by the dedicated backup merge module. New exports
 * contain only canonical root/data sections; import remains compatible with
 * historical flat and versioned backups that contain a `legacy` section.
 *
 * Backup exports fail closed when any canonical read cannot be completed.
 * Preview and append-preparation read errors fail closed, flat legacy backups
 * remain accepted, imports have no transaction/rollback, existing daily records
 * are kept by append, and meal keys are not normalized during import.
 *
 * @module FirebaseBackupInternal
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FirebaseBackupInternal = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  /**
   * Creates the internal full-account backup implementation.
   *
   * @param {Object} dependencies Explicit persistence and merge dependencies.
   * @param {Function} dependencies.getUid Authentication-owned UID getter.
   * @param {Function} dependencies.fbGet3 Active-v3 storage reader.
   * @param {Function} dependencies.fbSet3 Active-v3 storage writer.
   * @param {Function} dependencies.clearLocalFallback Removes stale browser fallback after a confirmed write.
   * @param {Function} dependencies.storageValue2 Storage-compatible serializer.
   * @param {Function} dependencies.parseStorageJson3 Storage-compatible parser.
   * @param {Function} dependencies.loadRootFields3 Root-document reader.
   * @param {Function} dependencies.listDataKeys3 Active data-key lister.
   * @param {Function} dependencies.getDataDoc3 Active data-document reader.
   * @param {Function} dependencies.patchRootFields3 Root schema-marker writer.
   * @param {Function} dependencies.normalizedIdentity Temporary facade-owned identity callback.
   * @param {Function} dependencies.mergeArrayValues Temporary facade-owned array merge callback.
   * @param {Function} dependencies.mergeObjectValues Temporary facade-owned object merge callback.
   * @param {Function} dependencies.createPreviewReadBackupValue Creates an operation-scoped preview reader.
   * @returns {{exportFullAccountBackup3: Function, validateFullAccountBackup3: Function, previewFullAccountBackupImport3: Function, importFullAccountBackup3: Function}} Backup operations consumed by the public facade.
   */
  function createFirebaseBackup({
    getUid,
    fbGet3,
    fbSet3,
    clearLocalFallback,
    storageValue2,
    parseStorageJson3,
    loadRootFields3,
    listDataKeys3,
    getDataDoc3,
    patchRootFields3,
    normalizedIdentity,
    mergeArrayValues,
    mergeArrayValuesPreservingExisting,
    mergeObjectValues,
    prepareExport = async () => null,
    completeRestore = async () => null,
    exportDailyData = async () => ({}),
    readBackupValue = fbGet3,
    createPreviewReadBackupValue = () => readBackupValue,
    restoreDailyValue = null
  }) {
    const ACCOUNT_BACKUP_SCHEMA = "nutrition-tracker-account-backup";
    const ACCOUNT_BACKUP_VERSION = 3;
    const BACKUP_IMPORTABLE_PROFILE_KEYS = new Set([
      "height",
      "activityLevel",
      "goalType",
      "goalKg",
      "goalWeeks",
      "manualCalorieAdjustment",
      "proteinMultiplier",
      "bodyFatGoal"
    ]);
    const BACKUP_ALWAYS_SKIP_KEYS = new Set([
      "uid",
      "userName",
      "birthDate",
      "gender",
      "language",
      "tutorialSeen",
      "tutorial_most_recent_version_seen",
      "lastLoginAt",
      "lastActivityAt"
    ]);
    const BACKUP_CATEGORY_ORDER = [
      "profile",
      "nutritionGoals",
      "pantry",
      "mealTemplates",
      "supplements",
      "diary",
      "dayTypes",
      "water",
      "notes",
      "supplementLog",
      "bodyMetrics"
    ];

    function _backupCategoryForKey3(key) {
      if (!key || key.startsWith("_") || BACKUP_ALWAYS_SKIP_KEYS.has(key) || key.indexOf("tutorialSeen") === 0) return null;
      if (BACKUP_IMPORTABLE_PROFILE_KEYS.has(key)) return "profile";
      if (key === "customGoals" || key === "goalHistory" || key === "waterGoal" || key === "waterCustomPreset") return "nutritionGoals";
      if (key === "pantry_v2" || key === "pantry") return "pantry";
      if (key === "mealTemplates") return "mealTemplates";
      if (key === "suppPantry") return "supplements";
      if (key === "trainingByDate") return "dayTypes";
      if (key === "weightHistory") return "bodyMetrics";
      if (/^log_v2_\d{4}-\d{2}-\d{2}$/.test(key)) return "diary";
      if (/^notes_\d{4}-\d{2}-\d{2}$/.test(key)) return "notes";
      if (/^waterIntake_\d{4}-\d{2}-\d{2}$/.test(key)) return "water";
      if (/^suppLog_\d{4}-\d{2}-\d{2}$/.test(key)) return "supplementLog";
      return null;
    }

    function _canonicalBackupKey3(key) {
      return key === "pantry" ? "pantry_v2" : key;
    }

    function _backupImportableEntries3(flat) {
      return Object.entries(flat || {}).reduce((entries, [key, value]) => {
        const category = _backupCategoryForKey3(key);
        if (!category || value === undefined || value === null) return entries;
        entries.push({key, targetKey: _canonicalBackupKey3(key), category, value});
        return entries;
      }, []);
    }

    function _backupParsedValue3(value) {
      return parseStorageJson3(value);
    }

    function _backupItemCount3(key, value) {
      const parsed = _backupParsedValue3(value);
      if (/^(log_v2|notes|waterIntake|suppLog)_\d{4}-\d{2}-\d{2}$/.test(key)) return 1;
      if (Array.isArray(parsed)) return parsed.length;
      if (parsed && typeof parsed === "object") return Object.keys(parsed).length;
      return parsed === undefined || parsed === null || parsed === "" ? 0 : 1;
    }

    function _backupNewItemCount3(key, incomingValue, currentValue) {
      const incoming = _backupParsedValue3(incomingValue);
      const current = _backupParsedValue3(currentValue);
      if (/^(log_v2|notes|waterIntake|suppLog)_\d{4}-\d{2}-\d{2}$/.test(key)) {
        return currentValue === undefined || currentValue === null ? 1 : 0;
      }
      if (Array.isArray(incoming)) {
        const currentIds = new Set((Array.isArray(current) ? current : []).map(normalizedIdentity));
        return incoming.filter(item => !currentIds.has(normalizedIdentity(item))).length;
      }
      if (incoming && typeof incoming === "object") {
        const currentObj = current && typeof current === "object" && !Array.isArray(current) ? current : {};
        return Object.keys(incoming).filter(itemKey => currentObj[itemKey] === undefined).length;
      }
      return currentValue === undefined || currentValue === null || currentValue !== incomingValue ? 1 : 0;
    }

    function _mergeBackupValues3(targetKey, currentValue, incomingValue) {
      const incoming = _backupParsedValue3(incomingValue);
      const current = _backupParsedValue3(currentValue);
      if (/^(log_v2|notes|waterIntake|suppLog)_\d{4}-\d{2}-\d{2}$/.test(targetKey)) {
        return currentValue === undefined || currentValue === null ? incomingValue : currentValue;
      }
      if (Array.isArray(incoming)) {
        if (targetKey === "pantry_v2") {
          return mergeArrayValuesPreservingExisting([
            Array.isArray(current) ? current : [],
            incoming
          ]);
        }
        return mergeArrayValues([Array.isArray(current) ? current : [], incoming]);
      }
      if (incoming && typeof incoming === "object") {
        return mergeObjectValues([
          current && typeof current === "object" && !Array.isArray(current) ? current : {},
          incoming
        ]);
      }
      return currentValue === undefined || currentValue === null ? incomingValue : currentValue;
    }

    function _backupExportReadError3(stage, cause) {
      const error = new Error("Account backup export could not read all account data", {cause});
      error.code = "backup-export-read-failed";
      error.stage = stage;
      return error;
    }

    async function _requireBackupExportRead3(stage, operation) {
      try {
        return await operation();
      } catch (error) {
        if (error?.code === "backup-export-read-failed") throw error;
        throw _backupExportReadError3(stage, error);
      }
    }

    async function _readAppendCurrentValue3(targetKey) {
      try {
        return await readBackupValue(targetKey);
      } catch (error) {
        const importError = new Error("Could not read existing data while importing backup.", {cause: error});
        importError.code = "backup-import-read-failed";
        importError.targetKey = targetKey;
        throw importError;
      }
    }

    /**
     * Builds a complete account backup from the canonical storage shape.
     *
     * @returns {Promise<Object>} Versioned backup with root, data, and count sections.
     */
    async function exportFullAccountBackup3() {
      if (!getUid()) throw new Error("No authenticated user");

      const consistency = await prepareExport();

      const rootFields = await _requireBackupExportRead3("root", loadRootFields3);
      if (!rootFields || typeof rootFields !== "object" || Array.isArray(rootFields)) {
        throw _backupExportReadError3("root", new TypeError("Invalid root backup data"));
      }
      const dataKeys = await _requireBackupExportRead3("data-list", listDataKeys3);
      if (!Array.isArray(dataKeys)) {
        throw _backupExportReadError3("data-list", new TypeError("Invalid backup data-key list"));
      }

      const root = {};
      Object.entries(rootFields || {}).forEach(([key, value]) => {
        if (_backupCategoryForKey3(key) && value !== undefined && value !== null) root[key] = storageValue2(value);
      });

      const data = {};
      for (let i = 0; i < dataKeys.length; i += 20) {
        await Promise.all(dataKeys.slice(i, i + 20).map(async key => {
          if (!_backupCategoryForKey3(key)) return;
          const doc = await _requireBackupExportRead3("data-document", () => getDataDoc3(key));
          if (!doc || doc.value === undefined || doc.value === null) {
            throw _backupExportReadError3(
              "data-document",
              new Error("A listed backup document was not readable")
            );
          }
          data[key] = doc.value;
        }));
      }
      const granularDailyData = await _requireBackupExportRead3("daily-data", exportDailyData);
      if (!granularDailyData || typeof granularDailyData !== "object" || Array.isArray(granularDailyData)) {
        throw _backupExportReadError3("daily-data", new TypeError("Invalid granular backup data"));
      }
      Object.entries(granularDailyData || {}).forEach(([key, value]) => {
        if (_backupCategoryForKey3(key) && value !== undefined && value !== null) {
          data[key] = storageValue2(value);
        }
      });

      return {
        schema: ACCOUNT_BACKUP_SCHEMA,
        version: ACCOUNT_BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        ...(consistency ? {consistency} : {}),
        root,
        data,
        counts: {
          root: Object.keys(root).length,
          data: Object.keys(data).length
        }
      };
    }

    function _normalizeBackupPayload3(rawBackup) {
      const backup = rawBackup || {};

      if (backup.schema === ACCOUNT_BACKUP_SCHEMA && backup.version >= 3) {
        return {
          ...(backup.legacy || {}),
          ...(backup.root || {}),
          ...(backup.data || {})
        };
      }

      if (backup.data && typeof backup.data === "object" && !Array.isArray(backup.data)) {
        return {...backup.data};
      }

      if (typeof backup === "object" && !Array.isArray(backup)) {
        return {...backup};
      }

      return {};
    }

    /**
     * Validates current and legacy-flat account backup payloads without writing.
     *
     * @param {Object} rawBackup Parsed backup supplied by the user.
     * @returns {{ok: boolean, errors: string[], counts: Object}} Validation result and storage-shape counts.
     */
    function validateFullAccountBackup3(rawBackup) {
      const backup = rawBackup || {};
      const errors = [];

      if (!backup || typeof backup !== "object" || Array.isArray(backup)) {
        return {
          ok: false,
          errors: ["Backup file must be a JSON object."],
          counts: {root: 0, data: 0, legacy: 0, importable: 0}
        };
      }

      if (backup.schema && backup.schema !== ACCOUNT_BACKUP_SCHEMA) {
        errors.push("Unsupported backup schema: " + backup.schema);
      }

      if (backup.schema === ACCOUNT_BACKUP_SCHEMA) {
        const version = Number(backup.version || 0);
        if (!Number.isFinite(version) || version < 1 || version > ACCOUNT_BACKUP_VERSION) {
          errors.push("Unsupported backup version: " + backup.version);
        }
      }

      const flat = _normalizeBackupPayload3(backup);
      const importableEntries = _backupImportableEntries3(flat);
      if (!importableEntries.length) {
        errors.push("Backup has no importable account data.");
      }

      const counts = {
        root: backup.root && typeof backup.root === "object" && !Array.isArray(backup.root) ? Object.keys(backup.root).length : 0,
        data: backup.data && typeof backup.data === "object" && !Array.isArray(backup.data) ? Object.keys(backup.data).length : 0,
        legacy: backup.legacy && typeof backup.legacy === "object" && !Array.isArray(backup.legacy) ? Object.keys(backup.legacy).length : 0,
        importable: importableEntries.length
      };

      return {
        ok: errors.length === 0,
        errors,
        counts
      };
    }

    function _shouldSkipBackupImportKey3(key) {
      // Migration/cache metadata belongs to the previous account state. The target
      // account receives fresh migration flags after user data is restored.
      return !_backupCategoryForKey3(key);
    }

    /**
     * Builds a read-only categorized preview of a supported backup.
     *
     * @param {Object} rawBackup Parsed backup supplied by the user.
     * @returns {Promise<Object>} Validation, conflict, new-item, and category counts.
     */
    async function previewFullAccountBackupImport3(rawBackup) {
      if (!getUid()) throw new Error("No authenticated user");

      const previewReadBackupValue = createPreviewReadBackupValue();
      if (typeof previewReadBackupValue !== "function") {
        throw new TypeError("Invalid backup preview reader");
      }

      const validation = validateFullAccountBackup3(rawBackup);
      const flat = _normalizeBackupPayload3(rawBackup);
      const entries = _backupImportableEntries3(flat);
      const grouped = {};
      BACKUP_CATEGORY_ORDER.forEach(category => {
        grouped[category] = {
          id: category,
          keys: [],
          total: 0,
          newItems: 0,
          existingItems: 0,
          existingKeys: 0,
          newKeys: 0
        };
      });

      for (let i = 0; i < entries.length; i += 20) {
        const batch = entries.slice(i, i + 20);
        const rows = await Promise.all(batch.map(async entry => {
          let current;
          try {
            current = await previewReadBackupValue(entry.targetKey);
          } catch (error) {
            throw new Error("Could not read existing data while previewing backup import.", {cause: error});
          }
          const currentValue = current && current.value !== undefined && current.value !== null ? current.value : null;
          const total = _backupItemCount3(entry.key, entry.value);
          const newItems = _backupNewItemCount3(entry.targetKey, entry.value, currentValue);
          return {
            ...entry,
            exists: currentValue !== null,
            total,
            newItems,
            existingItems: Math.max(0, total - newItems)
          };
        }));

        rows.forEach(row => {
          const bucket = grouped[row.category];
          if (!bucket) return;
          bucket.keys.push(row.targetKey);
          bucket.total += row.total;
          bucket.newItems += row.newItems;
          bucket.existingItems += row.existingItems;
          if (row.exists) bucket.existingKeys += 1;
          else bucket.newKeys += 1;
        });
      }

      const categories = BACKUP_CATEGORY_ORDER
        .map(category => grouped[category])
        .filter(category => category && category.keys.length);

      return {
        ok: validation.ok,
        errors: validation.errors,
        counts: validation.counts,
        importable: entries.length,
        skipped: Object.keys(flat).length - entries.length,
        conflicts: categories.reduce((sum, category) => sum + category.existingKeys, 0),
        newKeys: categories.reduce((sum, category) => sum + category.newKeys, 0),
        categories,
        exportedAt: rawBackup && rawBackup.exportedAt ? String(rawBackup.exportedAt) : null,
        schema: rawBackup && rawBackup.schema ? String(rawBackup.schema) : null,
        version: rawBackup && rawBackup.version !== undefined ? rawBackup.version : null
      };
    }

    /**
     * Restores selected backup categories using append or replace semantics.
     *
     * @param {Object} rawBackup Parsed current or legacy-flat backup.
     * @param {Object} options Import options containing category strategies.
     * @returns {Promise<{imported: number, skipped: number}>} Completed write and skip counts.
     */
    async function importFullAccountBackup3(rawBackup, options) {
      const owner = getUid();
      if (!owner) throw new Error("No authenticated user");

      const validation = validateFullAccountBackup3(rawBackup);
      if (!validation.ok) {
        throw new Error("Invalid backup: " + validation.errors.join(" "));
      }

      const flat = _normalizeBackupPayload3(rawBackup);
      const entries = _backupImportableEntries3(flat);
      const selected = options && options.categories && typeof options.categories === "object"
        ? options.categories
        : {};
      const selectedCategories = Object.keys(selected).filter(category => selected[category]);
      if (!selectedCategories.length) {
        throw new Error("Choose at least one backup category to import.");
      }
      selectedCategories.forEach(category => {
        if (selected[category] !== "append" && selected[category] !== "replace") {
          throw new Error("Choose append or replace for every selected backup category.");
        }
      });
      const selectedEntries = entries.filter(entry => selected[entry.category]);
      const appendCurrentValues = new Map();

      // Prepare every append merge before any selected entry can write. A read
      // failure is not absence: it must leave the entire import untouched.
      const appendEntries = selectedEntries.filter(entry => selected[entry.category] === "append");
      for (let i = 0; i < appendEntries.length; i += 15) {
        const batch = appendEntries.slice(i, i + 15);
        const rows = await Promise.all(batch.map(async entry => ({
          entry,
          current: await _readAppendCurrentValue3(entry.targetKey)
        })));
        rows.forEach(({entry, current}) => appendCurrentValues.set(entry, current));
      }

      // Resolve all choices before any write, even for mixed category restores.
      if (typeof options.reviewPantry === "function") {
        const pantries = selectedEntries.filter(e => e.targetKey === "pantry_v2");
        if (pantries.length > 1) throw new Error("Ambiguous pantry backup");
        for (const entry of pantries) {
          const current = appendCurrentValues.get(entry);
          const existing = _backupParsedValue3(current?.value) ?? [];
          const incoming = _backupParsedValue3(entry.value);
          if (!Array.isArray(existing) || !Array.isArray(incoming)) throw new Error("Invalid pantry");
          // Append identities are already protected by the #358 merge contract.
          const ids = new Set(existing.filter(item => item?.id).map(normalizedIdentity));
          const candidates = incoming.filter(item => !item?.id || !ids.has(normalizedIdentity(item)));
          const rows = await options.reviewPantry(existing, candidates);
          if (!rows) return {cancelled: true};
          if (getUid() !== owner) throw new Error("Backup account changed");
          if (selected[entry.category] === "append") {
            const latest = await _readAppendCurrentValue3(entry.targetKey);
            if (getUid() !== owner || JSON.stringify(latest?.value) !== JSON.stringify(current?.value)) {
              throw new Error("Pantry changed during review");
            }
          }
          entry.value = typeof entry.value === "string" ? JSON.stringify(rows) : rows;
        }
      }
      let imported = 0;
      let skipped = Object.keys(flat).length - entries.length;

      for (let i = 0; i < selectedEntries.length; i += 15) {
        await Promise.all(selectedEntries.slice(i, i + 15).map(async entry => {
          const strategy = selected[entry.category];
          if (strategy === "replace") {
            if (restoreDailyValue && /^(log_v2|waterIntake|suppLog)_\d{4}-\d{2}-\d{2}$/.test(entry.targetKey)) {
              await restoreDailyValue(entry.targetKey, entry.value);
            } else {
              await fbSet3(entry.targetKey, entry.value);
            }
            clearLocalFallback(entry.targetKey);
            imported++;
            return;
          }

          const current = appendCurrentValues.get(entry);
          const hasCurrent = !!(current && current.value !== undefined && current.value !== null);
          if (/^(log_v2|notes|waterIntake|suppLog)_\d{4}-\d{2}-\d{2}$/.test(entry.targetKey) && hasCurrent) {
            skipped++;
            return;
          }
          const merged = _mergeBackupValues3(entry.targetKey, hasCurrent ? current.value : null, entry.value);
          if (restoreDailyValue && /^(log_v2|waterIntake|suppLog)_\d{4}-\d{2}-\d{2}$/.test(entry.targetKey)) {
            await restoreDailyValue(entry.targetKey, merged);
          } else {
            await fbSet3(entry.targetKey, merged);
          }
          clearLocalFallback(entry.targetKey);
          imported++;
        }));
      }

      await patchRootFields3({
        _schemaVersion: 4,
        _storageSchemaVerified: true,
        _storageSchemaVerifiedAt: new Date().toISOString(),
        _legacyCleanupDone: true
      }, ["_legacyCleanupErrorAt"]);

      const sync = await completeRestore();

      return {
        imported,
        skipped,
        ...(sync ? {sync} : {})
      };
    }

    return {
      exportFullAccountBackup3,
      validateFullAccountBackup3,
      previewFullAccountBackupImport3,
      importFullAccountBackup3
    };
  }

  return { createFirebaseBackup };
});
