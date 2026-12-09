import { useState, useEffect, useCallback } from "react";
import { aiSearchApi } from "../api/aiSearchApi";

export function useAiSearchHistory() {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await aiSearchApi.getSearchHistory();
      // response is PaginatedResponseSearchHistoryDto — pull .content
      setSearches(res.data?.content ?? []);
    } catch (err) {
      setError(
        err?.response?.data?.message ?? "Failed to load AI search history.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { searches, loading, error, refetch: fetch };
}

export function useAiSearch(searchId) {
  const [search, setSearch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await aiSearchApi.getSearch(searchId);
      setSearch(res.data);
    } catch (err) {
      setError(
        err?.response?.data?.message ?? "Failed to load search details.",
      );
    } finally {
      setLoading(false);
    }
  }, [searchId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { search, loading, error, refetch: fetch };
}

export function useAiSearchImages(searchId) {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await aiSearchApi.getSearchImages(searchId);
      // response is PaginatedResponseImageRecord — pull .content
      setImages(res.data?.content ?? []);
    } catch (err) {
      setError(err?.response?.data?.message ?? "Failed to load search images.");
    } finally {
      setLoading(false);
    }
  }, [searchId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { images, loading, error, refetch: fetch };
}
