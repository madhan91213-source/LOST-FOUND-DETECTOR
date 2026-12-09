import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    const base = 'Lost & Found Detective';
    document.title = title ? `${title} | ${base}` : base;
  }, [title]);
}
