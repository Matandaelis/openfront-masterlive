'use client';

import { useEffect, useState } from 'react';

/**
 * Hook to check if component is mounted
 * Useful for avoiding hydration mismatches in Next.js
 */
export function useMounted() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return isMounted;
}
