import { useState, useEffect, useRef } from "react";
import axiosInstance from "../api/axiosInstance";
import {
  Container,
  Typography,
  Box,
  Grid,
  Paper,
  Stack,
  Chip,
  Button,
  CssBaseline,
  CircularProgress,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion, useInView } from "framer-motion";
import SEO from "../components/SEO";

// Icons
import SportsBasketballIcon from "@mui/icons-material/SportsBasketball";
import GroupsIcon from "@mui/icons-material/Groups";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SchoolIcon from "@mui/icons-material/School";
import HandshakeIcon from "@mui/icons-material/Handshake";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import VolunteerActivismIcon from "@mui/icons-material/VolunteerActivism";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

// Hero & default program photo fallback
import heroImg from "../assets/KochaMwenza.png";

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
      fontSize: "2.35rem",
      letterSpacing: "0.01em",
      lineHeight: 1.15,
      color: "#0F172A",
      textTransform: "uppercase",
    },
    h6: {
      fontFamily: bodyFont,
      fontWeight: 700,
      fontSize: "1.125rem",
      letterSpacing: "-0.01em",
      color: "#0F172A",
    },
    overline: {
      fontFamily: bodyFont,
      fontWeight: 800,
      fontSize: "0.75rem",
      letterSpacing: "0.2em",
      color: "#d97706",
      textTransform: "uppercase",
      display: "block",
    },
    body1: {
      fontFamily: bodyFont,
      lineHeight: 1.8,
      color: "#475569",
      fontSize: "1.05rem",
    },
    body2: {
      fontFamily: bodyFont,
      lineHeight: 1.65,
      color: "#64748B",
      fontSize: "0.93rem",
    },
  },
});

// --- TYPES ---
interface ProgramItem {
  id: number;
  title: string;
  slug?: string;
  tagline?: string;
  category?: string;
  schedule?: string;
  age_group?: string;
  description: string;
  status?: "Open" | "Ongoing" | "Upcoming";
  image_url?: string | null;
  is_featured?: boolean;
  is_kocha_mwenzangu?: boolean;
  created_at?: string;
}

interface PartnerItem {
  id: number;
  name: string;
  initials?: string;
  tier?: string;
  focus?: string;
  description: string;
  accent?: string;
  logo_url?: string | null;
  website_url?: string | null;
}

// --- SORT HELPER (LATEST FIRST) ---
const sortLatestPrograms = (items: ProgramItem[]): ProgramItem[] => {
  return [...items].sort((a, b) => {
    if (a.created_at && b.created_at) {
      const diff =
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (!Number.isNaN(diff) && diff !== 0) {
        return diff;
      }
    }
    return b.id - a.id;
  });
};

const getInitials = (name?: string | null) => {
  if (!name) return "CM";
  const initials = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return initials || "CM";
};

// --- COUNTER COMPONENT ---
interface StatCounterProps {
  value: string;
  duration?: number;
}

const StatCounter = ({ value, duration = 1400 }: StatCounterProps) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });

  const match = value.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? parseFloat(match[1]) : 0;
  const suffix = match ? match[2] : "";
  const isDecimal = match ? match[1].includes(".") : false;

  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!isInView) return;

    let frameId: number;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = target * eased;

      setCurrent(
        isDecimal ? Number(nextValue.toFixed(1)) : Math.round(nextValue)
      );

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setCurrent(target);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, target, duration, isDecimal]);

  return (
    <span ref={ref}>
      {isDecimal ? current.toFixed(1) : current}
      {suffix}
    </span>
  );
};

const KOCHA_PILLARS = [
  {
    title: "Peer-to-Peer Coaching",
    desc: "Hands-on court leadership where youth learn to run drills, communicate, and mentor younger players.",
  },
  {
    title: "Life Skills & Character",
    desc: "Off-court sessions focused on discipline, teamwork, goal setting, and academic/career readiness.",
  },
  {
    title: "Accessible Community Courts",
    desc: "Removing financial barriers so talent and character—not background—determine opportunity.",
  },
];

const Programs = () => {
  const [programs, setPrograms] = useState<ProgramItem[]>([]);
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [loadingPartners, setLoadingPartners] = useState(true);

  useEffect(() => {
    const fetchContent = async () => {
      setLoadingPrograms(true);
      setLoadingPartners(true);

      const [programsRes, partnersRes] = await Promise.allSettled([
        axiosInstance.get("programs/"),
        axiosInstance.get("partners/"),
      ]);

      if (programsRes.status === "fulfilled") {
        const data = Array.isArray(programsRes.value.data)
          ? programsRes.value.data
          : programsRes.value.data?.results;
        setPrograms(Array.isArray(data) ? sortLatestPrograms(data) : []);
      }
      setLoadingPrograms(false);

      if (partnersRes.status === "fulfilled") {
        const data = Array.isArray(partnersRes.value.data)
          ? partnersRes.value.data
          : partnersRes.value.data?.results;
        setPartners(Array.isArray(data) ? data : []);
      }
      setLoadingPartners(false);
    };

    fetchContent();
  }, []);

  const impactStats = [
    { value: "250+", label: "Youth Athletes Reached" },
    { value: "35+", label: "Peer Coaches Mentored" },
    { value: "12", label: "Community Clinics Hosted" },
    { value: `${programs.length}`, label: "Active Programs" },
  ];

  return (
    <>
    <SEO
      title="Kocha Mwenzangu & Youth Basketball Programs"
      description="Explore Clique Mambas community programs, youth academies, and Kocha Mwenzangu peer coaching in Nairobi."
      path="/programs" /><ThemeProvider theme={theme}>
        <CssBaseline />
        <NavBar />

        <Box sx={{ bgcolor: "background.default", pb: 12 }}>
          {/* HERO SECTION */}
          <Box
            sx={{
              position: "relative",
              height: { xs: "50vh", md: "62vh" },
              overflow: "hidden",
            }}
          >
            <Box
              component="img"
              src={heroImg}
              alt="Clique Mambas Programs"
              sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <Box
              sx={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(to top, rgba(26, 32, 44, 0.95) 0%, rgba(26, 32, 44, 0.65) 55%, rgba(26, 32, 44, 0.4) 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                p: 3,
              }}
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6 }}
              >
                <Typography
                  variant="overline"
                  sx={{ color: "#fbbf24", mb: 1.5, letterSpacing: "0.26em" }}
                >
                  Beyond The Scoreboard
                </Typography>
                <Typography
                  variant="h2"
                  sx={{
                    color: "#ffffff",
                    fontSize: { xs: "2.6rem", sm: "3.75rem", md: "4.75rem" },
                    mb: 2,
                  }}
                >
                  Programs &amp;{" "}
                  <Box component="span" sx={{ color: "#f59e0b" }}>
                    Impact
                  </Box>
                </Typography>
                <Typography
                  sx={{
                    color: "rgba(255, 255, 255, 0.85)",
                    maxWidth: 640,
                    mx: "auto",
                    fontSize: { xs: "0.98rem", md: "1.1rem" },
                    lineHeight: 1.7,
                  }}
                >
                  Developing disciplined athletes, empowering peer coaches, and
                  strengthening communities through structured basketball
                  initiatives.
                </Typography>
              </motion.div>
            </Box>
          </Box>

          {/* IMPACT STATS BAR */}
          <Container
            maxWidth="lg"
            sx={{ mt: -5, mb: 10, position: "relative", zIndex: 2 }}
          >
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, md: 4 },
                borderRadius: "20px",
                bgcolor: "#ffffff",
                border: "1px solid #E2E8F0",
                boxShadow: "0 20px 50px rgba(15, 23, 42, 0.08)",
              }}
            >
              <Grid container spacing={3}>
                {impactStats.map((stat, index) => (
                  <Grid size={{ xs: 6, md: 3 }} key={index}>
                    <Box sx={{ textAlign: "center" }}>
                      <Typography
                        sx={{
                          fontFamily: displayFont,
                          fontWeight: 900,
                          fontSize: { xs: "2.25rem", md: "2.85rem" },
                          color: "#f59e0b",
                          lineHeight: 1,
                          mb: 0.75,
                        }}
                      >
                        <StatCounter value={stat.value} />
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 700,
                          color: "#1a202c",
                          textTransform: "uppercase",
                          fontSize: "0.78rem",
                          letterSpacing: "0.08em",
                        }}
                      >
                        {stat.label}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Container>

          <Container maxWidth="lg">
            {/* FLAGSHIP BANNER: KOCHA MWENZANGU */}
            <Box sx={{ mb: 12 }}>
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: { xs: 3.5, md: 6 },
                    borderRadius: "28px",
                    bgcolor: "#1a202c",
                    color: "#ffffff",
                    position: "relative",
                    overflow: "hidden",
                    borderTop: "5px solid #f59e0b",
                    boxShadow: "0 25px 60px rgba(26, 32, 44, 0.22)",
                  }}
                >
                  <Grid
                    container
                    spacing={{ xs: 4, md: 6 }}
                    alignItems="flex-start"
                  >
                    <Grid size={{ xs: 12, md: 7 }}>
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        sx={{ mb: 2 }}
                      >
                        <Chip
                          icon={<VolunteerActivismIcon
                            sx={{ fontSize: 16, color: "#1a202c !important" }} />}
                          label="FLAGSHIP EMPOWERMENT INITIATIVE"
                          size="small"
                          sx={{
                            bgcolor: "#f59e0b",
                            color: "#1a202c",
                            fontWeight: 800,
                            fontSize: "0.7rem",
                            letterSpacing: "0.08em",
                          }} />
                      </Stack>

                      <Typography
                        variant="h4"
                        sx={{
                          color: "#ffffff",
                          fontSize: { xs: "2.1rem", md: "2.85rem" },
                          mb: 1.5,
                        }}
                      >
                        Behind every great athlete is a coach.{" "}
                        <Box component="span" sx={{ color: "#f59e0b" }}>
                          But who invests in the coach?
                        </Box>
                      </Typography>

                      <Stack spacing={2} sx={{ mb: 3.5, maxWidth: "64ch" }}>
                        <Typography
                          variant="body1"
                          sx={{ color: "#E2E8F0", fontSize: "1rem" }}
                        >
                          <Box component="strong" sx={{ color: "#ffffff" }}>
                            Kocha Mwenzangu
                          </Box>
                          , meaning &ldquo;my fellow coach,&rdquo; was born from
                          the belief that the growth of our game begins with the
                          people entrusted to teach it.
                        </Typography>

                        <Typography
                          variant="body1"
                          sx={{ color: "#CBD5E1", fontSize: "1rem" }}
                        >
                          Launched in October 2026, this initiative by{" "}
                          <Box
                            component="span"
                            sx={{ color: "#fbbf24", fontWeight: 700 }}
                          >
                            @cliquemambas
                          </Box>{" "}
                          brings grassroots coaches together to exchange knowledge,
                          challenge perspectives, develop their craft and build a
                          community committed to continuous learning.
                        </Typography>

                        <Typography
                          variant="body1"
                          sx={{ color: "#CBD5E1", fontSize: "1rem" }}
                        >
                          Our ambition goes beyond developing better coaches. It is
                          about creating better sporting environments, empowering
                          communities and shaping the next generation through sport.
                        </Typography>

                        <Typography
                          variant="body1"
                          sx={{
                            color: "#ffffff",
                            fontWeight: 600,
                            fontSize: "1rem",
                          }}
                        >
                          This is more than a program. It is a shared commitment
                          to the future of our game.
                        </Typography>
                      </Stack>

                      <Box
                        sx={{
                          pl: 2.5,
                          py: 0.5,
                          mb: 3.5,
                          borderLeft: "4px solid #f59e0b",
                        }}
                      >
                        <Typography
                          sx={{
                            color: "#ffffff",
                            fontWeight: 700,
                            fontSize: "1.05rem",
                          }}
                        >
                          Welcome to Kocha Mwenzangu. 🇰🇪
                        </Typography>
                        <Typography
                          sx={{
                            color: "#fbbf24",
                            fontWeight: 800,
                            fontSize: "1.1rem",
                            mt: 0.25,
                          }}
                        >
                          Strengthen the coach. Improve the game for all.
                        </Typography>
                      </Box>

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <Button
                          variant="contained"
                          href="mailto:cliquemambasmbb@gmail.com?subject=Kocha%20Mwenzangu%20Program%20Inquiry"
                          endIcon={<ArrowForwardIcon />}
                          sx={{
                            bgcolor: "#f59e0b",
                            color: "#1a202c",
                            fontWeight: 800,
                            px: 3.5,
                            py: 1.4,
                            borderRadius: "12px",
                            textTransform: "none",
                            fontSize: "0.95rem",
                            "&:hover": { bgcolor: "#fbbf24" },
                          }}
                        >
                          Join or Support Kocha Mwenzangu
                        </Button>
                      </Stack>
                    </Grid>

                    <Grid size={{ xs: 12, md: 5 }}>
                      <Stack spacing={2}>
                        {KOCHA_PILLARS.map((pillar, idx) => (
                          <Box
                            key={idx}
                            sx={{
                              p: 2.5,
                              borderRadius: "16px",
                              bgcolor: "rgba(255, 255, 255, 0.05)",
                              border: "1px solid rgba(255, 255, 255, 0.1)",
                            }}
                          >
                            <Stack
                              direction="row"
                              spacing={1.5}
                              alignItems="flex-start"
                            >
                              <CheckCircleOutlineIcon
                                sx={{ color: "#f59e0b", mt: 0.25 }} />
                              <Box>
                                <Typography
                                  sx={{
                                    fontWeight: 700,
                                    color: "#ffffff",
                                    fontSize: "1rem",
                                    mb: 0.5,
                                  }}
                                >
                                  {pillar.title}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  sx={{ color: "#94A3B8", fontSize: "0.86rem" }}
                                >
                                  {pillar.desc}
                                </Typography>
                              </Box>
                            </Stack>
                          </Box>
                        ))}
                      </Stack>
                    </Grid>
                  </Grid>
                </Paper>
              </motion.div>
            </Box>

            {/* SECTION 2: DYNAMIC CLUB PROGRAMS */}
            <Box sx={{ mb: 12 }}>
              <Box sx={{ textAlign: "center", mb: 6 }}>
                <Typography variant="overline" sx={{ mb: 1 }}>
                  Development Pathways
                </Typography>
                <Typography variant="h4" sx={{ mb: 1.5 }}>
                  Club Programs
                </Typography>
                <Typography variant="body1" sx={{ maxWidth: 600, mx: "auto" }}>
                  Structured training and community tracks built to serve every
                  stage of the basketball journey.
                </Typography>
              </Box>

              {loadingPrograms ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                  <CircularProgress color="primary" />
                </Box>
              ) : programs.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 5,
                    textAlign: "center",
                    borderRadius: "20px",
                    bgcolor: "#ffffff",
                    border: "1px solid #E2E8F0",
                  }}
                >
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    No Active Programs Yet
                  </Typography>
                  {/* <Typography variant="body2">
              Add active programs in Django Admin to display them here.
            </Typography> */}
                </Paper>
              ) : (
                <Grid container spacing={3.5}>
                  {programs.map((program, idx) => {
                    const icons = [
                      <SportsBasketballIcon sx={{ color: "#d97706" }} />,
                      <EmojiEventsIcon sx={{ color: "#d97706" }} />,
                      <GroupsIcon sx={{ color: "#d97706" }} />,
                      <SchoolIcon sx={{ color: "#d97706" }} />,
                    ];

                    const isKochaMwenzangu = Boolean(program.is_kocha_mwenzangu) ||
                      program.title.toLowerCase().includes("kocha mwenzangu");

                    return (
                      <Grid size={{ xs: 12, md: 6 }} key={program.id}>
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: (idx % 2) * 0.1 }}
                          style={{ height: "100%" }}
                        >
                          <Paper
                            elevation={0}
                            sx={{
                              height: "100%",
                              borderRadius: "20px",
                              bgcolor: isKochaMwenzangu ? "#FFFBEB" : "#ffffff",
                              border: isKochaMwenzangu
                                ? "2px solid #f59e0b"
                                : "1px solid #E2E8F0",
                              overflow: "hidden",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              transition: "transform 0.25s ease, box-shadow 0.25s ease",
                              "&:hover": {
                                transform: "translateY(-4px)",
                                boxShadow: isKochaMwenzangu
                                  ? "0 18px 38px rgba(245, 158, 11, 0.18)"
                                  : "0 16px 36px rgba(15, 23, 42, 0.08)",
                                "& .program-card-img": {
                                  transform: "scale(1.04)",
                                },
                              },
                            }}
                          >
                            <Box>
                              <Box
                                sx={{
                                  height: 200,
                                  width: "100%",
                                  overflow: "hidden",
                                  bgcolor: "#1a202c",
                                  position: "relative",
                                }}
                              >
                                <Box
                                  component="img"
                                  src={program.image_url || heroImg}
                                  alt={program.title}
                                  className="program-card-img"
                                  sx={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    transition: "transform 0.35s ease",
                                  }} />
                                {isKochaMwenzangu && (
                                  <Chip
                                    icon={<VolunteerActivismIcon
                                      sx={{
                                        fontSize: 14,
                                        color: "#ffffff !important",
                                      }} />}
                                    label="Kocha Mwenzangu Spotlight"
                                    size="small"
                                    sx={{
                                      position: "absolute",
                                      bottom: 12,
                                      left: 12,
                                      bgcolor: "#1a202c",
                                      color: "#fbbf24",
                                      fontWeight: 800,
                                      fontSize: "0.68rem",
                                      letterSpacing: "0.06em",
                                      textTransform: "uppercase",
                                    }} />
                                )}
                              </Box>

                              <Box
                                sx={{
                                  p: 4,
                                  pb: program.schedule || program.age_group
                                    ? 0
                                    : 4,
                                }}
                              >
                                <Stack
                                  direction="row"
                                  justifyContent="space-between"
                                  alignItems="center"
                                  sx={{ mb: 2.5 }}
                                >
                                  <Box
                                    sx={{
                                      width: 46,
                                      height: 46,
                                      borderRadius: "12px",
                                      bgcolor: isKochaMwenzangu
                                        ? "rgba(245, 158, 11, 0.22)"
                                        : "rgba(245, 158, 11, 0.12)",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                    }}
                                  >
                                    {isKochaMwenzangu ? (
                                      <VolunteerActivismIcon
                                        sx={{ color: "#d97706" }} />
                                    ) : (
                                      icons[idx % icons.length]
                                    )}
                                  </Box>

                                  <Stack direction="row" spacing={1}>
                                    {program.is_featured && (
                                      <Chip
                                        label="Featured"
                                        size="small"
                                        sx={{
                                          fontWeight: 800,
                                          fontSize: "0.68rem",
                                          letterSpacing: "0.05em",
                                          textTransform: "uppercase",
                                          bgcolor: "#f59e0b",
                                          color: "#1a202c",
                                        }} />
                                    )}
                                    {program.status && (
                                      <Chip
                                        label={program.status}
                                        size="small"
                                        sx={{
                                          fontWeight: 800,
                                          fontSize: "0.7rem",
                                          letterSpacing: "0.06em",
                                          textTransform: "uppercase",
                                          bgcolor: program.status === "Open"
                                            ? "rgba(16, 185, 129, 0.12)"
                                            : "rgba(245, 158, 11, 0.14)",
                                          color: program.status === "Open"
                                            ? "#047857"
                                            : "#b45309",
                                        }} />
                                    )}
                                  </Stack>
                                </Stack>

                                {(program.tagline || program.category) && (
                                  <Typography variant="overline" sx={{ mb: 0.5 }}>
                                    {program.tagline || program.category}
                                  </Typography>
                                )}

                                <Typography variant="h6" sx={{ mb: 1.5 }}>
                                  {program.title}
                                </Typography>

                                <Typography variant="body2" sx={{ mb: 3 }}>
                                  {program.description}
                                </Typography>
                              </Box>
                            </Box>

                            {(program.schedule || program.age_group) && (
                              <Box
                                sx={{
                                  mx: 4,
                                  mb: 4,
                                  pt: 2,
                                  borderTop: "1px solid #F1F5F9",
                                  display: "flex",
                                  flexWrap: "wrap",
                                  justifyContent: "space-between",
                                  gap: 1,
                                }}
                              >
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontWeight: 700,
                                    color: "#1a202c",
                                    fontSize: "0.8rem",
                                  }}
                                >
                                  {program.schedule}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  sx={{
                                    fontWeight: 700,
                                    color: "#d97706",
                                    fontSize: "0.8rem",
                                  }}
                                >
                                  {program.age_group}
                                </Typography>
                              </Box>
                            )}
                          </Paper>
                        </motion.div>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </Box>

            {/* SECTION 3: DYNAMIC PARTNERS SHOWCASE */}
            <Box sx={{ mb: 4 }}>
              <Box sx={{ textAlign: "center", mb: 6 }}>
                <Typography variant="overline" sx={{ mb: 1 }}>
                  Allies In Impact
                </Typography>
                <Typography variant="h4" sx={{ mb: 1.5 }}>
                  Our Program Partners
                </Typography>
                <Typography variant="body1" sx={{ maxWidth: 600, mx: "auto" }}>
                  Organizations and community leaders backing Clique Mambas and
                  powering initiatives like Kocha Mwenzangu.
                </Typography>
              </Box>

              {loadingPartners ? (
                <Box sx={{ display: "flex", justifyContent: "center", py: 5 }}>
                  <CircularProgress color="primary" />
                </Box>
              ) : partners.length === 0 ? (
                <Paper
                  elevation={0}
                  sx={{
                    p: 5,
                    textAlign: "center",
                    borderRadius: "20px",
                    bgcolor: "#ffffff",
                    border: "1px solid #E2E8F0",
                  }}
                >
                  <Typography variant="h6" sx={{ mb: 1 }}>
                    No Active Partners Yet
                  </Typography>
                  <Typography variant="body2">
                    Add active partners in Django Admin to display them here.
                  </Typography>
                </Paper>
              ) : (
                <Grid container spacing={3.5}>
                  {partners.map((partner) => {
                    const accentColor = partner.accent || "#f59e0b";
                    const badgeText = partner.initials || getInitials(partner.name);

                    return (
                      <Grid size={{ xs: 12, sm: 6, md: 3 }} key={partner.id}>
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            height: "100%",
                            borderRadius: "20px",
                            bgcolor: "#ffffff",
                            border: "1px solid #E2E8F0",
                            borderTop: `4px solid ${accentColor}`,
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            transition: "transform 0.25s ease, box-shadow 0.25s ease",
                            "&:hover": {
                              transform: "translateY(-4px)",
                              boxShadow: "0 14px 30px rgba(15, 23, 42, 0.08)",
                            },
                          }}
                        >
                          <Box>
                            <Stack
                              direction="row"
                              justifyContent="space-between"
                              alignItems="center"
                              sx={{ mb: 2 }}
                            >
                              {partner.logo_url ? (
                                <Box
                                  component="img"
                                  src={partner.logo_url}
                                  alt={partner.name}
                                  sx={{
                                    height: 40,
                                    maxWidth: 110,
                                    objectFit: "contain",
                                  }} />
                              ) : (
                                <Box
                                  sx={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: "12px",
                                    bgcolor: `${accentColor}1A`,
                                    color: accentColor,
                                    fontWeight: 800,
                                    fontSize: "0.95rem",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  {badgeText}
                                </Box>
                              )}

                              <HandshakeIcon sx={{ color: "#94A3B8" }} />
                            </Stack>

                            {partner.tier && (
                              <Typography
                                variant="caption"
                                sx={{
                                  fontWeight: 800,
                                  color: "#d97706",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.08em",
                                  display: "block",
                                  mb: 0.5,
                                }}
                              >
                                {partner.tier}
                              </Typography>
                            )}

                            <Typography variant="h6" sx={{ mb: 0.5 }}>
                              {partner.name}
                            </Typography>

                            {partner.focus && (
                              <Typography
                                variant="caption"
                                sx={{
                                  color: "#475569",
                                  fontWeight: 600,
                                  display: "block",
                                  mb: 1.5,
                                }}
                              >
                                {partner.focus}
                              </Typography>
                            )}

                            {partner.description && (
                              <Typography variant="body2">
                                {partner.description}
                              </Typography>
                            )}
                          </Box>

                          {partner.website_url && (
                            <Box
                              sx={{
                                mt: 2.5,
                                pt: 1.5,
                                borderTop: "1px solid #F1F5F9",
                              }}
                            >
                              <Button
                                size="small"
                                href={partner.website_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                                sx={{
                                  color: "#1a202c",
                                  fontWeight: 700,
                                  textTransform: "none",
                                  px: 0,
                                  "&:hover": {
                                    color: "#d97706",
                                    bgcolor: "transparent",
                                  },
                                }}
                              >
                                Visit Website
                              </Button>
                            </Box>
                          )}
                        </Paper>
                      </Grid>
                    );
                  })}
                </Grid>
              )}
            </Box>
          </Container>
        </Box>

        <Footer />
      </ThemeProvider></>
  );
};

export default Programs;