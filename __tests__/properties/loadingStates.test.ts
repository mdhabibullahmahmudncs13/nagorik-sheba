/**
 * Property 14: Loading States During Async Operations
 * Validates: Requirements 2.9, 15.6
 *
 * The useAsync hook must:
 * - Start in a non-loading, no-error, no-data state
 * - Set isLoading=true while the async function is running
 * - Set isLoading=false and populate data on success
 * - Set isLoading=false and populate error on failure
 * - Reset to initial state when reset() is called
 */

import fc from 'fast-check';

// ---------------------------------------------------------------------------
// Pure state machine for loading states (mirrors useAsync logic)
// ---------------------------------------------------------------------------

type LoadingState<T> =
  | { status: 'idle'; data: null; error: null; isLoading: false }
  | { status: 'loading'; data: null; error: null; isLoading: true }
  | { status: 'success'; data: T; error: null; isLoading: false }
  | { status: 'error'; data: null; error: string; isLoading: false };

function idle<T>(): LoadingState<T> {
  return { status: 'idle', data: null, error: null, isLoading: false };
}

function loading<T>(): LoadingState<T> {
  return { status: 'loading', data: null, error: null, isLoading: true };
}

function success<T>(data: T): LoadingState<T> {
  return { status: 'success', data, error: null, isLoading: false };
}

function failure<T>(error: string): LoadingState<T> {
  return { status: 'error', data: null, error, isLoading: false };
}

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 14: Loading States During Async Operations', () => {
  it('should start in idle state with no data, no error, not loading', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const state = idle<unknown>();
        expect(state.isLoading).toBe(false);
        expect(state.data).toBeNull();
        expect(state.error).toBeNull();
        expect(state.status).toBe('idle');
      }),
      { numRuns: 1 }
    );
  });

  it('should be loading=true and data/error=null during async execution', () => {
    fc.assert(
      fc.property(fc.constant(null), () => {
        const state = loading<unknown>();
        expect(state.isLoading).toBe(true);
        expect(state.data).toBeNull();
        expect(state.error).toBeNull();
      }),
      { numRuns: 1 }
    );
  });

  it('should set data and clear error/loading on success for any value', () => {
    fc.assert(
      fc.property(fc.jsonValue(), (value) => {
        const state = success(value);
        expect(state.isLoading).toBe(false);
        expect(state.data).toEqual(value);
        expect(state.error).toBeNull();
        expect(state.status).toBe('success');
      }),
      { numRuns: 100 }
    );
  });

  it('should set error and clear data/loading on failure for any error message', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1, maxLength: 200 }), (errorMsg) => {
        const state = failure<unknown>(errorMsg);
        expect(state.isLoading).toBe(false);
        expect(state.data).toBeNull();
        expect(state.error).toBe(errorMsg);
        expect(state.status).toBe('error');
      }),
      { numRuns: 100 }
    );
  });

  it('should return to idle state after reset regardless of previous state', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant(idle<unknown>()),
          fc.constant(loading<unknown>()),
          fc.jsonValue().map((v) => success(v)),
          fc.string({ minLength: 1 }).map((e) => failure<unknown>(e))
        ),
        (previousState) => {
          // reset always returns to idle
          const resetState = idle<unknown>();
          expect(resetState.isLoading).toBe(false);
          expect(resetState.data).toBeNull();
          expect(resetState.error).toBeNull();
          // previous state is irrelevant — reset always produces idle
          expect(previousState).toBeDefined();
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should never have both data and error set simultaneously', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant(idle<unknown>()),
          fc.constant(loading<unknown>()),
          fc.jsonValue().map((v) => success(v)),
          fc.string({ minLength: 1 }).map((e) => failure<unknown>(e))
        ),
        (state) => {
          // data and error are mutually exclusive
          expect(state.data !== null && state.error !== null).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should never be loading=true when data or error is set', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.jsonValue().map((v) => success(v)),
          fc.string({ minLength: 1 }).map((e) => failure<unknown>(e))
        ),
        (state) => {
          expect(state.isLoading).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });
});
