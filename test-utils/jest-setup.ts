/**
 * Basic Jest setup for SQLite testing
 * No React Native mocks needed for database operations testing
 */

// Mock react-native for SQLite tests (minimal mocking)
jest.mock('react-native', () => ({
  Platform: {
    OS: 'ios', // or 'android' depending on your target
  },
}));

// Global test timeout for async database operations
jest.setTimeout(10000);
