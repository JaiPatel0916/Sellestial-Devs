import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import ContactForm from "@/components/sections/ContactForm";
import Modal from "@/components/ui/Modal";
import { useContactModal } from "@/context/ContactModalContext";

export default function ContactModal() {
  const { payload, closeContactModal } = useContactModal();
  const { pathname } = useLocation();

  // Following a link out of the dialog closes it.
  useEffect(() => {
    closeContactModal();
  }, [pathname, closeContactModal]);

  if (!payload) {
    return null;
  }

  return (
    <Modal
      title={payload.planTitle ? `Request a proposal: ${payload.planTitle}` : "Get in touch"}
      description={payload.price ? `Starting reference: ${payload.price}` : "Share a few details and we will reply with a next step."}
      onClose={closeContactModal}
    >
      <div className="mt-6">
        <ContactForm plan={payload.planTitle} price={payload.price} />
      </div>
    </Modal>
  );
}
