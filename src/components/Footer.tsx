import { Box, Typography, Grid, IconButton, Link } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion } from "framer-motion";
import { Link as RouterLink } from "react-router-dom";
import InstagramIcon from "@mui/icons-material/Instagram";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import logo from "../assets/logo.png";
import { NavBarMenu } from "../MockData/NavData";

const TEAM_TITLES = ["Schedule", "Roster", "Results", "News"];
const MAILTO_LINK =
  "mailto:cliquemambasmbb@gmail.com?subject=Clique%20Mambas%20Inquiry";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/cliquemambas/",
    icon: <InstagramIcon fontSize="small" />,
    external: true,
  },
  {
    name: "Email",
    href: "mailto:cliquemambasmbb@gmail.com",
    icon: <MailOutlineIcon fontSize="small" />,
    external: false,
  },
];

const theme = createTheme({
  palette: {
    primary: {
      main: "#f59e0b",
    },
    secondary: {
      main: "#2563eb",
    },
    background: {
      default: "#1a202c",
      paper: "#232a38",
    },
    text: {
      primary: "#edf2f7",
      secondary: "#a0aec0",
    },
  },
  typography: {
    fontFamily: "Poppins, sans-serif",
    h6: {
      fontFamily: "Raleway, sans-serif",
      fontWeight: 700,
      fontSize: "0.95rem",
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "#f59e0b",
      marginBottom: "1.1rem",
    },
    body2: {
      color: "#cbd5e0",
      fontSize: "0.92rem",
      lineHeight: 1.65,
    },
  },
});

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

const Footer = () => {
  const clubLinks = NavBarMenu.filter(
    (item) => !TEAM_TITLES.includes(item.title)
  );
  const teamLinks = NavBarMenu.filter((item) =>
    TEAM_TITLES.includes(item.title)
  );

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const renderFooterLink = (item: (typeof NavBarMenu)[number]) => {
    const linkStyles = {
      display: "inline-flex",
      alignItems: "center",
      color: "#cbd5e0",
      fontSize: "0.95rem",
      textDecoration: "none",
      paddingLeft: 0,
      marginLeft: 0,
      transition: "color 0.2s ease",
      "& .chevron": {
        width: 0,
        opacity: 0,
        overflow: "hidden",
        marginRight: 0,
        transform: "translateX(-4px)",
        transition: "all 0.2s ease",
        color: "#f59e0b",
      },
      "&:hover": {
        color: "#f59e0b",
      },
      "&:hover .chevron": {
        width: "18px",
        opacity: 1,
        marginRight: "4px",
        transform: "translateX(0)",
      },
    };

    if (item.target) {
      return (
        <Link
          href={item.link}
          target={item.target}
          rel={item.rel}
          sx={linkStyles}
        >
          <ChevronRightIcon className="chevron" fontSize="small" />
          <span>{item.title}</span>
        </Link>
      );
    }

    return (
      <Link component={RouterLink} to={item.link} sx={linkStyles}>
        <ChevronRightIcon className="chevron" fontSize="small" />
        <span>{item.title}</span>
      </Link>
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <Box
        component={motion.footer}
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        sx={{
          position: "relative",
          overflow: "hidden",
          backgroundColor: "background.default",
          color: "text.primary",
          pt: { xs: 7, md: 9 },
          pb: { xs: 4, md: 5 },
          px: { xs: 3, sm: 6, md: 10 },
        }}
      >
        {/* Top Gradient Accent Strip */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "4px",
            background:
              "linear-gradient(90deg, #f59e0b 0%, #fbbf24 50%, #2563eb 100%)",
          }}
        />

        {/* Subtle Ambient Background Glow */}
        <Box
          sx={{
            position: "absolute",
            top: "-120px",
            right: "-120px",
            width: "320px",
            height: "320px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(245,158,11,0.08) 0%, rgba(26,32,44,0) 70%)",
            pointerEvents: "none",
          }}
        />

        <Box sx={{ maxWidth: "1280px", mx: "auto", position: "relative" }}>
          <Grid container spacing={{ xs: 4, md: 6 }}>
            {/* Brand & Tagline Column */}
            <Grid size={{ xs: 12, md: 4 }}>
              <motion.div variants={itemVariants}>
                <Box
                  component={RouterLink}
                  to="/"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 2,
                    textDecoration: "none",
                    mb: 2,
                  }}
                >
                  <Box
                    component="img"
                    src={logo}
                    alt="Clique Mambas Logo"
                    sx={{
                      height: "76px",
                      width: "auto",
                      borderRadius: "10px",
                      transition: "transform 0.3s ease",
                      "&:hover": { transform: "scale(1.04)" },
                    }}
                  />
                  <Box>
                    <Typography
                      sx={{
                        fontFamily: "Raleway, sans-serif",
                        fontWeight: 800,
                        fontSize: "1.25rem",
                        color: "#ffffff",
                        letterSpacing: "0.03em",
                      }}
                    >
                      CLIQUE MAMBAS
                    </Typography>
                  </Box>
                </Box>

                <Typography variant="body2" sx={{ maxWidth: "330px", mb: 3 }}>
                  Uniting passion, discipline, and skill on the court. Follow
                  the squad, track every game, and join our journey to
                  greatness.
                </Typography>

                {/* Social Pills */}
                <Box sx={{ display: "flex", gap: 1.5 }}>
                  {SOCIAL_LINKS.map((social) => (
                    <IconButton
                      key={social.name}
                      aria-label={social.name}
                      href={social.href}
                      target={social.external ? "_blank" : undefined}
                      rel={social.external ? "noopener noreferrer" : undefined}
                      sx={{
                        color: "#edf2f7",
                        backgroundColor: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        borderRadius: "12px",
                        p: 1.2,
                        transition: "all 0.25s ease",
                        "&:hover": {
                          backgroundColor: "rgba(245, 158, 11, 0.15)",
                          borderColor: "#f59e0b",
                          color: "#f59e0b",
                          transform: "translateY(-3px)",
                        },
                      }}
                    >
                      {social.icon}
                    </IconButton>
                  ))}
                </Box>
              </motion.div>
            </Grid>

            {/* Club Links Column (Home, About, Programs, Contact) */}
            <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
              <motion.div variants={itemVariants}>
                <Typography variant="h6">Club</Typography>
                <Box
                  component="ul"
                  sx={{
                    listStyle: "none",
                    p: 0,
                    m: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 1.2,
                  }}
                >
                  {clubLinks.map((item) => (
                    <Box component="li" key={item.id} sx={{ p: 0, m: 0 }}>
                      {renderFooterLink(item)}
                    </Box>
                  ))}
                </Box>
              </motion.div>
            </Grid>

            {/* Team Hub Column (Schedule, Roster, Results, News) */}
            <Grid size={{ xs: 6, sm: 4, md: 2.5 }}>
              <motion.div variants={itemVariants}>
                <Typography variant="h6">Team Hub</Typography>
                <Box
                  component="ul"
                  sx={{
                    listStyle: "none",
                    p: 0,
                    m: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    gap: 1.2,
                  }}
                >
                  {teamLinks.map((item) => (
                    <Box component="li" key={item.id} sx={{ p: 0, m: 0 }}>
                      {renderFooterLink(item)}
                    </Box>
                  ))}
                </Box>
              </motion.div>
            </Grid>

            {/* Contact Card Column */}
            <Grid size={{ xs: 12, sm: 4, md: 3 }}>
              <motion.div variants={itemVariants}>
                <Typography variant="h6">Get In Touch</Typography>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: "16px",
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: "#a0aec0", fontSize: "0.82rem", mb: 0.5 }}
                  >
                    Official Team Inquiries
                  </Typography>
                  <Link
                    href="mailto:cliquemambasmbb@gmail.com"
                    sx={{
                      color: "#ffffff",
                      fontWeight: 600,
                      fontSize: "0.9rem",
                      textDecoration: "none",
                      wordBreak: "break-all",
                      transition: "color 0.2s ease",
                      "&:hover": { color: "#f59e0b" },
                    }}
                  >
                    cliquemambasmbb@gmail.com
                  </Link>

                  <Box
                    sx={{
                      mt: 2,
                      pt: 1.5,
                      borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                    }}
                  >
                    <Link
                      href={MAILTO_LINK}
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.5,
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        color: "#f59e0b",
                        textDecoration: "none",
                        "&:hover": { textDecoration: "underline" },
                      }}
                    >
                      <span>Send a message</span>
                      <ChevronRightIcon fontSize="small" />
                    </Link>
                  </Box>
                </Box>
              </motion.div>
            </Grid>
          </Grid>

          {/* Bottom Bar + Back to Top */}
          <motion.div variants={itemVariants}>
            <Box
              sx={{
                mt: { xs: 5, md: 7 },
                pt: 3,
                borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Typography variant="body2" sx={{ color: "#718096" }}>
                © {new Date().getFullYear()} Clique Mambas. All rights reserved.
              </Typography>

              <IconButton
                onClick={scrollToTop}
                aria-label="Back to top"
                sx={{
                  px: 2,
                  py: 0.8,
                  borderRadius: "999px",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  color: "#cbd5e0",
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  gap: 0.5,
                  transition: "all 0.25s ease",
                  "&:hover": {
                    backgroundColor: "rgba(245, 158, 11, 0.15)",
                    borderColor: "#f59e0b",
                    color: "#f59e0b",
                    transform: "translateY(-2px)",
                  },
                }}
              >
                <span>Back to top</span>
                <KeyboardArrowUpIcon fontSize="small" />
              </IconButton>
            </Box>
          </motion.div>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default Footer;