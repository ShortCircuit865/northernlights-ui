// API hooks: one request's busy guard and failure words, from the app's provider.
export { useAttempt, type Attempt } from './attempt.ts';
export { useAct, type Act } from './useAct.ts';
export { useSubmit, missing, type Fault, type OwnWords } from './useSubmit.ts';
