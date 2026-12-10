import { useState, useEffect, useCallback } from 'react';
import {
  getSubscriptionStatus,
  hasAccess,
  SubscriptionStatus,
  SubscriptionTier,
} from '../services/purchases';

export function usePremium() {
  const [status, setStatus] = useState<SubscriptionStatus>({
    tier: 'free',
    isActive: true,
    expiresAt: null,
    trialActive: false,
    trialDaysRemaining: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const s = await getSubscriptionStatus();
      setStatus(s);
    } catch (e) {
      // Default to free tier on error
    } finally {
      setLoading(false);
    }
  };

  const refresh = useCallback(async () => {
    await loadStatus();
  }, []);

  const canAccess = useCallback(
    (feature: string): boolean => {
      return hasAccess(feature, status.tier);
    },
    [status.tier]
  );

  const isPremium = status.tier !== 'free';
  const isPro = status.tier === 'pro' || status.tier === 'lifetime';

  return {
    tier: status.tier,
    isPremium,
    isPro,
    isLifetime: status.tier === 'lifetime',
    trialActive: status.trialActive,
    trialDaysRemaining: status.trialDaysRemaining,
    canAccess,
    loading,
    refresh,
  };
}
