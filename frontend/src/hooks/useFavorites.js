import { useState, useCallback, useEffect } from "react";
import { apiFavoritesList, apiFavoriteAdd, apiFavoriteRemove } from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export function useFavorites() {
  const { isAuth } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!isAuth) return;
    setLoading(true);
    try {
      const list = await apiFavoritesList();
      setFavorites(list);
      setFavoriteIds(new Set(list.map((f) => f.placeId)));
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [isAuth]);

  useEffect(() => { load(); }, [load]);

  const toggle = useCallback(async (place) => {
    if (!isAuth) return false;
    const placeId = place.placeId;
    const isFav = favoriteIds.has(placeId);

    // Optimistic update
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      isFav ? next.delete(placeId) : next.add(placeId);
      return next;
    });

    try {
      if (isFav) {
        await apiFavoriteRemove(placeId);
        setFavorites((prev) => prev.filter((f) => f.placeId !== placeId));
      } else {
        const snapshot = {
          placeId: place.placeId,
          name: place.name,
          types: place.snapshot?.types || [],
          rating: place.snapshot?.rating,
          address: place.snapshot?.address,
          location: place.snapshot?.location,
          photoRef: place.snapshot?.photos?.[0]?.photoReference
        };
        const res = await apiFavoriteAdd(placeId, snapshot);
        setFavorites((prev) => [res.favorite, ...prev]);
      }
      return true;
    } catch {
      // Rollback
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        isFav ? next.add(placeId) : next.delete(placeId);
        return next;
      });
      return false;
    }
  }, [isAuth, favoriteIds]);

  return { favorites, favoriteIds, loading, load, toggle };
}
