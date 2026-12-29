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
  IconButton,
  Dialog,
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
import InstagramIcon from "@mui/icons-material/Instagram";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";

// Hero & default program card image fallback
import heroImg from "../assets/KochaMwenza.png";

import NavBar from "../components/Nav/NavBar";
import Footer from "../components/Footer";

const displayFont = "'Barlow Condensed', 'Raleway', 'Oswald', sans-serif";
const bodyFont = "'Plus Jakarta Sans', 'Inter', 'Poppins', sans-serif";

const KOCHA_INSTAGRAM_URL = "https://www.instagram.com/kochamwenzangu/";
const MAX_CAROUSEL_PHOTOS = 12;

interface KochaPhoto {
  id: number | string;
  src: string;
  caption: string;
}

interface ProgramGalleryItem {
  id: number | string;
  caption?: string;
  image_url?: string | null;
  image?: string | null;
  url?: string | null;
  order?: number;
  created_at?: string;
}

interface ProgramItem {
  id: number;
  title: string;
  slug: string;
  tagline?: string;
  category?: string;
  schedule?: string;
  age_group?: string;
  description: string;
  status?: "Open" | "Ongoing" | "Upcoming";
  image_url?: string | null;
  is_featured?: boolean;
  is_kocha_mwenzangu?: boolean;
  is_active?: boolean;
  order?: number;
  created_at?: string;
  gallery?: ProgramGalleryItem[];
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
  website_url?: string;
  order?: number;
}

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
    h6: {
      fontFamily: bodyFont,
      fontWeight: 700,
      fontSize: "0.98rem",
      letterSpacing: "-0.01em",
      color: "#0F172A",
      "@media (min-width:900px)": { fontSize: "1.125rem" },
    },
    overline: {
      fontFamily: bodyFont,
      fontWeight: 800,
      fontSize: "0.66rem",
      letterSpacing: "0.18em",
      color: "#d97706",
      textTransform: "uppercase",
      display: "block",
      "@media (min-width:900px)": { fontSize: "0.75rem" },
    },
    body1: {
      fontFamily: bodyFont,
      lineHeight: 1.68,
      color: "#475569",
      fontSize: "0.88rem",
      "@media (min-width:600px)": { fontSize: "0.96rem" },
      "@media (min-width:900px)": { fontSize: "1.05rem", lineHeight: 1.8 },
    },
    body2: {
      fontFamily: bodyFont,
      lineHeight: 1.55,
      color: "#64748B",
      fontSize: "0.82rem",
      "@media (min-width:900px)": { fontSize: "0.93rem", lineHeight: 1.65 },
    },
  },
});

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

const normalizeGalleryPhotos = (raw: unknown): KochaPhoto[] => {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray((raw as { results?: unknown })?.results)
      ? (raw as { results: ProgramGalleryItem[] }).results
      : [];

  return list
    .map((item, idx) => {
      const src = item.image_url || item.image || item.url || "";
      if (!src) return null;
      return {
        id: item.id ?? idx,
        src,
        caption: item.caption || "Kocha Mwenzangu Session",
      };
    })
    .filter((photo): photo is KochaPhoto => photo !== null)
    .slice(0, MAX_CAROUSEL_PHOTOS);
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
  const [carouselPhotos, setCarouselPhotos] = useState<KochaPhoto[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [loadingPartners, setLoadingPartners] = useState(true);
  const [loadingGallery, setLoadingGallery] = useState(true);

  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<KochaPhoto | null>(null);
  const carouselTrackRef = useRef<HTMLDivElement | null>(null);

  const goToSlide = (nextIdx: number) => {
    const total = carouselPhotos.length;
    if (total === 0) return;
    const clamped = ((nextIdx % total) + total) % total;
    setActiveSlide(clamped);
    const child = carouselTrackRef.current?.children[clamped] as
      | HTMLElement
      | undefined;
    child?.scrollIntoView({
      behavior: "smooth",
      inline: "start",
      block: "nearest",
    });
  };

  useEffect(() => {
    const fetchContent = async () => {
      setLoadingPrograms(true);
      setLoadingPartners(true);
      setLoadingGallery(true);

      const [programsRes, partnersRes] = await Promise.allSettled([
        axiosInstance.get("programs/"),
        axiosInstance.get("partners/"),
      ]);

      let parsedPrograms: ProgramItem[] = [];
      if (programsRes.status === "fulfilled") {
        const data = Array.isArray(programsRes.value.data)
          ? programsRes.value.data
          : programsRes.value.data?.results;
        parsedPrograms = Array.isArray(data) ? sortLatestPrograms(data) : [];
        setPrograms(parsedPrograms);
      }
      setLoadingPrograms(false);

      if (partnersRes.status === "fulfilled") {
        const data = Array.isArray(partnersRes.value.data)
          ? partnersRes.value.data
          : partnersRes.value.data?.results;
        setPartners(Array.isArray(data) ? data : []);
      }
      setLoadingPartners(false);

      // Match the featured / Kocha Mwenzangu program slug for the gallery query
      const kochaProgram =
        parsedPrograms.find((p) => p.is_featured) ||
        parsedPrograms.find((p) =>
          p.title.toLowerCase().includes("kocha mwenzangu")
        );
      const programSlug = kochaProgram?.slug || "kocha-mwenzangu";

      // 1. Try standalone endpoint: GET program-gallery/?program=<slug>
      let photos: KochaPhoto[] = [];
      try {
        const galleryRes = await axiosInstance.get("program-gallery/", {
          params: { program: programSlug },
        });
        photos = normalizeGalleryPhotos(galleryRes.data);
      } catch {
        // Endpoint not mounted or offline — fall through to nested gallery
      }

      // 2. Fallback to nested gallery array on ProgramSerializer
      if (photos.length === 0 && kochaProgram?.gallery?.length) {
        photos = normalizeGalleryPhotos(kochaProgram.gallery);
      }

      setCarouselPhotos(photos);
      setActiveSlide(0);
      setLoadingGallery(false);
    };

    fetchContent();
  }, []);

  const impactStats = [
    { value: "250+", label: "Youth Athletes Reached" },
    { value: "35+", label: "Peer Coaches Mentored" },
    { value: "10+", label: "Community Clinics Hosted" },
    { value: `${programs.length}`, label: "Active Programs" },
  ];

  return (
    <>
      <SEO
        title="Kocha Mwenzangu & Youth Basketball Programs"
        description="Explore Clique Mambas community programs, youth academies, and Kocha Mwenzangu peer coaching in Nairobi."
        path="/programs"
      />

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

          <Box component="main" sx={{ flexGrow: 1, pb: { xs: 6, md: 12 } }}>
            {/* HERO SECTION */}
            <Box
              sx={{
                position: "relative",
                height: { xs: "38vh", sm: "48vh", md: "62vh" },
                minHeight: { xs: 250, md: 380 },
                overflow: "hidden",
              }}
            >
              <Box
                component="img"
                src={heroImg}
                alt="Clique Mambas Programs"
                sx={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(26, 32, 44, 0.95) 0%, rgba(26, 32, 44, 0.65) 55%, rgba(26, 32, 44, 0.4) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  p: { xs: 2, md: 3 },
                }}
              >
                <motion.div
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.55 }}
                >
                  <Typography
                    variant="overline"
                    sx={{
                      color: "#fbbf24",
                      mb: { xs: 0.75, md: 1.5 },
                      letterSpacing: { xs: "0.2em", md: "0.26em" },
                    }}
                  >
                    Beyond The Scoreboard
                  </Typography>
                  <Typography
                    variant="h2"
                    sx={{
                      color: "#ffffff",
                      fontSize: { xs: "2.1rem", sm: "3.25rem", md: "4.75rem" },
                      mb: { xs: 1, md: 2 },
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
                      fontSize: { xs: "0.82rem", sm: "0.95rem", md: "1.1rem" },
                      lineHeight: { xs: 1.5, md: 1.7 },
                    }}
                  >
                    Developing disciplined athletes, empowering peer coaches,
                    and strengthening communities through structured basketball
                    initiatives.
                  </Typography>
                </motion.div>
              </Box>
            </Box>

            {/* IMPACT STATS BAR */}
            <Container
              maxWidth="lg"
              sx={{
                mt: { xs: -3, md: -5 },
                mb: { xs: 5, md: 10 },
                position: "relative",
                zIndex: 2,
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, md: 4 },
                  borderRadius: { xs: "16px", md: "20px" },
                  bgcolor: "#ffffff",
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 20px 50px rgba(15, 23, 42, 0.08)",
                }}
              >
                <Grid container spacing={{ xs: 2, md: 3 }}>
                  {impactStats.map((stat, index) => (
                    <Grid size={{ xs: 6, md: 3 }} key={index}>
                      <Box sx={{ textAlign: "center" }}>
                        <Typography
                          sx={{
                            fontFamily: displayFont,
                            fontWeight: 900,
                            fontSize: { xs: "1.75rem", md: "2.85rem" },
                            color: "#f59e0b",
                            lineHeight: 1,
                            mb: 0.5,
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
                            fontSize: { xs: "0.66rem", md: "0.78rem" },
                            letterSpacing: "0.06em",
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
              <Box sx={{ mb: { xs: 3.5, md: 6 } }}>
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 2.5, sm: 3.5, md: 6 },
                      borderRadius: { xs: "18px", md: "28px" },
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
                      spacing={{ xs: 3, md: 6 }}
                      alignItems="flex-start"
                    >
                      <Grid size={{ xs: 12, md: 7 }}>
                        <Stack
                          direction="row"
                          spacing={1}
                          alignItems="center"
                          sx={{ mb: { xs: 1.25, md: 2 } }}
                        >
                          <Chip
                            icon={
                              <VolunteerActivismIcon
                                sx={{
                                  fontSize: { xs: 14, md: 16 },
                                  color: "#1a202c !important",
                                }}
                              />
                            }
                            label="FLAGSHIP EMPOWERMENT INITIATIVE"
                            size="small"
                            sx={{
                              bgcolor: "#f59e0b",
                              color: "#1a202c",
                              fontWeight: 800,
                              fontSize: { xs: "0.6rem", md: "0.7rem" },
                              letterSpacing: "0.06em",
                            }}
                          />
                        </Stack>

                        <Typography
                          variant="h4"
                          sx={{
                            color: "#ffffff",
                            fontSize: {
                              xs: "1.55rem",
                              sm: "2rem",
                              md: "2.85rem",
                            },
                            mb: { xs: 1.25, md: 1.5 },
                          }}
                        >
                          Behind every great athlete is a coach.{" "}
                          <Box component="span" sx={{ color: "#f59e0b" }}>
                            But who invests in the coach?
                          </Box>
                        </Typography>

                        <Stack
                          spacing={{ xs: 1.25, md: 2 }}
                          sx={{ mb: { xs: 2, md: 3.5 }, maxWidth: "64ch" }}
                        >
                          <Typography variant="body1" sx={{ color: "#E2E8F0" }}>
                            <Box component="strong" sx={{ color: "#ffffff" }}>
                              Kocha Mwenzangu
                            </Box>
                            , meaning &ldquo;my fellow coach,&rdquo; was born
                            from the belief that the growth of our game begins
                            with the people entrusted to teach it.
                          </Typography>

                          <Typography variant="body1" sx={{ color: "#CBD5E1" }}>
                            Launched in October 2026, this initiative by{" "}
                            <Box
                              component="span"
                              sx={{ color: "#fbbf24", fontWeight: 700 }}
                            >
                              @cliquemambas
                            </Box>{" "}
                            brings grassroots coaches together to exchange
                            knowledge, challenge perspectives, develop their
                            craft and build a community committed to continuous
                            learning.
                          </Typography>

                          <Typography variant="body1" sx={{ color: "#CBD5E1" }}>
                            Our ambition goes beyond developing better coaches.
                            It is about creating better sporting environments,
                            empowering communities and shaping the next
                            generation through sport.
                          </Typography>

                          <Typography
                            variant="body1"
                            sx={{ color: "#ffffff", fontWeight: 600 }}
                          >
                            This is more than a program. It is a shared
                            commitment to the future of our game.
                          </Typography>
                        </Stack>

                        <Box
                          sx={{
                            pl: { xs: 1.75, md: 2.5 },
                            py: 0.5,
                            mb: { xs: 2.25, md: 3.5 },
                            borderLeft: "4px solid #f59e0b",
                          }}
                        >
                          <Typography
                            sx={{
                              color: "#ffffff",
                              fontWeight: 700,
                              fontSize: { xs: "0.9rem", md: "1.05rem" },
                            }}
                          >
                            Welcome to Kocha Mwenzangu. 🇰🇪
                          </Typography>
                          <Typography
                            sx={{
                              color: "#fbbf24",
                              fontWeight: 800,
                              fontSize: { xs: "0.95rem", md: "1.1rem" },
                              mt: 0.25,
                            }}
                          >
                            Strengthen the coach. Improve the game for all.
                          </Typography>
                        </Box>

                        <Stack
                          direction={{ xs: "column", sm: "row" }}
                          spacing={1.5}
                        >
                          <Button
                            variant="contained"
                            href="mailto:cliquemambasmbb@gmail.com?subject=Kocha%20Mwenzangu%20Program%20Inquiry"
                            endIcon={<ArrowForwardIcon />}
                            sx={{
                              bgcolor: "#f59e0b",
                              color: "#1a202c",
                              fontWeight: 800,
                              px: { xs: 2.25, md: 3 },
                              py: { xs: 1.05, md: 1.25 },
                              borderRadius: "10px",
                              textTransform: "none",
                              fontSize: { xs: "0.82rem", md: "0.92rem" },
                              "&:hover": { bgcolor: "#fbbf24" },
                            }}
                          >
                            Join or Support
                          </Button>

                          <Button
                            variant="outlined"
                            href={KOCHA_INSTAGRAM_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            startIcon={<InstagramIcon sx={{ fontSize: 18 }} />}
                            endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                            sx={{
                              borderColor: "rgba(255, 255, 255, 0.28)",
                              color: "#ffffff",
                              fontWeight: 700,
                              px: { xs: 2.25, md: 2.75 },
                              py: { xs: 1.05, md: 1.25 },
                              borderRadius: "10px",
                              textTransform: "none",
                              fontSize: { xs: "0.82rem", md: "0.92rem" },
                              "&:hover": {
                                borderColor: "#f59e0b",
                                bgcolor: "rgba(245, 158, 11, 0.12)",
                              },
                            }}
                          >
                            @kochamwenzangu
                          </Button>
                        </Stack>
                      </Grid>

                      <Grid size={{ xs: 12, md: 5 }}>
                        <Stack spacing={{ xs: 1.25, md: 2 }}>
                          {KOCHA_PILLARS.map((pillar, idx) => (
                            <Box
                              key={idx}
                              sx={{
                                p: { xs: 1.75, md: 2.5 },
                                borderRadius: { xs: "12px", md: "16px" },
                                bgcolor: "rgba(255, 255, 255, 0.05)",
                                border: "1px solid rgba(255, 255, 255, 0.1)",
                              }}
                            >
                              <Stack
                                direction="row"
                                spacing={1.25}
                                alignItems="flex-start"
                              >
                                <CheckCircleOutlineIcon
                                  sx={{
                                    color: "#f59e0b",
                                    fontSize: { xs: 18, md: 22 },
                                    mt: 0.2,
                                  }}
                                />
                                <Box>
                                  <Typography
                                    sx={{
                                      fontWeight: 700,
                                      color: "#ffffff",
                                      fontSize: { xs: "0.88rem", md: "1rem" },
                                      mb: 0.35,
                                    }}
                                  >
                                    {pillar.title}
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      color: "#94A3B8",
                                      fontSize: {
                                        xs: "0.78rem",
                                        md: "0.86rem",
                                      },
                                    }}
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

              {/* KOCHA MWENZANGU DYNAMIC CAROUSEL */}
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2, md: 3 },
                  mb: { xs: 5, md: 12 },
                  borderRadius: { xs: "16px", md: "22px" },
                  bgcolor: "#ffffff",
                  border: "1px solid #E2E8F0",
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  sx={{ mb: 1.5 }}
                >
                  <Box>
                    <Typography variant="overline" sx={{ mb: 0.15 }}>
                      Kocha Mwenzangu Highlights
                    </Typography>
                    <Typography
                      sx={{
                        fontFamily: displayFont,
                        fontWeight: 800,
                        fontSize: { xs: "1.2rem", md: "1.5rem" },
                        color: "#0F172A",
                        textTransform: "uppercase",
                        lineHeight: 1.1,
                      }}
                    >
                      Sessions &amp; Field Moments
                    </Typography>
                  </Box>

                  {carouselPhotos.length > 1 && (
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <IconButton
                        size="small"
                        aria-label="Previous photo"
                        onClick={() => goToSlide(activeSlide - 1)}
                        sx={{
                          border: "1px solid #E2E8F0",
                          bgcolor: "#F8FAFC",
                          "&:hover": { bgcolor: "#FEF3C7" },
                        }}
                      >
                        <ChevronLeftIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label="Next photo"
                        onClick={() => goToSlide(activeSlide + 1)}
                        sx={{
                          border: "1px solid #E2E8F0",
                          bgcolor: "#F8FAFC",
                          "&:hover": { bgcolor: "#FEF3C7" },
                        }}
                      >
                        <ChevronRightIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  )}
                </Stack>

                {loadingGallery ? (
                  <Box
                    sx={{ display: "flex", justifyContent: "center", py: 4 }}
                  >
                    <CircularProgress color="primary" size={28} />
                  </Box>
                ) : carouselPhotos.length === 0 ? (
                  <Box
                    sx={{
                      py: 3.5,
                      px: 2,
                      textAlign: "center",
                      borderRadius: "12px",
                      bgcolor: "#F8FAFC",
                      border: "1px dashed #CBD5E1",
                    }}
                  >
                    <Typography variant="body2" sx={{ color: "#64748B" }}>
                      No gallery photos uploaded yet. 
                    </Typography>
                  </Box>
                ) : (
                  <Box
                    ref={carouselTrackRef}
                    sx={{
                      display: "flex",
                      gap: { xs: 1.25, md: 2 },
                      overflowX: "auto",
                      scrollSnapType: "x mandatory",
                      pb: 1,
                      "&::-webkit-scrollbar": { height: 6 },
                      "&::-webkit-scrollbar-thumb": {
                        bgcolor: "#CBD5E1",
                        borderRadius: 999,
                      },
                    }}
                  >
                    {carouselPhotos.map((photo, index) => {
                      const shouldEagerLoad = Math.abs(index - activeSlide) <= 1;
                      return (
                        <Box
                          key={photo.id}
                          onClick={() => {
                            setActiveSlide(index);
                            setLightboxPhoto(photo);
                          }}
                          sx={{
                            flex: "0 0 auto",
                            width: { xs: 230, sm: 270, md: 310 },
                            scrollSnapAlign: "start",
                            cursor: "pointer",
                            borderRadius: "14px",
                            overflow: "hidden",
                            border:
                              index === activeSlide
                                ? "2px solid #f59e0b"
                                : "1px solid #E2E8F0",
                            bgcolor: "#0F172A",
                            transition: "border-color 0.2s ease",
                          }}
                        >
                          <Box
                            component="img"
                            src={photo.src}
                            alt={photo.caption}
                            loading={shouldEagerLoad ? "eager" : "lazy"}
                            sx={{
                              width: "100%",
                              height: { xs: 155, sm: 180, md: 205 },
                              objectFit: "cover",
                              display: "block",
                            }}
                          />
                          <Box sx={{ px: 1.5, py: 1, bgcolor: "#ffffff" }}>
                            <Typography
                              variant="caption"
                              noWrap
                              sx={{
                                display: "block",
                                fontWeight: 700,
                                color: "#0F172A",
                                fontSize: { xs: "0.72rem", md: "0.78rem" },
                              }}
                            >
                              {photo.caption}
                            </Typography>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>
                )}
              </Paper>

              {/* SECTION 2: DYNAMIC CLUB PROGRAMS */}
              <Box sx={{ mb: { xs: 5, md: 12 } }}>
                <Box sx={{ textAlign: "center", mb: { xs: 3, md: 6 } }}>
                  <Typography variant="overline" sx={{ mb: 0.5 }}>
                    Development Pathways
                  </Typography>
                  <Typography variant="h4" sx={{ mb: 1 }}>
                    Club Programs
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ maxWidth: 600, mx: "auto" }}
                  >
                    Structured training and community tracks built to serve
                    every stage of the basketball journey.
                  </Typography>
                </Box>

                {loadingPrograms ? (
                  <Box
                    sx={{ display: "flex", justifyContent: "center", py: 4 }}
                  >
                    <CircularProgress color="primary" size={32} />
                  </Box>
                ) : programs.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 3, md: 5 },
                      textAlign: "center",
                      borderRadius: { xs: "16px", md: "20px" },
                      bgcolor: "#ffffff",
                      border: "1px solid #E2E8F0",
                    }}
                  >
                    <Typography variant="h6" sx={{ mb: 0.5 }}>
                      No Active Programs Yet
                    </Typography>
                  </Paper>
                ) : (
                  <Grid container spacing={{ xs: 2, md: 3.5 }}>
                    {programs.map((program, idx) => {
                      const icons = [
                        <SportsBasketballIcon
                          sx={{
                            color: "#d97706",
                            fontSize: { xs: 20, md: 24 },
                          }}
                        />,
                        <EmojiEventsIcon
                          sx={{
                            color: "#d97706",
                            fontSize: { xs: 20, md: 24 },
                          }}
                        />,
                        <GroupsIcon
                          sx={{
                            color: "#d97706",
                            fontSize: { xs: 20, md: 24 },
                          }}
                        />,
                        <SchoolIcon
                          sx={{
                            color: "#d97706",
                            fontSize: { xs: 20, md: 24 },
                          }}
                        />,
                      ];

                      const isKochaMwenzangu =
                        Boolean(program.is_kocha_mwenzangu) ||
                        program.title.toLowerCase().includes("kocha mwenzangu");

                      return (
                        <Grid size={{ xs: 12, md: 6 }} key={program.id}>
                          <motion.div
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: (idx % 2) * 0.08 }}
                            style={{ height: "100%" }}
                          >
                            <Paper
                              elevation={0}
                              sx={{
                                height: "100%",
                                borderRadius: { xs: "16px", md: "20px" },
                                bgcolor: isKochaMwenzangu
                                  ? "#FFFBEB"
                                  : "#ffffff",
                                border: isKochaMwenzangu
                                  ? "2px solid #f59e0b"
                                  : "1px solid #E2E8F0",
                                overflow: "hidden",
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "space-between",
                                transition:
                                  "transform 0.25s ease, box-shadow 0.25s ease",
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
                                    height: { xs: 155, sm: 185, md: 200 },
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
                                    }}
                                  />
                                  {isKochaMwenzangu && (
                                    <Chip
                                      icon={
                                        <VolunteerActivismIcon
                                          sx={{
                                            fontSize: 13,
                                            color: "#ffffff !important",
                                          }}
                                        />
                                      }
                                      label="Kocha Mwenzangu Spotlight"
                                      size="small"
                                      sx={{
                                        position: "absolute",
                                        bottom: 10,
                                        left: 10,
                                        bgcolor: "#1a202c",
                                        color: "#fbbf24",
                                        fontWeight: 800,
                                        fontSize: { xs: "0.6rem", md: "0.68rem" },
                                        letterSpacing: "0.06em",
                                        textTransform: "uppercase",
                                      }}
                                    />
                                  )}
                                </Box>

                                <Box
                                  sx={{
                                    p: { xs: 2.25, md: 4 },
                                    pb:
                                      program.schedule || program.age_group
                                        ? 0
                                        : { xs: 2.25, md: 4 },
                                  }}
                                >
                                  <Stack
                                    direction="row"
                                    justifyContent="space-between"
                                    alignItems="center"
                                    sx={{ mb: { xs: 1.5, md: 2.5 } }}
                                  >
                                    <Box
                                      sx={{
                                        width: { xs: 38, md: 46 },
                                        height: { xs: 38, md: 46 },
                                        borderRadius: "10px",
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
                                          sx={{
                                            color: "#d97706",
                                            fontSize: { xs: 20, md: 24 },
                                          }}
                                        />
                                      ) : (
                                        icons[idx % icons.length]
                                      )}
                                    </Box>

                                    <Stack direction="row" spacing={0.75}>
                                      {program.is_featured && (
                                        <Chip
                                          label="Featured"
                                          size="small"
                                          sx={{
                                            height: { xs: 20, md: 24 },
                                            fontWeight: 800,
                                            fontSize: {
                                              xs: "0.6rem",
                                              md: "0.68rem",
                                            },
                                            letterSpacing: "0.05em",
                                            textTransform: "uppercase",
                                            bgcolor: "#f59e0b",
                                            color: "#1a202c",
                                          }}
                                        />
                                      )}
                                      {program.status && (
                                        <Chip
                                          label={program.status}
                                          size="small"
                                          sx={{
                                            height: { xs: 20, md: 24 },
                                            fontWeight: 800,
                                            fontSize: {
                                              xs: "0.6rem",
                                              md: "0.7rem",
                                            },
                                            letterSpacing: "0.06em",
                                            textTransform: "uppercase",
                                            bgcolor:
                                              program.status === "Open"
                                                ? "rgba(16, 185, 129, 0.12)"
                                                : "rgba(245, 158, 11, 0.14)",
                                            color:
                                              program.status === "Open"
                                                ? "#047857"
                                                : "#b45309",
                                          }}
                                        />
                                      )}
                                    </Stack>
                                  </Stack>

                                  {(program.tagline || program.category) && (
                                    <Typography
                                      variant="overline"
                                      sx={{ mb: 0.4 }}
                                    >
                                      {program.tagline || program.category}
                                    </Typography>
                                  )}

                                  <Typography
                                    variant="h6"
                                    sx={{ mb: { xs: 0.75, md: 1.5 } }}
                                  >
                                    {program.title}
                                  </Typography>

                                  <Typography
                                    variant="body2"
                                    sx={{ mb: { xs: 1.75, md: 3 } }}
                                  >
                                    {program.description}
                                  </Typography>
                                </Box>
                              </Box>

                              {(program.schedule || program.age_group) && (
                                <Box
                                  sx={{
                                    mx: { xs: 2.25, md: 4 },
                                    mb: { xs: 2.25, md: 4 },
                                    pt: { xs: 1.25, md: 2 },
                                    borderTop: "1px solid #F1F5F9",
                                    display: "flex",
                                    flexWrap: "wrap",
                                    justifyContent: "space-between",
                                    gap: 1,
                                  }}
                                >
                                  {program.schedule && (
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        fontWeight: 700,
                                        color: "#1a202c",
                                        fontSize: { xs: "0.72rem", md: "0.8rem" },
                                      }}
                                    >
                                      {program.schedule}
                                    </Typography>
                                  )}
                                  {program.age_group && (
                                    <Typography
                                      variant="caption"
                                      sx={{
                                        fontWeight: 600,
                                        color: "#64748B",
                                        fontSize: { xs: "0.72rem", md: "0.8rem" },
                                      }}
                                    >
                                      {program.age_group}
                                    </Typography>
                                  )}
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

              {/* SECTION 3: PARTNERS */}
              <Box>
                <Box sx={{ textAlign: "center", mb: { xs: 3, md: 6 } }}>
                  <Typography variant="overline" sx={{ mb: 0.5 }}>
                    Community Allies
                  </Typography>
                  <Typography variant="h4" sx={{ mb: 1 }}>
                    Our Partners
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ maxWidth: 600, mx: "auto" }}
                  >
                    Organizations helping us expand access, mentorship, and
                    opportunity on and off the court.
                  </Typography>
                </Box>

                {loadingPartners ? (
                  <Box
                    sx={{ display: "flex", justifyContent: "center", py: 4 }}
                  >
                    <CircularProgress color="primary" size={32} />
                  </Box>
                ) : partners.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      p: { xs: 3, md: 5 },
                      textAlign: "center",
                      borderRadius: { xs: "16px", md: "20px" },
                      bgcolor: "#ffffff",
                      border: "1px solid #E2E8F0",
                    }}
                  >
                    <HandshakeIcon
                      sx={{
                        fontSize: { xs: 32, md: 40 },
                        color: "#f59e0b",
                        mb: 1,
                      }}
                    />
                    <Typography variant="h6" sx={{ mb: 0.5 }}>
                      Partner With Us
                    </Typography>
                    <Typography variant="body2">
                      Interested in supporting Clique Mambas initiatives? Reach
                      out to collaborate.
                    </Typography>
                  </Paper>
                ) : (
                  <Grid container spacing={{ xs: 2, md: 3 }}>
                    {partners.map((partner) => (
                      <Grid
                        size={{ xs: 12, sm: 6, md: 4 }}
                        key={partner.id}
                      >
                        <Paper
                          elevation={0}
                          sx={{
                            p: { xs: 2.25, md: 3.5 },
                            height: "100%",
                            borderRadius: { xs: "16px", md: "20px" },
                            bgcolor: "#ffffff",
                            border: "1px solid #E2E8F0",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            transition:
                              "transform 0.25s ease, box-shadow 0.25s ease",
                            "&:hover": {
                              transform: "translateY(-4px)",
                              boxShadow: "0 14px 32px rgba(15, 23, 42, 0.08)",
                            },
                          }}
                        >
                          <Box>
                            <Stack
                              direction="row"
                              spacing={1.5}
                              alignItems="center"
                              sx={{ mb: { xs: 1.5, md: 2 } }}
                            >
                              {partner.logo_url ? (
                                <Box
                                  component="img"
                                  src={partner.logo_url}
                                  alt={partner.name}
                                  sx={{
                                    width: { xs: 42, md: 52 },
                                    height: { xs: 42, md: 52 },
                                    borderRadius: "12px",
                                    objectFit: "contain",
                                    border: "1px solid #E2E8F0",
                                    bgcolor: "#F8FAFC",
                                    p: 0.5,
                                  }}
                                />
                              ) : (
                                <Box
                                  sx={{
                                    width: { xs: 42, md: 52 },
                                    height: { xs: 42, md: 52 },
                                    borderRadius: "12px",
                                    bgcolor:
                                      partner.accent ||
                                      "rgba(245, 158, 11, 0.14)",
                                    color: "#1a202c",
                                    fontFamily: displayFont,
                                    fontWeight: 900,
                                    fontSize: { xs: "1rem", md: "1.2rem" },
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    flexShrink: 0,
                                  }}
                                >
                                  {partner.initials ||
                                    getInitials(partner.name)}
                                </Box>
                              )}
                              <Box sx={{ minWidth: 0 }}>
                                <Typography variant="h6" noWrap>
                                  {partner.name}
                                </Typography>
                                {(partner.tier || partner.focus) && (
                                  <Typography
                                    variant="overline"
                                    sx={{ fontSize: "0.62rem" }}
                                  >
                                    {partner.tier || partner.focus}
                                  </Typography>
                                )}
                              </Box>
                            </Stack>

                            <Typography variant="body2" sx={{ mb: 1.5 }}>
                              {partner.description}
                            </Typography>
                          </Box>

                          {partner.website_url && (
                            <Button
                              href={partner.website_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              size="small"
                              endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                              sx={{
                                alignSelf: "flex-start",
                                px: 0,
                                color: "#d97706",
                                fontWeight: 700,
                                textTransform: "none",
                                fontSize: { xs: "0.78rem", md: "0.85rem" },
                                "&:hover": { bgcolor: "transparent" },
                              }}
                            >
                              Visit Website
                            </Button>
                          )}
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
            </Container>
          </Box>

          {/* LIGHTBOX DIALOG */}
          <Dialog
            open={Boolean(lightboxPhoto)}
            onClose={() => setLightboxPhoto(null)}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: { xs: 3, md: 4 },
                overflow: "hidden",
                bgcolor: "#0f172a",
                color: "#ffffff",
              },
            }}
          >
            {lightboxPhoto && (
              <Box sx={{ position: "relative" }}>
                <IconButton
                  onClick={() => setLightboxPhoto(null)}
                  aria-label="Close photo"
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    bgcolor: "rgba(15, 23, 42, 0.72)",
                    color: "#ffffff",
                    "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>

                <Box
                  component="img"
                  src={lightboxPhoto.src}
                  alt={lightboxPhoto.caption}
                  sx={{
                    width: "100%",
                    maxHeight: "75vh",
                    objectFit: "contain",
                    display: "block",
                    bgcolor: "#020617",
                  }}
                />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                  sx={{ p: { xs: 1.75, md: 2.5 } }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontWeight: 700,
                        fontSize: { xs: "0.9rem", md: "1rem" },
                      }}
                    >
                      {lightboxPhoto.caption}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: "0.7rem",
                        textTransform: "uppercase",
                        letterSpacing: 1.2,
                        color: "#fbbf24",
                        fontWeight: 700,
                        mt: 0.25,
                      }}
                    >
                      Kocha Mwenzangu Archive
                    </Typography>
                  </Box>

                  <Button
                    href={KOCHA_INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    size="small"
                    startIcon={<InstagramIcon fontSize="small" />}
                    sx={{
                      color: "#fbbf24",
                      fontWeight: 700,
                      textTransform: "none",
                      flexShrink: 0,
                    }}
                  >
                    @kochamwenzangu
                  </Button>
                </Stack>
              </Box>
            )}
          </Dialog>

          <Footer />
        </Box>
      </ThemeProvider>
    </>
  );
};

export default Programs;