import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

import { FAQ } from "@/data/content";

export default function Faq() {
  const [open, setOpen] = useState(0);

  return (
    <section className="section border-t" aria-labelledby="faq-heading">
      <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="eyebrow mb-4">Questions</p>
          <h2 id="faq-heading" className="heading-lg">
            Before you get in touch.
          </h2>
          <p className="lead mt-5">
            Something else?{" "}
            <Link to="/contact" className="link">
              Ask us directly
            </Link>
            .
          </p>
        </div>
        <ul className="border-t">
          {FAQ.map((item, index) => {
            const expanded = open === index;
            return (
              <li key={item.question} className="border-b">
                <h3>
                  <button
                    type="button"
                    id={`faq-button-${index}`}
                    aria-expanded={expanded}
                    aria-controls={`faq-panel-${index}`}
                    onClick={() => setOpen(expanded ? -1 : index)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left font-semibold"
                  >
                    {item.question}
                    <Plus className={`h-5 w-5 shrink-0 text-accent transition-transform ${expanded ? "rotate-45" : ""}`} aria-hidden />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {expanded ? (
                    <motion.div
                      id={`faq-panel-${index}`}
                      role="region"
                      aria-labelledby={`faq-button-${index}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-6 leading-7 text-muted">{item.answer}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
