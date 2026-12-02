import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  STORAGE_KEYS,
  addScannedCode,
  clearScannedCodes,
  deleteScannedCode,
  getScannedCodes,
  storage,
  toggleScannedCodeFavorite,
  updateScannedCodeName,
} from '../utils/storage';

export function useScanHistory() {
  const [scannedData, setScannedData] = useState(() => getScannedCodes());
  const [query, setQuery] = useState('');

  useEffect(() => {
    const listener = storage.addOnValueChangedListener((changedKey) => {
      if (changedKey === STORAGE_KEYS.SCANNED_CODES) {
        setScannedData(getScannedCodes());
      }
    });

    return () => {
      listener.remove();
    };
  }, []);

  const visibleData = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? scannedData.filter(
          (item) =>
            item.data.toLowerCase().includes(q) ||
            item.title?.toLowerCase().includes(q)
        )
      : scannedData;

    return [...filtered].sort(
      (a, b) => Number(!!b.favorite) - Number(!!a.favorite)
    );
  }, [scannedData, query]);

  const addScan = useCallback((data, title) => {
    const updated = addScannedCode(data, title);
    setScannedData(updated);
    return updated;
  }, []);

  const removeScan = useCallback((id) => {
    const updated = deleteScannedCode(id);
    setScannedData(updated);
    return updated;
  }, []);

  const renameScan = useCallback((id, title) => {
    const updated = updateScannedCodeName(id, title);
    setScannedData(updated);
    return updated;
  }, []);

  const toggleFavorite = useCallback((id) => {
    const updated = toggleScannedCodeFavorite(id);
    setScannedData(updated);
    return updated;
  }, []);

  const clearAll = useCallback(() => {
    const updated = clearScannedCodes();
    setScannedData(updated);
    setQuery('');
    return updated;
  }, []);

  const clearQuery = useCallback(() => {
    setQuery('');
  }, []);

  return {
    scannedData,
    visibleData,
    query,
    setQuery,
    clearQuery,
    addScan,
    removeScan,
    renameScan,
    toggleFavorite,
    clearAll,
  };
}
