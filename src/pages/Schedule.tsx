import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Container,
  Tabs,
  Tab,
  Chip,
  Divider,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion, AnimatePresence } from "framer-motion";
import NavBar from "../components/Nav/NavBar";
import Footer from "../components/Footer";
import axiosInstance from "../api/axiosInstance";
import type { SyntheticEvent } from "react";
// Icons
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import SportsBasketballIcon from "@mui/icons-material/SportsBasketball";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import FlightTakeoffOutlinedIcon from "@mui/icons-material/FlightTakeoffOutlined";
import SEO from "../components/SEO";

const theme = createTheme({
  palette: {
    primary: { main: "#FF5722" },
    secondary: { main: "#2196F3" },
    background: { default: "#f4f6f8" },
    text: { primary: "#1a202c", secondary: "#64748b" },
  },
  typography: {
    fontFamily: "Poppins, sans-serif",
    h4: {
      fontFamily: "Raleway, sans-serif",
      fontWeight: 800,
      letterSpacing: "0.4px",
    },
  },
});

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18 },
  },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.16 } },
};

type Schedule = {
  id: number;
  opponent: string;
  game_time: string;
  location: string;
  game_date: string;
  game_type: "HOME" | "AWAY";
  league_name: string;
};

/** Parses YYYY-MM-DD safely in local time so UTC midnight never shifts a day backward */
const parseLocalDate = (dateStr: string): Date => {
  const [year, month, day] = dateStr.split("-").map(Number);
  if (year && month && day) {
    return new Date(year, month - 1, day);
  }
  return new Date(dateStr);
};

const ScheduleComponent = () => {
  const [schedule, setSchedule] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);

  const categories = ["All Games", "Home", "Away"];

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const response = await axiosInstance.get("schedule/");
        setSchedule(response.data);
      } catch {
        setError("Oops! Failed to load schedule. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const handleTabChange = (_event: SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const sortedSchedule = useMemo(
    () =>
      [...schedule].sort(
        (a, b) =>
          parseLocalDate(a.game_date).getTime() -
          parseLocalDate(b.game_date).getTime()
      ),
    [schedule]
  );

  const filteredGames = useMemo(
    () =>
      sortedSchedule.filter((game) => {
        if (tabValue === 1) return game.game_type === "HOME";
        if (tabValue === 2) return game.game_type === "AWAY";
        return true;
      }),
    [sortedSchedule, tabValue]
  );

  const counts = useMemo(
    () => ({
      all: schedule.length,
      home: schedule.filter((g) => g.game_type === "HOME").length,
      away: schedule.filter((g) => g.game_type === "AWAY").length,
    }),
    [schedule]
  );

  const eventsSchema = filteredGames.map((game) => {
    const isHome = game.game_type === "HOME";
    return {
      "@context": "https://schema.org",
      "@type": "SportsEvent",
      name: `Clique Mambas vs. ${game.opponent}`,
      startDate: game.game_date,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: {
        "@type": "Place",
        name: game.location,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Nairobi",
          addressCountry: "KE",
        },
      },
      homeTeam: {
        "@type": "SportsTeam",
        name: isHome ? "Clique Mambas" : game.opponent,
      },
      awayTeam: {
        "@type": "SportsTeam",
        name: isHome ? game.opponent : "Clique Mambas",
      },
    };
  });

  return (
    <>
      <SEO
        title="Upcoming Basketball Fixtures & Game Schedule"
        description="View upcoming Clique Mambas basketball fixtures, tip-off times, home court games, and away matchups in Nairobi."
        path="/schedule"
        jsonLd={eventsSchema}
      />

      <ThemeProvider theme={theme}>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            minHeight: "100vh",
            bgcolor: "background.default",
          }}
        >
          {/* --- STICKY FROSTED HEADER --- */}
          <Box
            sx={{
              position: "sticky",
              top: 0,
              zIndex: 1200,
              bgcolor: "rgba(255, 255, 255, 0.94)",
              backdropFilter: "blur(10px)",
              borderBottom: "1px solid #e2e8f0",
              boxShadow: "0 4px 20px rgba(15, 23, 42, 0.05)",
            }}
          >
            <NavBar />

            <Container maxWidth="lg" sx={{ py: { xs: 1.5, md: 2.5 } }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: { xs: "stretch", md: "center" },
                  justifyContent: "space-between",
                  gap: { xs: 1.25, md: 2 },
                }}
              >
                {/* Title + Subtitle */}
                <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.6,
                      mb: 0.15,
                    }}
                  >
                    <SportsBasketballIcon
                      sx={{
                        fontSize: { xs: "0.85rem", md: "1rem" },
                        color: "primary.main",
                      }}
                    />
                    <Typography
                      sx={{
                        fontSize: { xs: "0.65rem", md: "0.72rem" },
                        fontWeight: 700,
                        letterSpacing: "1.2px",
                        textTransform: "uppercase",
                        color: "primary.main",
                      }}
                    >
                      Season Fixtures
                    </Typography>
                  </Box>
                  <Typography
                    variant="h4"
                    sx={{
                      fontSize: { xs: "1.2rem", sm: "1.45rem", md: "1.75rem" },
                      color: "#1a202c",
                      lineHeight: 1.15,
                    }}
                  >
                    Upcoming Games
                  </Typography>
                </Box>

                {/* Pill Filter Tabs */}
                <Tabs
                  value={tabValue}
                  onChange={handleTabChange}
                  variant="scrollable"
                  scrollButtons={false}
                  sx={{
                    minHeight: { xs: "36px", md: "40px" },
                    bgcolor: "#f1f5f9",
                    p: 0.45,
                    borderRadius: "999px",
                    mx: { xs: "auto", md: 0 },
                    "& .MuiTabs-indicator": { display: "none" },
                    "& .MuiTabs-flexContainer": { gap: 0.4 },
                  }}
                >
                  {[
                    { label: categories[0], count: counts.all },
                    { label: categories[1], count: counts.home },
                    { label: categories[2], count: counts.away },
                  ].map((item) => (
                    <Tab
                      key={item.label}
                      label={`${item.label} (${item.count})`}
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        minHeight: { xs: "30px", md: "34px" },
                        px: { xs: 1.25, sm: 2.25 },
                        borderRadius: "999px",
                        fontSize: { xs: "0.72rem", sm: "0.8rem" },
                        color: "text.secondary",
                        whiteSpace: "nowrap",
                        transition: "all 0.2s ease",
                        "&.Mui-selected": {
                          color: "white",
                          bgcolor: "primary.main",
                          boxShadow: "0 4px 12px rgba(255, 87, 34, 0.32)",
                        },
                      }}
                    />
                  ))}
                </Tabs>
              </Box>
            </Container>
          </Box>

          {/* --- MAIN CONTENT --- */}
          <Container
            component="main"
            maxWidth="lg"
            sx={{
              py: { xs: 2.5, sm: 3.5, md: 5 },
              flexGrow: 1,
            }}
          >
            {loading ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  py: { xs: 7, md: 10 },
                  gap: 1.5,
                }}
              >
                <CircularProgress color="primary" size={32} />
                <Typography
                  sx={{ fontSize: { xs: "0.8rem", md: "0.85rem" }, color: "text.secondary" }}
                >
                  Loading upcoming fixtures...
                </Typography>
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ borderRadius: 3 }}>
                {error}
              </Alert>
            ) : filteredGames.length === 0 ? (
              <Box
                sx={{
                  textAlign: "center",
                  py: { xs: 5, md: 8 },
                  px: { xs: 2, md: 3 },
                  bgcolor: "white",
                  borderRadius: { xs: 3, md: 4 },
                  border: "1px solid #e2e8f0",
                }}
              >
                <SportsBasketballIcon
                  sx={{ fontSize: { xs: 34, md: 42 }, color: "#cbd5e1", mb: 1 }}
                />
                <Typography
                  sx={{
                    fontWeight: 700,
                    color: "#1a202c",
                    fontSize: { xs: "0.95rem", md: "1.05rem" },
                  }}
                >
                  No games scheduled in this category
                </Typography>
                <Typography
                  sx={{
                    color: "text.secondary",
                    fontSize: { xs: "0.78rem", md: "0.85rem" },
                    mt: 0.5,
                  }}
                >
                  Switch tabs above or check back soon for updated fixtures.
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={{ xs: 1.75, sm: 2.5, md: 3 }}>
                <AnimatePresence mode="popLayout">
                  {filteredGames.map((game, index) => {
                    const gameDate = parseLocalDate(game.game_date);
                    const isHome = game.game_type === "HOME";
                    const isNextUp = index === 0 && tabValue === 0;
                    const accentColor = isHome ? "#FF5722" : "#2196F3";

                    return (
                      <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={game.id}>
                        <motion.div
                          variants={itemVariants}
                          initial="hidden"
                          animate="visible"
                          exit="exit"
                          layout
                          style={{ height: "100%" }}
                        >
                          <Card
                            elevation={0}
                            sx={{
                              height: "100%",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "space-between",
                              borderRadius: { xs: 3, md: 4 },
                              bgcolor: "white",
                              border: isNextUp
                                ? "1.5px solid rgba(255, 87, 34, 0.45)"
                                : "1px solid #e2e8f0",
                              boxShadow: isNextUp
                                ? "0 12px 28px rgba(255, 87, 34, 0.1)"
                                : "0 4px 16px rgba(15, 23, 42, 0.04)",
                              overflow: "hidden",
                              transition:
                                "transform 0.22s ease, box-shadow 0.22s ease",
                              "&:hover": {
                                transform: "translateY(-4px)",
                                boxShadow: "0 14px 30px rgba(15, 23, 42, 0.09)",
                              },
                            }}
                          >
                            {/* Top Accent Bar */}
                            <Box
                              sx={{
                                height: "4px",
                                width: "100%",
                                bgcolor: accentColor,
                              }}
                            />

                            <CardContent
                              sx={{
                                p: { xs: 1.75, sm: 2.5, md: 2.75 },
                                "&:last-child": {
                                  pb: { xs: 1.75, sm: 2.5, md: 2.75 },
                                },
                                flexGrow: 1,
                                display: "flex",
                                flexDirection: "column",
                              }}
                            >
                              {/* Top Row: League Tag & Home/Away Pill */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 1,
                                  mb: { xs: 1.25, md: 2 },
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.65,
                                    minWidth: 0,
                                  }}
                                >
                                  <EmojiEventsIcon
                                    sx={{
                                      fontSize: { xs: "0.85rem", md: "0.95rem" },
                                      color: "primary.main",
                                      flexShrink: 0,
                                    }}
                                  />
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.66rem", md: "0.73rem" },
                                      fontWeight: 700,
                                      color: "text.secondary",
                                      textTransform: "uppercase",
                                      letterSpacing: "0.4px",
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    }}
                                  >
                                    {game.league_name}
                                  </Typography>
                                </Box>

                                <Chip
                                  icon={
                                    isHome ? (
                                      <HomeWorkOutlinedIcon
                                        sx={{
                                          fontSize: "0.8rem !important",
                                          color: `${accentColor} !important`,
                                        }}
                                      />
                                    ) : (
                                      <FlightTakeoffOutlinedIcon
                                        sx={{
                                          fontSize: "0.8rem !important",
                                          color: `${accentColor} !important`,
                                        }}
                                      />
                                    )
                                  }
                                  label={game.game_type}
                                  size="small"
                                  sx={{
                                    height: { xs: "21px", md: "24px" },
                                    fontSize: { xs: "0.62rem", md: "0.68rem" },
                                    fontWeight: 800,
                                    letterSpacing: "0.5px",
                                    color: accentColor,
                                    bgcolor: isHome
                                      ? "rgba(255, 87, 34, 0.1)"
                                      : "rgba(33, 150, 243, 0.1)",
                                    borderRadius: "999px",
                                    flexShrink: 0,
                                  }}
                                />
                              </Box>

                              {/* Middle Row: Calendar Badge + Matchup */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: { xs: 1.5, md: 2 },
                                  mb: { xs: 1.5, md: 2.25 },
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    minWidth: { xs: "52px", sm: "60px", md: "64px" },
                                    height: { xs: "58px", sm: "64px", md: "68px" },
                                    bgcolor: isHome
                                      ? "rgba(255, 87, 34, 0.08)"
                                      : "rgba(33, 150, 243, 0.08)",
                                    border: `1px solid ${
                                      isHome
                                        ? "rgba(255, 87, 34, 0.22)"
                                        : "rgba(33, 150, 243, 0.22)"
                                    }`,
                                    borderRadius: 2.5,
                                    px: 0.75,
                                    flexShrink: 0,
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.6rem", md: "0.68rem" },
                                      fontWeight: 800,
                                      color: accentColor,
                                      letterSpacing: "0.7px",
                                    }}
                                  >
                                    {gameDate
                                      .toLocaleString("default", {
                                        month: "short",
                                      })
                                      .toUpperCase()}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "1.15rem", md: "1.4rem" },
                                      fontWeight: 900,
                                      color: "#1a202c",
                                      lineHeight: 1.05,
                                    }}
                                  >
                                    {gameDate.getDate()}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.58rem", md: "0.65rem" },
                                      fontWeight: 600,
                                      color: "text.secondary",
                                    }}
                                  >
                                    {gameDate.toLocaleString("default", {
                                      weekday: "short",
                                    })}
                                  </Typography>
                                </Box>

                                <Box sx={{ minWidth: 0 }}>
                                  {isNextUp && (
                                    <Typography
                                      sx={{
                                        fontSize: { xs: "0.6rem", md: "0.66rem" },
                                        fontWeight: 800,
                                        color: "primary.main",
                                        textTransform: "uppercase",
                                        letterSpacing: "0.9px",
                                        mb: 0.15,
                                      }}
                                    >
                                      Next Tip-Off
                                    </Typography>
                                  )}
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.68rem", md: "0.75rem" },
                                      fontWeight: 600,
                                      color: "text.secondary",
                                    }}
                                  >
                                    Clique Mambas vs.
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.98rem", md: "1.12rem" },
                                      fontWeight: 800,
                                      color: "#1a202c",
                                      lineHeight: 1.2,
                                      display: "-webkit-box",
                                      WebkitLineClamp: 2,
                                      WebkitBoxOrient: "vertical",
                                      overflow: "hidden",
                                    }}
                                  >
                                    {game.opponent}
                                  </Typography>
                                </Box>
                              </Box>

                              <Divider
                                sx={{
                                  borderColor: "#f1f5f9",
                                  mb: { xs: 1.25, md: 1.75 },
                                }}
                              />

                              {/* Bottom Metadata: Time & Venue */}
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: { xs: 0.55, md: 0.85 },
                                  mt: "auto",
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.85,
                                  }}
                                >
                                  <AccessTimeIcon
                                    sx={{
                                      fontSize: { xs: "0.85rem", md: "0.95rem" },
                                      color: "primary.main",
                                    }}
                                  />
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.74rem", md: "0.8rem" },
                                      fontWeight: 600,
                                      color: "#334155",
                                    }}
                                  >
                                    Tip-off: {game.game_time}
                                  </Typography>
                                </Box>

                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.85,
                                  }}
                                >
                                  <LocationOnIcon
                                    sx={{
                                      fontSize: { xs: "0.85rem", md: "0.95rem" },
                                      color: "#64748b",
                                      flexShrink: 0,
                                    }}
                                  />
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.74rem", md: "0.8rem" },
                                      color: "text.secondary",
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    }}
                                  >
                                    {game.location}
                                  </Typography>
                                </Box>
                              </Box>
                            </CardContent>
                          </Card>
                        </motion.div>
                      </Grid>
                    );
                  })}
                </AnimatePresence>
              </Grid>
            )}
          </Container>

          <Footer />
        </Box>
      </ThemeProvider>
    </>
  );
};

export default ScheduleComponent;