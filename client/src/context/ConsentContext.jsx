import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { purgeDisallowed, readConsent, writeConsent } from "@/lib/consent";

const ConsentContext = createContext(null);

export function ConsentProvider({ children }) {
  const [consent, setConsent] = useState(readConsent);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  // Clears identifiers that earlier versions of the site stored without asking.
  useEffect(() => {
    purgeDisallowed(readConsent());
  }, []);

  const save = useCallback((choices) => {
    setConsent(writeConsent(choices));
    setPreferencesOpen(false);
  }, []);
  const openPreferences = useCallback(() => setPreferencesOpen(true), []);
  const closePreferences = useCallback(() => setPreferencesOpen(false), []);

  const value = useMemo(
    () => ({ consent, save, preferencesOpen, openPreferences, closePreferences }),
    [consent, save, preferencesOpen, openPreferences, closePreferences]
  );
  return <ConsentContext.Provider value={value}>{children}</ConsentContext.Provider>;
}

export const useConsent = () => useContext(ConsentContext);
