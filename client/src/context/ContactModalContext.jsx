// src/context/ContactModalContext.jsx
import React, { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from "react";

const ContactModalContext = createContext(null);

export function ContactModalProvider({ children }) {
  const [payload, setPayload] = useState(null); // { planTitle, price, prefillEmail }
  const [open, setOpen] = useState(false);
  const clearPayloadTimeoutRef = useRef();

  const openContactModal = useCallback((data = {}) => {
    if (clearPayloadTimeoutRef.current) {
      window.clearTimeout(clearPayloadTimeoutRef.current);
      clearPayloadTimeoutRef.current = undefined;
    }
    setPayload(data || {});
    setOpen(true);
  }, []);

  const closeContactModal = useCallback(() => {
    setOpen(false);
    // small delay clear so modal can animate out
    if (clearPayloadTimeoutRef.current) {
      window.clearTimeout(clearPayloadTimeoutRef.current);
    }
    clearPayloadTimeoutRef.current = window.setTimeout(() => {
      setPayload(null);
      clearPayloadTimeoutRef.current = undefined;
    }, 250);
  }, []);

  useEffect(
    () => () => {
      if (clearPayloadTimeoutRef.current) {
        window.clearTimeout(clearPayloadTimeoutRef.current);
      }
    },
    []
  );

  const contextValue = useMemo(
    () => ({
      open,
      payload,
      openContactModal,
      closeContactModal,
    }),
    [closeContactModal, open, openContactModal, payload]
  );

  return (
    <ContactModalContext.Provider value={contextValue}>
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
