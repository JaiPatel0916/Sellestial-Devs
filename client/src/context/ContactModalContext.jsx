// src/context/ContactModalContext.jsx
import React, { createContext, useContext, useCallback, useState } from "react";

const ContactModalContext = createContext(null);

export function ContactModalProvider({ children }) {
  const [payload, setPayload] = useState(null); // { planTitle, price, prefillEmail }
  const [open, setOpen] = useState(false);

  const openContactModal = useCallback((data = {}) => {
    setPayload(data || {});
    setOpen(true);
  }, []);

  const closeContactModal = useCallback(() => {
    setOpen(false);
    // small delay clear so modal can animate out
    setTimeout(() => setPayload(null), 250);
  }, []);

  return (
    <ContactModalContext.Provider
      value={{
        open,
        payload,
        openContactModal,
        closeContactModal,
      }}
    >
      {children}
    </ContactModalContext.Provider>
  );
}

export function useContactModal() {
  const ctx = useContext(ContactModalContext);
  if (!ctx) {
    throw new Error("useContactModal must be used inside ContactModalProvider");
  }
  return ctx;
}
