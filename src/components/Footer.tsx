import { Box, Typography, Grid, IconButton, Link } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion } from "framer-motion";
import { Link as RouterLink } from "react-router-dom";
import InstagramIcon from "@mui/icons-material/Instagram";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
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
      fontSize: "0.78rem",
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "#f59e0b",
      marginBottom: "0.65rem",
      "@media (min-width:900px)": {
        fontSize: "0.95rem",
        marginBottom: "1.1rem",
      },
    },
    body2: {
      color: "#cbd5e0",
      fontSize: "0.82rem",
      lineHeight: 1.55,
      "@media (min-width:900px)": {
        fontSize: "0.92rem",
        lineHeight: 1.65,
      },
    },
  },
});

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const Footer = () => {
  const clubLinks = NavBarMenu.filter(
    (item) => !TEAM_TITLES.includes(item.title)
  );
  const teamLinks = NavBarMenu.filter((item) =>
    TEAM_TITLES.includes(item.title)
  );


  const renderFooterLink = (
    item: (typeof NavBarMenu)[number] & { target?: string; rel?: string }
  ) => {
    const linkStyles = {
      display: "inline-flex",
      alignItems: "center",
      color: "#cbd5e0",
      fontSize: { xs: "0.84rem", md: "0.95rem" },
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
        viewport={{ once: true, amount: "some" }}
        sx={{
          position: "relative",
          overflow: "hidden",
          mt: "auto",
          backgroundColor: "background.default",
          color: "text.primary",
          pt: { xs: 4, md: 8 },
          pb: { xs: 2.5, md: 4.5 },
          px: { xs: 2.5, sm: 5, md: 10 },
        }}
      >
        {/* Top Gradient Accent Strip */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "3px",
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
          <Grid container spacing={{ xs: 2.5, md: 5 }}>
            {/* Brand & Tagline Column */}
            <Grid size={{ xs: 12, md: 4 }}>
              <motion.div variants={itemVariants}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1.5,
                    mb: { xs: 1, md: 2 },
                  }}
                >
                  <Box
                    component={RouterLink}
                    to="/"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: { xs: 1.25, md: 2 },
                      textDecoration: "none",
                    }}
                  >
                    <Box
                      component="img"
                      src={logo}
                      alt="Clique Mambas Logo"
                      sx={{
                        height: { xs: "44px", md: "72px" },
                        width: "auto",
                        borderRadius: "8px",
                        transition: "transform 0.3s ease",
                        "&:hover": { transform: "scale(1.04)" },
                      }}
                    />
                    <Typography
                      sx={{
                        fontFamily: "Raleway, sans-serif",
                        fontWeight: 800,
                        fontSize: { xs: "1.05rem", md: "1.25rem" },
                        color: "#ffffff",
                        letterSpacing: "0.03em",
                      }}
                    >
                      CLIQUE MAMBAS
                    </Typography>
                  </Box>

                  {/* Inline Social Pills on Mobile */}
                  <Box sx={{ display: { xs: "flex", md: "none" }, gap: 1 }}>
                    {SOCIAL_LINKS.map((social) => (
                      <IconButton
                        key={social.name}
                        aria-label={social.name}
                        size="small"
                        href={social.href}
                        target={social.external ? "_blank" : undefined}
                        rel={
                          social.external ? "noopener noreferrer" : undefined
                        }
                        sx={{
                          color: "#edf2f7",
                          backgroundColor: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.1)",
                          borderRadius: "10px",
                          p: 0.9,
                          "&:hover": {
                            backgroundColor: "rgba(245, 158, 11, 0.15)",
                            borderColor: "#f59e0b",
                            color: "#f59e0b",
                          },
                        }}
                      >
                        {social.icon}
                      </IconButton>
                    ))}
                  </Box>
                </Box>

                <Typography
                  variant="body2"
                  sx={{ maxWidth: "330px", mb: { xs: 0, md: 3 } }}
                >
                  Uniting passion, discipline, and skill on the court. Follow
                  the squad, track every game, and join our journey to
                  greatness.
                </Typography>

                {/* Desktop Social Pills */}
                <Box sx={{ display: { xs: "none", md: "flex" }, gap: 1.5 }}>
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

            {/* Club Links Column */}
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
                    gap: { xs: 0.65, md: 1.2 },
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

            {/* Team Hub Column */}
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
                    gap: { xs: 0.65, md: 1.2 },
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
                    p: { xs: 1.5, md: 2.5 },
                    borderRadius: "14px",
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    backdropFilter: "blur(8px)",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: "#a0aec0", fontSize: "0.78rem", mb: 0.25 }}
                  >
                    Official Team Inquiries
                  </Typography>
                  <Link
                    href="mailto:cliquemambasmbb@gmail.com"
                    sx={{
                      color: "#ffffff",
                      fontWeight: 600,
                      fontSize: { xs: "0.82rem", md: "0.9rem" },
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
                      mt: { xs: 1, md: 2 },
                      pt: { xs: 1, md: 1.5 },
                      borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                    }}
                  >
                    <Link
                      href={MAILTO_LINK}
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 0.5,
                        fontSize: "0.82rem",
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
                mt: { xs: 2.5, md: 6 },
                pt: { xs: 1.75, md: 3 },
                borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.25,
              }}
            >
              <Typography
                variant="body2"
                sx={{ color: "#718096", fontSize: "0.78rem" }}
              >
                © {new Date().getFullYear()} Clique Mambas. All rights reserved.
              </Typography>
            </Box>
          </motion.div>
        </Box>
      </Box>
    </ThemeProvider>
  );
};

export default Footer;