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
import type{ SyntheticEvent } from "react";
// Icons
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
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

type Result = {
  id: number;
  league_name: string;
  home_team_name: string;
  home_score: number;
  away_team_name: string;
  away_score: number;
  status: string;
  recorded_at: string;
  last_updated: string;
};

const formatMatchDate = (dateStr?: string): string | null => {
  if (!dateStr) return null;
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const ResultPage = () => {
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await axiosInstance.get("results/");
        setResults(response.data);
      } catch {
        setError("Oops! Failed to load match results. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const leagueTabs = useMemo(() => {
    const uniqueLeagues = Array.from(
      new Set(results.map((r) => r.league_name).filter(Boolean))
    );
    return [
      { label: "All Leagues", count: results.length },
      ...uniqueLeagues.map((league) => ({
        label: league,
        count: results.filter((r) => r.league_name === league).length,
      })),
    ];
  }, [results]);

  const handleTabChange = (_event: SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const filteredResults = useMemo(() => {
    if (tabValue === 0) return results;
    const selectedLeague = leagueTabs[tabValue]?.label;
    return results.filter((r) => r.league_name === selectedLeague);
  }, [results, leagueTabs, tabValue]);

  return (
    <>
      <SEO
        title="Latest Match Results & League Scores"
        description="Check the latest Clique Mambas match results, final scores, and league standings."
        path="/results"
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
                    <EmojiEventsIcon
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
                      Scoreboard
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
                    Latest Match Results
                  </Typography>
                </Box>

                {/* Pill Filter Tabs */}
                <Tabs
                  value={tabValue}
                  onChange={handleTabChange}
                  variant="scrollable"
                  scrollButtons="auto"
                  allowScrollButtonsMobile
                  sx={{
                    minHeight: { xs: "36px", md: "40px" },
                    bgcolor: "#f1f5f9",
                    p: 0.45,
                    borderRadius: "999px",
                    maxWidth: "100%",
                    mx: { xs: "auto", md: 0 },
                    "& .MuiTabs-indicator": { display: "none" },
                    "& .MuiTabs-flexContainer": { gap: 0.4 },
                  }}
                >
                  {leagueTabs.map((item) => (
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
                  sx={{
                    fontSize: { xs: "0.8rem", md: "0.85rem" },
                    color: "text.secondary",
                  }}
                >
                  Loading match results...
                </Typography>
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ borderRadius: 3 }}>
                {error}
              </Alert>
            ) : filteredResults.length === 0 ? (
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
                <EmojiEventsIcon
                  sx={{ fontSize: { xs: 34, md: 42 }, color: "#cbd5e1", mb: 1 }}
                />
                <Typography
                  sx={{
                    fontWeight: 700,
                    color: "#1a202c",
                    fontSize: { xs: "0.95rem", md: "1.05rem" },
                  }}
                >
                  No match results available yet
                </Typography>
                <Typography
                  sx={{
                    color: "text.secondary",
                    fontSize: { xs: "0.78rem", md: "0.85rem" },
                    mt: 0.5,
                  }}
                >
                  Switch leagues above or check back after the next game wraps.
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={{ xs: 1.75, sm: 2.5, md: 3 }}>
                <AnimatePresence mode="popLayout">
                  {filteredResults.map((result) => {
                    const isFinal = result.status.toLowerCase() === "final";
                    const accentColor = isFinal ? "#FF5722" : "#2196F3";
                    const homeWon = result.home_score > result.away_score;
                    const awayWon = result.away_score > result.home_score;
                    const matchDate = formatMatchDate(
                      result.recorded_at || result.last_updated
                    );

                    return (
                      <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={result.id}>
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
                              border: "1px solid #e2e8f0",
                              boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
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
                                justifyContent: "space-between",
                              }}
                            >
                              {/* Top Row: League & Match Status */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 1,
                                  mb: { xs: 1.25, md: 2 },
                                }}
                              >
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
                                  {result.league_name}
                                </Typography>

                                <Chip
                                  label={result.status}
                                  size="small"
                                  sx={{
                                    height: { xs: "21px", md: "24px" },
                                    fontSize: { xs: "0.62rem", md: "0.68rem" },
                                    fontWeight: 800,
                                    letterSpacing: "0.5px",
                                    textTransform: "uppercase",
                                    color: accentColor,
                                    bgcolor: isFinal
                                      ? "rgba(255, 87, 34, 0.1)"
                                      : "rgba(33, 150, 243, 0.1)",
                                    borderRadius: "999px",
                                    flexShrink: 0,
                                  }}
                                />
                              </Box>

                              {/* Scoreboard Rows */}
                              <Box
                                sx={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: { xs: 0.85, md: 1.25 },
                                }}
                              >
                                {/* Home Team */}
                                <Box
                                  sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 1.25,
                                    p: { xs: 1, md: 1.25 },
                                    borderRadius: 2,
                                    bgcolor: homeWon
                                      ? "rgba(255, 87, 34, 0.06)"
                                      : "#f8fafc",
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.84rem", md: "0.95rem" },
                                      fontWeight: homeWon ? 800 : 600,
                                      color: homeWon ? "#1a202c" : "#334155",
                                    }}
                                  >
                                    {result.home_team_name}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "1.1rem", md: "1.35rem" },
                                      fontWeight: 900,
                                      color: homeWon
                                        ? "primary.main"
                                        : "#1a202c",
                                      lineHeight: 1,
                                    }}
                                  >
                                    {result.home_score}
                                  </Typography>
                                </Box>

                                {/* Away Team */}
                                <Box
                                  sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: 1.25,
                                    p: { xs: 1, md: 1.25 },
                                    borderRadius: 2,
                                    bgcolor: awayWon
                                      ? "rgba(255, 87, 34, 0.06)"
                                      : "#f8fafc",
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.84rem", md: "0.95rem" },
                                      fontWeight: awayWon ? 800 : 600,
                                      color: awayWon ? "#1a202c" : "#334155",
                                    }}
                                  >
                                    {result.away_team_name}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "1.1rem", md: "1.35rem" },
                                      fontWeight: 900,
                                      color: awayWon
                                        ? "primary.main"
                                        : "#1a202c",
                                      lineHeight: 1,
                                    }}
                                  >
                                    {result.away_score}
                                  </Typography>
                                </Box>
                              </Box>

                              {matchDate && (
                                <>
                                  <Divider
                                    sx={{
                                      borderColor: "#f1f5f9",
                                      my: { xs: 1.25, md: 1.75 },
                                    }}
                                  />
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 0.75,
                                    }}
                                  >
                                    <CalendarTodayOutlinedIcon
                                      sx={{
                                        fontSize: { xs: "0.8rem", md: "0.85rem" },
                                        color: "#64748b",
                                      }}
                                    />
                                    <Typography
                                      sx={{
                                        fontSize: { xs: "0.7rem", md: "0.75rem" },
                                        color: "text.secondary",
                                      }}
                                    >
                                      {matchDate}
                                    </Typography>
                                  </Box>
                                </>
                              )}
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

export default ResultPage;