// ============================================================
// Error Reporting Service
// ============================================================
// Centralized error handling. In production, wire this to
// Sentry or Firebase Crashlytics. For now, it provides
// structured logging and a single place to swap in a real service.

type ErrorSeverity = 'fatal' | 'error' | 'warning' | 'info';

interface ErrorContext {
  /** Which store/service/component the error came from */
  source: string;
  /** What operation was being attempted */
  operation: string;
  /** Any additional context */
  metadata?: Record<string, unknown>;
}

/**
 * Report an error to the error tracking service.
 * In development: logs to console with structured context.
 * In production: send to Sentry/Crashlytics (swap implementation below).
 */
export function reportError(
  error: unknown,
  severity: ErrorSeverity,
  context: ErrorContext,
): void {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const errorStack = error instanceof Error ? error.stack : undefined;

  // ── Development: structured console logging ──
  if (__DEV__) {
    const prefix = severity === 'fatal' || severity === 'error' ? '🔴' : '🟡';
    console.error(
      `${prefix} [${severity.toUpperCase()}] ${context.source}.${context.operation}: ${errorMessage}`,
      {
        ...(context.metadata ?? {}),
        ...(errorStack ? { stack: errorStack } : {}),
      },
    );
    return;
  }

  // ── Production: send to crash reporting service ──
  // TODO: Replace with Sentry or Firebase Crashlytics
  //
  // Example with Sentry:
  //   Sentry.captureException(error instanceof Error ? error : new Error(errorMessage), {
  //     level: severity,
  //     tags: { source: context.source, operation: context.operation },
  //     extra: context.metadata,
  //   });
  //
  // For now, still log in production so errors are visible in device logs:
  console.error(
    `[${severity}] ${context.source}.${context.operation}: ${errorMessage}`,
  );
}

/**
 * Convenience wrapper for non-fatal errors in stores.
 */
export function reportStoreError(
  error: unknown,
  storeName: string,
  operation: string,
  metadata?: Record<string, unknown>,
): void {
  reportError(error, 'error', {
    source: `store/${storeName}`,
    operation,
    metadata,
  });
}

/**
 * Convenience wrapper for service-layer errors.
 */
export function reportServiceError(
  error: unknown,
  serviceName: string,
  operation: string,
  metadata?: Record<string, unknown>,
): void {
  reportError(error, 'error', {
    source: `service/${serviceName}`,
    operation,
    metadata,
  });
}
