import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import {
  Container,
  Typography,
  Box,
  Grid,
  Avatar,
  Paper,
  Stack,
  Divider,
  Chip,
  useMediaQuery,
  CssBaseline,
  CircularProgress,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion, AnimatePresence } from "framer-motion";
import { styled } from "@mui/system";

// Image Imports
import dukeImg from "../assets/duke.jpeg";
import coachImg from "../assets/coach.jpeg";
import brianImg from "../assets/brian.jpeg";
import act1 from "../assets/act1.jpeg";
import act2 from "../assets/act2.jpeg";
import act3 from "../assets/act3.jpeg";
import act4 from "../assets/act4.jpeg";
import sielteam from "../assets/sielteam.jpeg";

// Icons
import MilitaryTechIcon from "@mui/icons-material/MilitaryTech";
import VerifiedIcon from "@mui/icons-material/Verified";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

import NavBar from "../components/Nav/NavBar";
import Footer from "../components/Footer";

const displayFont = "'Barlow Condensed', 'Raleway', 'Oswald', sans-serif";
const bodyFont = "'Plus Jakarta Sans', 'Inter', 'Poppins', sans-serif";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#f59e0b", contrastText: "#1a202c" },
    secondary: { main: "#1a202c" },
    background: { default: "#F8FAFC", paper: "#ffffff" },
    text: {
      primary: "#0F172A",
      secondary: "#475569",
    },
  },
  typography: {
    fontFamily: bodyFont,
    h2: {
      fontFamily: displayFont,
      fontWeight: 900,
      letterSpacing: "0.02em",
      lineHeight: 1.02,
      textTransform: "uppercase",
    },
    h4: {
      fontFamily: displayFont,
      fontWeight: 800,
      fontSize: "1.6rem",
      letterSpacing: "0.01em",
      lineHeight: 1.15,
      color: "#0F172A",
      textTransform: "uppercase",
      "@media (min-width:600px)": { fontSize: "2rem" },
      "@media (min-width:900px)": { fontSize: "2.35rem" },
    },
    h5: {
      fontFamily: displayFont,
      fontWeight: 800,
      letterSpacing: "0.01em",
    },
    h6: {
      fontFamily: bodyFont,
      fontWeight: 700,
      fontSize: "0.95rem",
      letterSpacing: "-0.01em",
      color: "#0F172A",
      "@media (min-width:900px)": { fontSize: "1.1rem" },
    },
    overline: {
      fontFamily: bodyFont,
      fontWeight: 800,
      fontSize: "0.68rem",
      letterSpacing: "0.18em",
      color: "#d97706",
      textTransform: "uppercase",
      display: "block",
      "@media (min-width:900px)": { fontSize: "0.75rem" },
    },
    body1: {
      fontFamily: bodyFont,
      lineHeight: 1.7,
      color: "#475569",
      fontSize: "0.92rem",
      "@media (min-width:600px)": { fontSize: "0.98rem" },
      "@media (min-width:900px)": { fontSize: "1.0625rem", lineHeight: 1.8 },
    },
    body2: {
      fontFamily: bodyFont,
      lineHeight: 1.6,
      color: "#64748B",
      fontSize: "0.84rem",
      "@media (min-width:900px)": { fontSize: "0.925rem" },
    },
  },
});

// --- STYLED COMPONENTS ---
const GlassPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(5.5),
  borderRadius: "24px",
  backdropFilter: "blur(12px)",
  backgroundColor: "#ffffff",
  border: "1px solid #E2E8F0",
  boxShadow: "0 12px 40px rgba(15, 23, 42, 0.05)",
  [theme.breakpoints.down("sm")]: {
    padding: theme.spacing(2.5),
    borderRadius: "18px",
  },
}));

const GalleryItem = styled(motion.div)(({ theme }) => ({
  position: "relative",
  borderRadius: "18px",
  overflow: "hidden",
  height: "350px",
  cursor: "pointer",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.1)",
  [theme.breakpoints.down("sm")]: {
    height: "220px",
    borderRadius: "14px",
  },
  "& img": {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "transform 0.6s cubic-bezier(0.33, 1, 0.68, 1)",
  },
  "&:hover img": {
    transform: "scale(1.08)",
  },
  "&:hover .overlay": {
    opacity: 1,
  },
}));

const ImageOverlay = styled(Box)(({ theme }) => ({
  position: "absolute",
  inset: 0,
  background:
    "linear-gradient(to top, rgba(15, 23, 42, 0.92) 0%, rgba(15, 23, 42, 0.35) 55%, transparent 100%)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-end",
  padding: "24px",
  opacity: 0,
  transition: "opacity 0.35s ease",
  color: "white",
  [theme.breakpoints.down("sm")]: {
    padding: "16px",
  },
}));

// --- TYPES ---
type GalleryData = {
  id: number;
  caption: string;
  image_url: string;
};

const carouselImages = [act1, act2, act3, act4, sielteam];
const teamLeadership = [
  {
    name: "Duke Mairura",
    role: "Team Captain",
    img: dukeImg,
    tag: "Elite Guard",
  },
  {
    name: "Mshilla Rose",
    role: "Head Coach",
    img: coachImg,
    tag: "Pro Tactician",
  },
  {
    name: "Brian Wakho",
    role: "Team Operations",
    img: brianImg,
    tag: "Operations",
  },
];

const About = () => {
  const [idx, setIdx] = useState(0);
  const [gallery, setGallery] = useState<GalleryData[]>([]);
  const [loading, setLoading] = useState(true);
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axiosInstance.get("gallery/");
        setGallery(response.data.slice(0, 6));
      } catch (err) {
        console.error("Error fetching gallery for about page:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    const timer = setInterval(
      () => setIdx((prev) => (prev + 1) % carouselImages.length),
      6000,
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          bgcolor: "background.default",
        }}
      >
        <NavBar />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            pb: { xs: 6, md: 10 },
          }}
        >
          {/* HERO SECTION */}
          <Box
            sx={{
              position: "relative",
              height: { xs: "42vh", sm: "52vh", md: "68vh" },
              minHeight: { xs: 280, md: 420 },
              overflow: "hidden",
              mb: { xs: 5, md: 9 },
            }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={idx}
                src={carouselImages[idx]}
                initial={{ scale: 1.08, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.1 }}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </AnimatePresence>

            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(to top, rgba(26, 32, 44, 0.92) 0%, rgba(26, 32, 44, 0.55) 50%, rgba(26, 32, 44, 0.35) 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                p: { xs: 2, md: 3 },
              }}
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <Typography
                  variant="overline"
                  sx={{
                    color: "#fbbf24",
                    mb: { xs: 1, md: 1.5 },
                    letterSpacing: { xs: "0.2em", md: "0.28em" },
                  }}
                >
                  Est. 2023 • Nairobi, Kenya
                </Typography>
                <Typography
                  variant={isMobile ? "h4" : "h2"}
                  sx={{
                    color: "#ffffff",
                    fontFamily: displayFont,
                    fontWeight: 900,
                    fontSize: { xs: "2.25rem", sm: "3.5rem", md: "5rem" },
                    letterSpacing: "0.03em",
                    textTransform: "uppercase",
                    lineHeight: 1,
                    mb: { xs: 1.25, md: 2 },
                  }}
                >
                  Clique{" "}
                  <Box component="span" sx={{ color: "#f59e0b" }}>
                    Mambas
                  </Box>
                </Typography>
                <Typography
                  sx={{
                    color: "rgba(255, 255, 255, 0.85)",
                    fontSize: { xs: "0.8rem", sm: "0.95rem", md: "1.125rem" },
                    fontWeight: 500,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                  }}
                >
                  Men&apos;s Elite Basketball Club
                </Typography>
              </motion.div>
            </Box>
          </Box>

          <Container maxWidth="lg">
            {/* SECTION 1: CORE STORY */}
            <Box sx={{ mb: { xs: 5, md: 11 } }}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <GlassPaper>
                  <Typography variant="overline" sx={{ mb: 0.75 }}>
                    Our Identity
                  </Typography>
                  <Typography variant="h4" sx={{ mb: { xs: 1.75, md: 3 } }}>
                    More Than A Club
                  </Typography>
                  <Box sx={{ maxWidth: "72ch" }}>
                    <Typography variant="body1" paragraph>
                      The Clique Mambas represent the pinnacle of regional
                      basketball excellence. Competing in the{" "}
                      <Box
                        component="strong"
                        sx={{ color: "#0F172A", fontWeight: 700 }}
                      >
                        Kenya National Basketball League – Division 1
                      </Box>
                      , we are committed to raising the standard of the local
                      game.
                    </Typography>
                    <Typography variant="body1" sx={{ mb: 0 }}>
                      Our{" "}
                      <Box
                        component="span"
                        sx={{ color: "#d97706", fontWeight: 700 }}
                      >
                        &ldquo;Mamba Mentality&rdquo;
                      </Box>{" "}
                      framework blends disciplined tactical execution—built on
                      split-action offenses and aggressive defensive
                      trapping—with a community-first commitment to holistic
                      player development.
                    </Typography>
                  </Box>
                </GlassPaper>
              </motion.div>
            </Box>

            {/* SECTION 2: ACCOLADES */}
            <Box sx={{ width: "100%", mb: { xs: 5, md: 12 } }}>
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 2.5, md: 6 },
                    borderRadius: { xs: "18px", md: "24px" },
                    bgcolor: "#ffffff",
                    border: "1px solid #E2E8F0",
                    borderTop: "5px solid #f59e0b",
                    boxShadow: "0 20px 50px rgba(15, 23, 42, 0.05)",
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={{ xs: 1.5, md: 2 }}
                    sx={{ mb: { xs: 2.5, md: 4 } }}
                  >
                    <Box
                      sx={{
                        width: { xs: 40, md: 48 },
                        height: { xs: 40, md: 48 },
                        borderRadius: "12px",
                        bgcolor: "rgba(245, 158, 11, 0.12)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <MilitaryTechIcon
                        sx={{ fontSize: { xs: 24, md: 30 }, color: "#d97706" }}
                      />
                    </Box>
                    <Box>
                      <Typography variant="overline">Trophy Case</Typography>
                      <Typography variant="h4">Accolades History</Typography>
                    </Box>
                  </Stack>

                  <Stack spacing={0}>
                    {[
                      {
                        year: "2023/2024",
                        league: "Street League",
                        status: "Runners Up",
                        win: false,
                      },
                      {
                        year: "2023",
                        league: "Division 2",
                        status: "Runners Up",
                        win: false,
                      },
                      {
                        year: "2022",
                        league: "NBA League",
                        status: "Runners Up",
                        win: false,
                      },
                      {
                        year: "2021",
                        league: "Peace Cup",
                        status: "Champions",
                        win: true,
                      },
                      {
                        year: "2021/2022",
                        league: "Street League",
                        status: "Champions",
                        win: true,
                      },
                    ].map((item, i) => (
                      <Box key={i}>
                        <motion.div
                          whileHover={{ x: 8 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              py: { xs: 1.75, md: 2.75 },
                              px: { xs: 1, md: 3 },
                              borderRadius: "12px",
                              bgcolor: item.win
                                ? "rgba(245, 158, 11, 0.06)"
                                : "transparent",
                              transition: "background-color 0.2s ease",
                              "&:hover": {
                                bgcolor: item.win
                                  ? "rgba(245, 158, 11, 0.1)"
                                  : "#F8FAFC",
                              },
                            }}
                          >
                            <Typography
                              sx={{
                                fontFamily: displayFont,
                                fontWeight: 800,
                                fontSize: { xs: "1rem", md: "1.45rem" },
                                fontVariantNumeric: "tabular-nums",
                                color: item.win ? "#d97706" : "#94A3B8",
                                minWidth: { xs: 88, md: 160 },
                              }}
                            >
                              {item.year}
                            </Typography>

                            <Box sx={{ flexGrow: 1, pr: 1 }}>
                              <Typography
                                variant="h6"
                                sx={{ color: "#0F172A", mb: 0.4 }}
                              >
                                {item.league}
                              </Typography>
                              <Chip
                                label={item.status}
                                size="small"
                                sx={{
                                  height: { xs: 20, md: 22 },
                                  fontSize: { xs: "0.62rem", md: "0.7rem" },
                                  fontWeight: 800,
                                  letterSpacing: "0.06em",
                                  textTransform: "uppercase",
                                  bgcolor: item.win
                                    ? "rgba(245, 158, 11, 0.16)"
                                    : "#F1F5F9",
                                  color: item.win ? "#b45309" : "#64748B",
                                }}
                              />
                            </Box>

                            {item.win ? (
                              <MilitaryTechIcon
                                sx={{
                                  fontSize: { xs: 28, md: 38 },
                                  color: "#f59e0b",
                                  flexShrink: 0,
                                }}
                              />
                            ) : (
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  bgcolor: "#CBD5E1",
                                  mr: { xs: 1.25, md: 1.75 },
                                  flexShrink: 0,
                                }}
                              />
                            )}
                          </Box>
                        </motion.div>
                        {i < 4 && <Divider sx={{ borderColor: "#F1F5F9" }} />}
                      </Box>
                    ))}
                  </Stack>
                </Paper>
              </motion.div>
            </Box>

            {/* SECTION 3: DYNAMIC GALLERY */}
            <Box sx={{ mb: { xs: 5, md: 12 } }}>
              <Box sx={{ textAlign: "center", mb: { xs: 3.5, md: 6 } }}>
                <Typography variant="overline" sx={{ mb: 0.75 }}>
                  Culture &amp; Archives
                </Typography>
                <Typography variant="h4" sx={{ mb: 1.25 }}>
                  Inside the Den
                </Typography>
                <Typography
                  variant="body1"
                  sx={{ maxWidth: 560, mx: "auto", mb: 1.5 }}
                >
                  Capturing the grit, preparation, and brotherhood that define
                  our locker room.
                </Typography>
                <Link
                  to="/news"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "#d97706",
                    textDecoration: "none",
                    fontWeight: 700,
                    fontSize: isMobile ? "0.85rem" : "0.95rem",
                  }}
                >
                  <span>Explore latest news &amp; media</span>
                  <ArrowForwardIcon sx={{ fontSize: 16 }} />
                </Link>
              </Box>

              {loading ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
                  <CircularProgress color="primary" size={32} />
                </Box>
              ) : (
                <Grid container spacing={{ xs: 2, md: 3 }}>
                  {gallery.map((item, i) => {
                    const isWide =
                      Math.floor(i / 2) % 2 === 0
                        ? i % 2 === 0
                          ? 7
                          : 5
                        : i % 2 === 0
                          ? 5
                          : 7;

                    return (
                      <Grid size={{ xs: 12, sm: isWide }} key={item.id}>
                        <GalleryItem
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: (i % 3) * 0.1 }}
                        >
                          <img
                            src={
                              item.image_url ||
                              "https://placehold.co/800x400?text=Mamba+Archive"
                            }
                            alt={item.caption}
                          />
                          <ImageOverlay className="overlay">
                            <Typography
                              variant="h6"
                              sx={{
                                color: "#ffffff",
                                fontWeight: 700,
                                mb: 0.5,
                              }}
                            >
                              {item.caption || "Mamba Mentality"}
                            </Typography>
                            <Stack
                              direction="row"
                              spacing={1}
                              alignItems="center"
                            >
                              <Box
                                sx={{
                                  width: 24,
                                  height: 2,
                                  bgcolor: "#f59e0b",
                                }}
                              />
                              <Typography
                                variant="caption"
                                sx={{
                                  textTransform: "uppercase",
                                  letterSpacing: "0.14em",
                                  fontWeight: 700,
                                  color: "#fbbf24",
                                  fontSize: { xs: "0.65rem", md: "0.75rem" },
                                }}
                              >
                                Mambas&apos; Archives
                              </Typography>
                            </Stack>
                          </ImageOverlay>
                        </GalleryItem>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </Box>

            {/* SECTION 4: LEADERSHIP */}
            <Box sx={{ mb: { xs: 5, md: 11 } }}>
              <Box sx={{ textAlign: "center", mb: { xs: 3.5, md: 7 } }}>
                <Typography variant="overline" sx={{ mb: 0.75 }}>
                  Front Office &amp; Staff
                </Typography>
                <Typography variant="h4">Elite Leadership</Typography>
              </Box>

              <Grid
                container
                spacing={{ xs: 2, md: 4 }}
                justifyContent="center"
              >
                {teamLeadership.map((member, i) => (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: { xs: 2.5, md: 4 },
                        textAlign: "center",
                        borderRadius: { xs: "16px", md: "20px" },
                        bgcolor: "#ffffff",
                        height: "100%",
                        border: "1px solid #E2E8F0",
                        transition:
                          "transform 0.25s ease, box-shadow 0.25s ease",
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: "0 16px 36px rgba(15, 23, 42, 0.08)",
                        },
                      }}
                    >
                      <Avatar
                        src={member.img}
                        sx={{
                          width: { xs: 84, md: 116 },
                          height: { xs: 84, md: 116 },
                          mx: "auto",
                          mb: { xs: 1.5, md: 2.5 },
                          border: "3px solid #f59e0b",
                          boxShadow: "0 10px 24px rgba(15, 23, 42, 0.12)",
                        }}
                      />
                      <Typography
                        variant="h6"
                        sx={{
                          fontSize: { xs: "1rem", md: "1.15rem" },
                          mb: 0.25,
                        }}
                      >
                        {member.name}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500, mb: { xs: 1.25, md: 2 } }}
                      >
                        {member.role}
                      </Typography>
                      <Chip
                        label={member.tag}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          fontSize: { xs: "0.68rem", md: "0.75rem" },
                          letterSpacing: "0.04em",
                          bgcolor: "rgba(26, 32, 44, 0.06)",
                          color: "#1a202c",
                        }}
                      />
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>

            {/* FINAL BANNER */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              <Stack
                direction={isMobile ? "column" : "row"}
                spacing={{ xs: 2, md: 3.5 }}
                alignItems={isMobile ? "flex-start" : "center"}
                sx={{
                  p: { xs: 2.5, md: 5 },
                  bgcolor: "#1a202c",
                  color: "white",
                  borderRadius: { xs: "18px", md: "24px" },
                  borderTop: "4px solid #f59e0b",
                  boxShadow: "0 20px 45px rgba(26, 32, 44, 0.22)",
                }}
              >
                <Box
                  sx={{
                    p: { xs: 1.25, md: 2 },
                    borderRadius: "14px",
                    bgcolor: "rgba(245, 158, 11, 0.12)",
                    display: "inline-flex",
                  }}
                >
                  <VerifiedIcon
                    sx={{ fontSize: { xs: 32, md: 48 }, color: "#f59e0b" }}
                  />
                </Box>
                <Box>
                  <Typography
                    variant="overline"
                    sx={{ color: "#fbbf24", mb: 0.5 }}
                  >
                    Club Philosophy
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      color: "#ffffff",
                      fontSize: { xs: "1.4rem", md: "1.9rem" },
                      mb: 0.75,
                    }}
                  >
                    Professional Standards
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ color: "#CBD5E1", maxWidth: "68ch" }}
                  >
                    Our system is built on professional rigor. From our tactical
                    split-action offenses to our community outreach, we set the
                    standard for regional basketball.
                  </Typography>
                </Box>
              </Stack>
            </motion.div>
          </Container>
        </Box>

        <Footer />
      </Box>
    </ThemeProvider>
  );
};

export default About;
