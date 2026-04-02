import { useState, useCallback, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";

export function useSmartRefresh({ fetchFn }) {
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const isFirst = useRef(true);

  const executeFetch = useCallback(async () => {
    try {
      if (isFirst.current) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }

      await fetchFn();
    } catch (e) {
      console.log("Fetch error", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
      isFirst.current = false;
    }
  }, [fetchFn]);

  // ✅ auto fetch on focus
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