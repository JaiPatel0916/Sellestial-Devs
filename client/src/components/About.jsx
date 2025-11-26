import { useRef, useEffect } from "react";
import ScrollFloat from "./ScrollFloat";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    icon: "🎨", // replace with svg/icon if you like
    title: "Creative UI/UX",
    desc: "Stunning designs that captivate and convert",
  },
  {
    icon: "⚙️",
    title: "Scalable Solutions",
    desc: "Future-proof architecture that grows with you",
  },
  {
    icon: "🎧",
    title: "End-to-End Support",
    desc: "24/7 support from concept to deployment",
  },
];

export default function About() {
  const cardsRef = useRef([]);

  useEffect(() => {
    // Animate feature cards in stagger
    gsap.fromTo(
      cardsRef.current,
      { y: 50, opacity: 0, scale: 0.9, filter: "blur(4px)" },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        filter: "blur(0px)",
        duration: 1,
        ease: "power3.out",
        stagger: 0.2,
        scrollTrigger: {
          trigger: "#about",
          start: "top 70%",
        },
      }
    );
  }, []);

  return (
    <section
      id="about"
      className="relative py-10 px-6 md:px-16 lg:px-24 bg-gradient-to-b from-[#0c0f25] to-[#121735] text-center text-white"
    >
      {/* Scroll animated Heading */}
<ScrollFloat
  animationDuration={1}
  ease='back.inOut(2)'
  scrollStart='center bottom+=50%'
  scrollEnd='bottom bottom-=40%'
  stagger={0.03}
>        About Sellestial DEVs
      </ScrollFloat>

      {/* Description paragraph */}
      <p className="mx-auto max-w-3xl text-lg text-gray-300 leading-relaxed mb-12">
        We are a passionate team of developers and designers committed to
        creating exceptional digital experiences. Our mission is to transform
        your ideas into powerful, scalable web solutions that drive business
        growth. With a vision to be the leading web development partner, we
        combine creativity with cutting‑edge technology to deliver results that
        exceed expectations.
      </p>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto">
        {features.map((f, i) => (
          <div
            key={i}
            ref={(el) => (cardsRef.current[i] = el)}
            className="cursor-target p-6 rounded-xl bg-gradient-to-b from-white/10 to-white/5 
            hover:scale-105 hover:shadow-xl hover:shadow-purple-700/30 
            transition-transform duration-300 ease-out"
          >
            <div className="text-5xl mb-4">{f.icon}</div>
            <h3 className="font-bold text-xl mb-2">{f.title}</h3>
            <p className="text-gray-400">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}