import React, { useState } from "react";
import NavBar from "../components/Nav/NavBar";
import { motion } from "framer-motion";
import logo from "../../src/assets/logo.png";
import Footer from "../components/Footer";

const Contact = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    message: "",
    honeypot: "", // Hidden field for bot detection
  });

  type FormFields =
    | "firstName"
    | "lastName"
    | "email"
    | "phoneNumber"
    | "message";
  type ErrorsType = Partial<Record<FormFields, string>>;

  const [errors, setErrors] = useState<ErrorsType>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [id]: value,
    }));
    if (errors[id as FormFields]) {
      setErrors((prevErrors) => {
        const newErrors = { ...prevErrors };
        delete newErrors[id as FormFields];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: ErrorsType = {};
    if (!formData.firstName.trim())
      newErrors.firstName = "First name is required.";
    if (!formData.lastName.trim())
      newErrors.lastName = "Last name is required.";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email address is invalid.";
    }
    if (!formData.message.trim()) newErrors.message = "Message is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // 1. HONEYPOT CHECK: If the hidden field is filled, ignore the bot
    if (formData.honeypot) {
      console.warn("Bot detected.");
      setSubmitMessage("Your message has been sent successfully!");
      return;
    }

    if (!validate()) {
      setSubmitMessage("Please correct the errors before submitting.");
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      const response = await fetch("https://formspree.io/f/mzegobvk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phoneNumber,
          message: formData.message,
        }),
      });

      if (response.ok) {
        setSubmitMessage("Your message has been sent successfully!");
        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phoneNumber: "",
          message: "",
          honeypot: "",
        });
        setErrors({});
      } else {
        throw new Error("Submission failed.");
      }
    } catch {
      setSubmitMessage("Error sending message. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 110,
        damping: 16,
        when: "beforeChildren" as const,
        staggerChildren: 0.08,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 14 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f1f2f6]">
      <NavBar />
      <main className="flex-grow flex items-center justify-center py-5 md:py-10">
        <motion.div
          className="flex flex-col md:flex-row bg-white rounded-xl md:rounded-2xl shadow-xl overflow-hidden max-w-6xl w-full mx-3 sm:mx-4 md:mx-auto border border-slate-200/80"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left Section: Brand & Pitch */}
          <div className="w-full md:w-1/2 bg-gradient-to-r from-[#1a202c] to-gray-950/85 text-white p-5 sm:p-8 md:p-16 flex flex-col justify-between relative overflow-hidden">
            <motion.div
              className="flex items-center justify-between md:block md:absolute md:top-8 md:left-8"
              variants={itemVariants}
            >
              <a href="/" className="inline-flex items-center gap-2.5">
                <img
                  src={logo}
                  alt="Clique Mambas logo"
                  className="h-11 sm:h-14 md:h-16 lg:h-20 w-auto max-w-full rounded-md object-contain"
                />
                <span className="text-sm font-bold tracking-wide uppercase md:hidden">
                  Clique Mambas
                </span>
              </a>
            </motion.div>

            <motion.div className="relative z-10" variants={itemVariants}>
              <p className="text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-amber-400 mt-4 md:mt-20 mb-1.5">
                Get In Touch
              </p>
              <h1 className="text-2xl sm:text-3xl md:text-6xl font-serif leading-tight mb-2 md:mb-8">
                We'd love to <br className="hidden sm:inline" /> hear from you.
              </h1>
            </motion.div>
          </div>

          {/* Right Section: Contact Form */}
          <div className="w-full md:w-1/2 p-5 sm:p-8 md:p-16 bg-white">
            <motion.h2
              className="text-xl sm:text-2xl md:text-4xl font-semibold mb-5 md:mb-10 text-gray-800"
              variants={itemVariants}
            >
              Contact us
            </motion.h2>

            <form className="space-y-4 md:space-y-6" onSubmit={handleSubmit}>
              {/* Honeypot */}
              <input
                type="text"
                id="honeypot"
                tabIndex={-1}
                autoComplete="off"
                value={formData.honeypot}
                onChange={handleChange}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                <motion.div variants={itemVariants}>
                  <label
                    htmlFor="firstName"
                    className="block text-[11px] md:text-sm font-medium text-gray-700 uppercase tracking-wide"
                  >
                    FIRST NAME
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={`mt-1 block w-full px-0.5 py-1.5 text-sm md:text-base border-0 border-b-2 ${
                      errors.firstName ? "border-red-500" : "border-gray-300"
                    } focus:ring-0 focus:border-black placeholder-gray-400 text-gray-900 focus:outline-none transition-colors duration-200`}
                  />
                  {errors.firstName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.firstName}
                    </p>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label
                    htmlFor="lastName"
                    className="block text-[11px] md:text-sm font-medium text-gray-700 uppercase tracking-wide"
                  >
                    LAST NAME
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={`mt-1 block w-full px-0.5 py-1.5 text-sm md:text-base border-0 border-b-2 ${
                      errors.lastName ? "border-red-500" : "border-gray-300"
                    } focus:ring-0 focus:border-black placeholder-gray-400 text-gray-900 focus:outline-none transition-colors duration-200`}
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.lastName}
                    </p>
                  )}
                </motion.div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                <motion.div variants={itemVariants}>
                  <label
                    htmlFor="email"
                    className="block text-[11px] md:text-sm font-medium text-gray-700 uppercase tracking-wide"
                  >
                    EMAIL
                  </label>
                  <input
                    type="email"
                    id="email"
                    placeholder="Enter email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className={`mt-1 block w-full px-0.5 py-1.5 text-sm md:text-base border-0 border-b-2 ${
                      errors.email ? "border-red-500" : "border-gray-300"
                    } focus:ring-0 focus:border-black placeholder-gray-400 text-gray-900 focus:outline-none transition-colors duration-200`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">{errors.email}</p>
                  )}
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label
                    htmlFor="phoneNumber"
                    className="block text-[11px] md:text-sm font-medium text-gray-700 uppercase tracking-wide"
                  >
                    PHONE NUMBER
                  </label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    placeholder="Enter phone number"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="mt-1 block w-full px-0.5 py-1.5 text-sm md:text-base border-0 border-b-2 border-gray-300 focus:ring-0 focus:border-black placeholder-gray-400 text-gray-900 focus:outline-none transition-colors duration-200"
                  />
                </motion.div>
              </div>

              <motion.div variants={itemVariants}>
                <label
                  htmlFor="message"
                  className="block text-[11px] md:text-sm font-medium text-gray-700 uppercase tracking-wide"
                >
                  MESSAGE
                </label>
                <textarea
                  id="message"
                  placeholder="Enter your message"
                  value={formData.message}
                  onChange={handleChange}
                  rows={3}
                  disabled={isSubmitting}
                  className={`mt-1 block w-full px-0.5 py-1.5 text-sm md:text-base border-0 border-b-2 ${
                    errors.message ? "border-red-500" : "border-gray-300"
                  } focus:ring-0 focus:border-black placeholder-gray-400 text-gray-900 resize-y focus:outline-none transition-colors duration-200`}
                />
                {errors.message && (
                  <p className="text-red-500 text-xs mt-1">{errors.message}</p>
                )}
              </motion.div>

              {submitMessage && (
                <motion.p
                  className={`text-xs md:text-sm ${
                    submitMessage.includes("successfully")
                      ? "text-green-600"
                      : "text-red-600"
                  } mt-1`}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {submitMessage}
                </motion.p>
              )}

              <motion.button
                type="submit"
                className="mt-4 md:mt-8 flex items-center text-sm md:text-lg font-semibold text-gray-900 group disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
                disabled={isSubmitting}
                variants={itemVariants}
                whileHover={{ x: 5 }}
              >
                {isSubmitting ? "Submitting..." : "Submit"}
                <span className="ml-2 transition-transform duration-200 group-hover:translate-x-1">
                  →
                </span>
              </motion.button>
            </form>

            <motion.div
              className="mt-7 md:mt-16 pt-4 md:pt-8 border-t border-gray-200"
              variants={itemVariants}
            >
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-gray-500 text-xs md:text-sm">
                <a
                  href="mailto:cliquemambasmbb@gmail.com"
                  className="hover:text-gray-800 break-all"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  cliquemambasmbb@gmail.com
                </a>
                <a
                  href="https://www.instagram.com/cliquemambas/"
                  className="hover:text-gray-800"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram
                </a>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Contact;
