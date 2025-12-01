// src/components/Contact.jsx
import React, { useEffect, useRef, useState } from "react";
import { useForm, ValidationError } from "@formspree/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin?.(ScrollTrigger);

export default function Contact({
    formId = "xrbnkgkz", // your Formspree form id (default from your message)
    mapEmbedUrl = "https://www.google.com/maps/embed?pb=!1m18!...", // replace with your actual google maps embed URL
}) {
    const [state, handleSubmit] = useForm(formId);
    const rootRef = useRef(null);
    const formRef = useRef(null);
    const [sentMessageVisible, setSentMessageVisible] = useState(false);

    useEffect(() => {
        if (state.succeeded) {
            setSentMessageVisible(true);
            // hide after 4s
            const t = setTimeout(() => setSentMessageVisible(false), 4000);
            return () => clearTimeout(t);
        }
    }, [state.succeeded]);

    useEffect(() => {
        const prefersReduced =
            typeof window !== "undefined" &&
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefersReduced) return;

        const ctx = gsap.context(() => {
            const root = rootRef.current;
            if (!root) return;
            gsap.from(root.querySelectorAll(".contact-anim"), {
                y: 18,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                stagger: 0.08,
                scrollTrigger: {
                    trigger: root,
                    start: "top 85%",
                    once: true,
                },
            });
        }, rootRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="contact"
            ref={rootRef}
            aria-labelledby="contact-heading"
            className="relative py-16 px-6 md:px-12 lg:px-24"
            style={{
                background: "linear-gradient(180deg,#05060A 0%, #0B1220 100%)",
            }}
        >
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "Organization",
                        name: "Sellestial DEVs",
                        url: typeof window !== "undefined" ? window.location.origin : "https://yourdomain.com",
                        contactPoint: [
                            {
                                "@type": "ContactPoint",
                                telephone: "+91 86057 74802",
                                contactType: "customer service",
                                areaServed: "IN",
                                availableLanguage: ["English", "Hindi"],
                            },
                        ],
                    }),
                }}
            />

            <div className="max-w-6xl mx-auto text-center mb-8 contact-anim">
                <h2 id="contact-heading" className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white">
                    Get In Touch
                </h2>
                <p className="mt-3 text-gray-300 max-w-3xl mx-auto">
                    Ready to start your project? Contact us for a free consultation — or drop a message and we’ll get back in 24 hours.
                </p>
            </div>

            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Form column - spans 2 cols on desktop */}
                <div className="lg:col-span-2 contact-anim">
                    <div
                        className="rounded-2xl p-6 shadow-xl"
                        style={{
                            background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                            border: "1px solid rgba(255,255,255,0.04)",
                        }}
                    >
                        <h3 className="text-xl font-semibold text-white mb-4">Send us a message</h3>

                        {/* success overlay */}
                        {sentMessageVisible && (
                            <div className="mb-4 rounded-md bg-green-700/10 border border-green-700/20 p-4 text-green-100">
                                <strong>Thanks —</strong> we’ve received your message and will respond shortly.
                            </div>
                        )}

                        <form
                            ref={formRef}
                            onSubmit={async (e) => {
                                // prevent double submission if already sending
                                if (state.submitting) return;
                                await handleSubmit(e);
                            }}
                        >
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <label className="block">
                                    <span className="text-sm text-gray-300">Full Name</span>
                                    <input
                                        name="name"
                                        type="text"
                                        required
                                        className="mt-2 block w-full rounded-md border border-[rgba(255,255,255,0.06)] bg-[rgba(0,0,0,0.12)] px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[rgba(11,61,145,0.12)] cursor-target"
                                        placeholder="Your name"
                                        aria-label="Full name"
                                    />
                                </label>

                                <label className="block">
                                    <span className="text-sm text-gray-300">Email Address</span>
                                    <input
                                        name="email"
                                        type="email"
                                        required
                                        className="mt-2 block w-full rounded-md border border-[rgba(255,255,255,0.06)] bg-[rgba(0,0,0,0.12)] px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[rgba(11,61,145,0.12)] cursor-target"
                                        placeholder="you@company.com"
                                        aria-label="Email address"
                                    />
                                    <ValidationError field="email" errors={state.errors} />
                                </label>
                            </div>

                            <label className="block mt-4">
                                <span className="text-sm text-gray-300">Message</span>
                                <textarea
                                    name="message"
                                    required
                                    rows={6}
                                    className="mt-2 block w-full rounded-md border border-[rgba(255,255,255,0.06)] bg-[rgba(0,0,0,0.12)] px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[rgba(11,61,145,0.12)] cursor-target"
                                    placeholder="Tell us briefly about your project, timeline and budget..."
                                    aria-label="Message"
                                />
                                <ValidationError field="message" errors={state.errors} />
                            </label>

                            <div className="mt-6">
                                <button
                                    type="submit"
                                    disabled={state.submitting}
                                    className={`inline-flex items-center gap-3 px-5 py-3 rounded-md text-white font-semibold transition-transform transform-gpu ${state.submitting ? "opacity-70 cursor-wait" : "hover:-translate-y-1 cursor-target"
                                        }`}
                                    style={{
                                        background: "linear-gradient(90deg,#0B3D91 0%, #7C3BFF 100%)",
                                        boxShadow: "0 10px 30px rgba(11,61,145,0.12)",
                                    }}
                                    aria-label="Send message"
                                >
                                    <svg width="18" height="18" viewBox="0 0 24 24" className="inline-block" fill="none">
                                        <path d="M22 2L11 13" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                        <path d="M22 2L15 22l-4-9-9-4 20-7z" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    <span>{state.submitting ? "Sending..." : "Send Message"}</span>
                                </button>
                                {/* small hint */}
                                <p className="mt-2 text-xs text-gray-400">
                                    We’ll reply within 24 hours. By submitting you agree to our terms.
                                </p>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Right column — contact cards */}
                <div className="space-y-6 contact-anim">
                    <div
                        className="rounded-2xl p-4"
                        style={{
                            background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                            border: "1px solid rgba(255,255,255,0.04)",
                        }}
                    >
                        <h4 className="text-sm font-semibold text-white mb-2">Call Us Now</h4>
                        <ul className="text-gray-300 text-sm space-y-1">
                            <li><a className="hover:underline">+91 86057 74802</a></li>
                        </ul>
                    </div>

                    <div
                        className="rounded-2xl p-4"
                        style={{
                            background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                            border: "1px solid rgba(255,255,255,0.04)",
                        }}
                    >
                        <h4 className="text-sm font-semibold text-white mb-2">Email Us</h4>
                        <ul className="text-gray-300 text-sm space-y-1">
                            <li><a href="mailto:sellestialdevs@gmail.com" className="hover:underline">sellestialdevs@gmail.com</a></li>
                        </ul>
                    </div>

                    { /* google map */}

                    {/*
                    <div
                        className="rounded-2xl p-4"
                        style={{
                            background: "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
                            border: "1px solid rgba(255,255,255,0.04)",
                        }}
                    >
                        <h4 className="text-sm font-semibold text-white mb-2">Visit Us</h4>
                        <p className="text-gray-300 text-sm mb-3">Seminary Hills, Nagpur</p>

                        <div className="w-full rounded-md overflow-hidden border border-[rgba(255,255,255,0.04)]">
                            <iframe
                                title="Sellestial DEVs location"
                                src={mapEmbedUrl}
                                width="100%"
                                height="180"
                                style={{ border: 0, display: "block" }}
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                aria-hidden="false"
                            />
                        </div>
                    </div>
*/}

                </div>
            </div>
        </section>
    );
}
