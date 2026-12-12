import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// A plain <a href="#pricing"> works once the app is mounted, but on an
// initial load the browser's native fragment scroll runs before React has
// rendered the section, so the target does not exist yet and the page stays
// at the top. Scroll to the hash target after each route renders instead.
export function ScrollToHash() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return;
    let id = hash.slice(1);
    if (!id) return;
    try {
      id = decodeURIComponent(id);
    } catch {
      // Keep the raw hash when it is not valid URL encoding.
    }
    document.getElementById(id)?.scrollIntoView();
  }, [hash, pathname]);

  return null;
}
