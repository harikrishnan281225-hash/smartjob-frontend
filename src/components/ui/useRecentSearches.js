import { useState, useCallback } from 'react';

/** UI-only helper: remembers the last few searches in a NEW localStorage key. */
export default function useRecentSearches(key = 'sjp_recent_searches', limit = 4) {
    const [recent, setRecent] = useState(() => {
        try {
            const v = JSON.parse(localStorage.getItem(key));
            return Array.isArray(v) ? v : [];
        } catch {
            return [];
        }
    });

    const remember = useCallback((q, l = '') => {
        const entry = { q: String(q || '').trim(), l: String(l || '').trim() };
        if (!entry.q) return;
        setRecent((prev) => {
            const next = [entry, ...prev.filter((r) => r.q !== entry.q || r.l !== entry.l)].slice(0, limit);
            try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage unavailable */ }
            return next;
        });
    }, [key, limit]);

    const clear = useCallback(() => {
        setRecent([]);
        try { localStorage.removeItem(key); } catch { /* storage unavailable */ }
    }, [key]);

    return { recent, remember, clear };
}
