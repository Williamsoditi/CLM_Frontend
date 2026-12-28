import { Fragment, useState, useEffect, useRef } from "react";
import { MdMenu, MdClose, MdKeyboardArrowDown } from "react-icons/md";
import logo from "../../assets/logo.png";
import { NavBarMenu } from "../../MockData/NavData";
import ResponsiveMenu from "./ResponsiveMenu";
import { Link, useLocation } from "react-router-dom";

const DROPDOWN_TITLES = ["Schedule", "Roster", "Results", "News"];

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement | null>(null);
  const location = useLocation();

  const toggleMenu = () => setIsOpen((prev) => !prev);
  const closeMenu = () => setIsOpen(false);
  const closeDropdown = () => setDropdownOpen(false);

  useEffect(() => {
    setIsOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const dropdownItems = NavBarMenu.filter((item) =>
    DROPDOWN_TITLES.includes(item.title)
  );

  const primaryMenuItems = NavBarMenu.filter(
    (item) => !DROPDOWN_TITLES.includes(item.title)
  );

  const isDropdownActive = dropdownItems.some(
    (item) => item.link === location.pathname
  );

  const renderNavLink = (
    item: (typeof NavBarMenu)[number],
    extraClasses = "",
    onClickExtra?: () => void
  ) => {
    const isActive = !item.target && location.pathname === item.link;
    const activeClasses = isActive ? "text-amber-500" : "";

    if (item.target) {
      return (
        <a
          href={item.link}
          target={item.target}
          rel={item.rel}
          onClick={onClickExtra}
          className={`${extraClasses} ${activeClasses}`}
        >
          {item.title}
        </a>
      );
    }

    return (
      <Link
        to={item.link}
        onClick={onClickExtra}
        className={`${extraClasses} ${activeClasses}`}
      >
        {item.title}
      </Link>
    );
  };

  const topLinkClasses = `
    inline-block
    py-1
    text-white
    hover:text-amber-500
    relative
    transition-colors
    after:content-['']
    after:absolute
    after:w-full
    after:h-[2px]
    after:bottom-0
    after:left-0
    after:bg-amber-500
    after:scale-x-0
    after:origin-left
    after:transition-transform
    after:duration-300
    after:ease-out
    hover:after:scale-x-100
  `;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#1a202c]/95 backdrop-blur-md border-b border-white/10 shadow-md">
      <nav
        aria-label="Primary Navigation"
        className="container mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-2.5"
      >
        {/* LOGO SECTION */}
        <Link to="/" className="flex items-center shrink-0 focus:outline-none">
          <img
            src={logo}
            alt="Clique Mambas logo"
            className="navbar-logo h-14 sm:h-16 md:h-20 w-auto max-w-full rounded-md object-contain"
          />
        </Link>

        {/* DESKTOP MENU SECTION */}
        <div className="hidden lg:block">
          <ul className="flex items-center gap-7 font-semibold text-sm xl:text-base">
            {primaryMenuItems.map((item) => (
              <Fragment key={item.id}>
                <li>{renderNavLink(item, topLinkClasses)}</li>

                {item.title === "About" && dropdownItems.length > 0 && (
                  <li className="relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setDropdownOpen((prev) => !prev)}
                      aria-expanded={dropdownOpen}
                      aria-haspopup="menu"
                      className={`flex items-center gap-1 py-1 transition-colors cursor-pointer ${
                        isDropdownActive || dropdownOpen
                          ? "text-amber-500"
                          : "text-white hover:text-amber-500"
                      }`}
                    >
                      <span>Team</span>
                      <MdKeyboardArrowDown
                        className={`text-xl transition-transform duration-200 ${
                          dropdownOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {dropdownOpen && (
                      <ul
                        role="menu"
                        className="absolute right-0 mt-3 w-48 rounded-xl bg-[#232a38] border border-white/10 py-2 shadow-2xl z-50"
                      >
                        {dropdownItems.map((subItem) => (
                          <li key={subItem.id} role="none">
                            {renderNavLink(
                              subItem,
                              "block px-4 py-2.5 text-sm text-white hover:bg-white/10 hover:text-amber-400 transition-colors",
                              closeDropdown
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )}
              </Fragment>
            ))}
          </ul>
        </div>

        {/* MOBILE HAMBURGER BUTTON */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-white hover:text-amber-400 hover:bg-white/10 transition-colors cursor-pointer"
        >
          {isOpen ? (
            <MdClose className="text-3xl" />
          ) : (
            <MdMenu className="text-3xl" />
          )}
        </button>
      </nav>

      {/* MOBILE DRAWER */}
      <ResponsiveMenu isOpen={isOpen} onClose={closeMenu} />
    </header>
  );
};

export default NavBar;