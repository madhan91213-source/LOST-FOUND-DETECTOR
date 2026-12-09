import { useContext } from 'react';
import { AppDataContext } from '../context/contextRegistry';

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside an AppDataProvider.');
  }
  return ctx;
}
