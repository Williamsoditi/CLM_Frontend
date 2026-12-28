import { Fragment, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { NavBarMenu } from "../../MockData/NavData";
import { MdClose, MdKeyboardArrowDown, MdChevronRight } from "react-icons/md";
import { Link, useLocation } from "react-router-dom";
import logo from "../../assets/logo.png";

interface ResponsiveMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

const DROPDOWN_TITLES = ["Schedule", "Roster", "Results", "News"];

const ResponsiveMenu: React.FC<ResponsiveMenuProps> = ({ isOpen, onClose }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const location = useLocation();

  const primaryItems = NavBarMenu.filter(
    (item) => !DROPDOWN_TITLES.includes(item.title)
  );

  const dropdownItems = NavBarMenu.filter((item) =>
    DROPDOWN_TITLES.includes(item.title)
  );

  const isDropdownActive = dropdownItems.some(
    (item) => item.link === location.pathname
  );

  const handleLinkClick = () => {
    setDropdownOpen(false);
    onClose();
  };

  const renderMenuItem = (
    item: (typeof NavBarMenu)[number],
    isSubItem = false
  ) => {
    const isActive = !item.target && location.pathname === item.link;

    const baseClasses = isSubItem
      ? `flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-all ${
          isActive
            ? "bg-amber-500/15 text-amber-400"
            : "text-gray-300 hover:bg-white/5 hover:text-white"
        }`
      : `flex items-center justify-between py-3 px-3 rounded-xl text-base font-semibold tracking-wide transition-all ${
          isActive
            ? "bg-amber-500/15 text-amber-400"
            : "text-white hover:bg-white/5 hover:text-amber-400"
        }`;

    const content = (
      <>
        <span>{item.title}</span>
        {item.target ? (
          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
            External
          </span>
        ) : (
          <MdChevronRight
            className={`text-lg transition-transform ${
              isActive ? "text-amber-400 translate-x-0.5" : "text-gray-500"
            }`}
          />
        )}
      </>
    );

    if (item.target) {
      return (
        <a
          href={item.link}
          target={item.target}
          rel={item.rel}
          onClick={handleLinkClick}
          className={baseClasses}
        >
          {content}
        </a>
      );
    }

    return (
      <Link to={item.link} onClick={handleLinkClick} className={baseClasses}>
        {content}
      </Link>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dimmed Blurred Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleLinkClick}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          />

          {/* Floating Dark Card Panel */}
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="fixed top-24 left-4 right-4 z-50 lg:hidden rounded-2xl bg-[#1a202c]/95 backdrop-blur-xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            {/* Subtle Top Amber Accent Line */}
            <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-amber-400 to-blue-600" />

            {/* Header Bar with Team Logo */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
              <Link
                to="/"
                onClick={handleLinkClick}
                className="flex items-center gap-2.5"
              >
                <img
                  src={logo}
                  alt="Team logo"
                  className="h-10 w-auto rounded-md object-contain"
                />
              </Link>

              <button
                type="button"
                onClick={handleLinkClick}
                aria-label="Close menu"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <MdClose className="text-2xl" />
              </button>
            </div>

            {/* Menu List: Home -> About -> Team -> Programs -> Contact */}
            <div className="p-4 max-h-[calc(100vh-9rem)] overflow-y-auto">
              <ul className="flex flex-col gap-1">
                {primaryItems.map((item) => (
                  <Fragment key={item.id}>
                    <li
                      className={
                        item.title === "Contact"
                          ? "mt-1 pt-1 border-t border-white/10"
                          : ""
                      }
                    >
                      {renderMenuItem(item)}
                    </li>

                    {item.title === "About" && dropdownItems.length > 0 && (
                      <li>
                        <button
                          type="button"
                          onClick={() => setDropdownOpen((prev) => !prev)}
                          aria-expanded={dropdownOpen}
                          className={`w-full flex items-center justify-between py-3 px-3 rounded-xl text-base font-semibold tracking-wide transition-all cursor-pointer ${
                            isDropdownActive || dropdownOpen
                              ? "bg-white/5 text-amber-400"
                              : "text-white hover:bg-white/5 hover:text-amber-400"
                          }`}
                        >
                          <span>Team</span>
                          <MdKeyboardArrowDown
                            className={`text-2xl transition-transform duration-200 ${
                              dropdownOpen
                                ? "rotate-180 text-amber-400"
                                : "text-gray-400"
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {dropdownOpen && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: "easeInOut" }}
                              className="overflow-hidden mt-1.5 ml-2 pl-3 border-l-2 border-amber-500/50 flex flex-col gap-1"
                            >
                              {dropdownItems.map((subItem) => (
                                <li key={subItem.id}>
                                  {renderMenuItem(subItem, true)}
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </li>
                    )}
                  </Fragment>
                ))}
              </ul>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ResponsiveMenu;