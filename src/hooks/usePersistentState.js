import { useCallback, useEffect, useRef, useState } from 'react';

const canUseStorage = () => typeof window !== 'undefined' && !!window.localStorage;

const readStorage = (key, fallback) => {
  if (!canUseStorage()) return typeof fallback === 'function' ? fallback() : fallback;

  try {
    const raw = window.localStorage.getItem(key);
    if (raw == null) return typeof fallback === 'function' ? fallback() : fallback;
    return JSON.parse(raw);
  } catch {
    return typeof fallback === 'function' ? fallback() : fallback;
  }
};

const writeStorage = (key, value) => {
  if (!canUseStorage()) return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / serialization issues in demo mode
  }
};

export const clearStorageByPrefix = (prefix) => {
  if (!canUseStorage()) return;

  const keys = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(prefix)) keys.push(key);
  }

  keys.forEach((key) => window.localStorage.removeItem(key));
};

export const usePersistentState = (key, fallback) => {
  const [state, setState] = useState(() => readStorage(key, fallback));
  const previousKeyRef = useRef(key);
  const skipWriteRef = useRef(false);

  useEffect(() => {
    if (previousKeyRef.current !== key) {
      previousKeyRef.current = key;
      skipWriteRef.current = true;
    }
    setState(readStorage(key, fallback));
  }, [key]);

  useEffect(() => {
    if (skipWriteRef.current) {
      skipWriteRef.current = false;
      return;
    }
    writeStorage(key, state);
  }, [key, state]);

  const resetState = useCallback(() => {
    setState(typeof fallback === 'function' ? fallback() : fallback);
  }, [fallback]);

  return [state, setState, resetState];
};
