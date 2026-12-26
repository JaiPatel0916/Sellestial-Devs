import { createContext, useCallback, useContext, useMemo, useState } from "react";

const ContactModalContext = createContext(null);

export function ContactModalProvider({ children }) {
  const [payload, setPayload] = useState(null); // { planTitle, price }

  const openContactModal = useCallback((data = {}) => setPayload(data), []);
  const closeContactModal = useCallback(() => setPayload(null), []);

  const value = useMemo(
    () => ({ payload, openContactModal, closeContactModal }),
    [payload, openContactModal, closeContactModal]
  );
  return <ContactModalContext.Provider value={value}>{children}</ContactModalContext.Provider>;
}

export function useContactModal() {
  const context = useContext(ContactModalContext);
  if (!context) {
    throw new Error("useContactModal must be used inside ContactModalProvider");
  }
  return context;
}
