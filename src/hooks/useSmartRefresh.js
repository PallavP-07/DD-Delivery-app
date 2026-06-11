import { useState, useCallback, useRef, useEffect } from "react";
import { useFocusEffect } from "@react-navigation/native";

export function useScreenRefresh({ fetchFn, minDuration = 500 }) {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const isFirst = useRef(true);
  const isMounted = useRef(true);
  const isFetching = useRef(false);
  const lastFetchTime = useRef(0);

  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);

  const executeFetch = useCallback(async () => {
    // 🚫 prevent multiple calls
    if (isFetching.current) return;

    // 🚫 prevent spam (1s cooldown)
    if (Date.now() - lastFetchTime.current < 1000) return;

    isFetching.current = true;
    lastFetchTime.current = Date.now();

    try {
      if (isFirst.current) {
        isMounted.current && setLoading(true);
      } else {
        isMounted.current && setRefreshing(true);
      }

      await Promise.all([
        fetchFn(),
        new Promise((res) => setTimeout(res, minDuration)),
      ]);
    } catch (e) {
      console.log("Fetch error:", e);
    } finally {
      if (isMounted.current) {
        setLoading(false);
        setRefreshing(false);
      }

      isFirst.current = false;
      isFetching.current = false;
    }
  }, [fetchFn, minDuration]);

  // ✅ auto fetch on screen focus
  useFocusEffect(
    useCallback(() => {
      executeFetch();
    }, [executeFetch])
  );

  return {
    refreshing,
    loading,
    onRefresh: executeFetch,
  };
}