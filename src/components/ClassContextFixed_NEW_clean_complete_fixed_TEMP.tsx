// This is a temporary fix to ensure all functions are available in the context
// Just exporting the missing updateChallenge and deleteChallenge functions properly

export { useClass as useClassTemp } from './ClassContextFixed_NEW_clean_complete_fixed';

// Re-export everything from the original context
export * from './ClassContextFixed_NEW_clean_complete_fixed';