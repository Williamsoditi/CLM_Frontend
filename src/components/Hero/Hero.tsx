import { Link } from "react-router-dom";
import { FaInstagram, FaEnvelope } from "react-icons/fa";
import video from "../../assets/mambas_new.mp4";

const Hero = () => {
  return (
    <section
      id="home-section"
      className="relative isolate w-full min-h-[calc(100svh-5rem)] flex items-center overflow-hidden bg-[#0f172a]"
    >
      {/* Background Video */}
      <video
        className="absolute inset-0 h-full w-full object-cover object-center -z-20 pointer-events-none"
        src={video}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
      >
        Your browser does not support the video tag.
      </video>

      {/* Readability Gradient Overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/55 to-black/35"
      />

      {/* Hero Foreground Content */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 text-white text-left">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-amber-400 mb-3">
            Clique Mambas Basketball
          </p>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold leading-[1.12] tracking-tight mb-4 drop-shadow-lg">
            Dominate the Court. Join the Clique.
          </h1>

          <p className="text-base sm:text-lg md:text-xl font-normal text-slate-100/95 leading-relaxed mb-8 drop-shadow">
            Experience the thrill of victory with Clique Mambas. Elevate your
            game and be part of a winning legacy.
          </p>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
            <Link
              to="/about"
              className="inline-flex items-center justify-center bg-[#FF5722] hover:bg-[#e64a19] text-white font-semibold px-7 py-3 rounded-full shadow-lg shadow-[#FF5722]/25 transition-all duration-200 hover:-translate-y-0.5"
            >
              About Us
            </Link>

            <Link
              to="/schedule"
              className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 text-white border border-white/30 font-semibold px-7 py-3 rounded-full backdrop-blur-sm transition-all duration-200"
            >
              View Schedule
            </Link>
          </div>

          {/* Social & Contact Links */}
          <div className="flex items-center gap-6 mt-9">
            <a
              href="https://www.instagram.com/cliquemambas/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Clique Mambas on Instagram"
              className="text-white/85 hover:text-pink-400 transition-transform duration-200 hover:scale-110"
            >
              <FaInstagram className="text-2xl sm:text-3xl" />
            </a>

            <a
              href="mailto:cliquemambasmbb@gmail.com"
              aria-label="Email Clique Mambas"
              className="text-white/85 hover:text-amber-400 transition-transform duration-200 hover:scale-110"
            >
              <FaEnvelope className="text-2xl sm:text-3xl" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;