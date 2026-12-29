import { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  CircularProgress,
  Alert,
  Grid,
  Tabs,
  Tab,
  Container,
  Chip,
} from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { motion, AnimatePresence } from "framer-motion";
import NavBar from "../components/Nav/NavBar";
import Footer from "../components/Footer";
import axiosInstance from "../api/axiosInstance";
import type { SyntheticEvent } from "react";
// Icons
import SportsBasketballIcon from "@mui/icons-material/SportsBasketball";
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

const CLOUDINARY_CLOUD_NAME = "doairargz";

type Player = {
  id: number;
  name: string;
  jersey_number: number;
  position: "PG" | "SG" | "SF" | "PF" | "C";
  image?: string;
};

const POSITION_LABELS: Record<Player["position"], string> = {
  PG: "Point Guard",
  SG: "Shooting Guard",
  SF: "Small Forward",
  PF: "Power Forward",
  C: "Center",
};

const Roster = () => {
  const [teamRoster, setTeamRoster] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);

  const categories = ["All", "Guards", "Forwards", "Centers"];

  useEffect(() => {
    const fetchRoster = async () => {
      try {
        const response = await axiosInstance.get("roster/");
        setTeamRoster(response.data);
      } catch {
        setError("Oops! Failed to load the team roster. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchRoster();
  }, []);

  const handleTabChange = (_event: SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const sortedRoster = useMemo(
    () => [...teamRoster].sort((a, b) => a.jersey_number - b.jersey_number),
    [teamRoster]
  );

  const filteredPlayers = useMemo(
    () =>
      sortedRoster.filter((player) => {
        switch (tabValue) {
          case 1:
            return ["PG", "SG"].includes(player.position);
          case 2:
            return ["SF", "PF"].includes(player.position);
          case 3:
            return player.position === "C";
          default:
            return true;
        }
      }),
    [sortedRoster, tabValue]
  );

  const counts = useMemo(
    () => ({
      all: teamRoster.length,
      guards: teamRoster.filter((p) => ["PG", "SG"].includes(p.position)).length,
      forwards: teamRoster.filter((p) => ["SF", "PF"].includes(p.position)).length,
      centers: teamRoster.filter((p) => p.position === "C").length,
    }),
    [teamRoster]
  );

  const getPlayerPhoto = (player: Player) => {
    const initials = player.name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    const fallback = `https://placehold.co/200x200/FF5722/FFFFFF?text=${initials || "CM"}`;

    if (!player.image) return fallback;
    if (player.image.startsWith("http")) return player.image;
    return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/${player.image}`;
  };

  return (
    <>
      <SEO
        title="Official Team Roster & Players"
        description="Meet the active Clique Mambas basketball athletes competing in Nairobi."
        path="/roster"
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
                      Active Squad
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
                    Our Elite Roster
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
                    maxWidth: "100%",
                    mx: { xs: "auto", md: 0 },
                    "& .MuiTabs-indicator": { display: "none" },
                    "& .MuiTabs-flexContainer": { gap: 0.4 },
                  }}
                >
                  {[
                    { label: categories[0], count: counts.all },
                    { label: categories[1], count: counts.guards },
                    { label: categories[2], count: counts.forwards },
                    { label: categories[3], count: counts.centers },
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
                  sx={{
                    fontSize: { xs: "0.8rem", md: "0.85rem" },
                    color: "text.secondary",
                  }}
                >
                  Loading team roster...
                </Typography>
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ borderRadius: 3 }}>
                {error}
              </Alert>
            ) : filteredPlayers.length === 0 ? (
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
                  No players listed in this position group
                </Typography>
                <Typography
                  sx={{
                    color: "text.secondary",
                    fontSize: { xs: "0.78rem", md: "0.85rem" },
                    mt: 0.5,
                  }}
                >
                  Select another position filter above to view active squad
                  members.
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={{ xs: 1.75, sm: 2.5, md: 3 }}>
                <AnimatePresence mode="popLayout">
                  {filteredPlayers.map((player) => {
                    const isGuard = ["PG", "SG"].includes(player.position);
                    const accentColor = isGuard ? "#FF5722" : "#2196F3";

                    return (
                      <Grid size={{ xs: 12, sm: 6, lg: 4 }} key={player.id}>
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
                              {/* Top Row: Position Role & Position Code Pill */}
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
                                  }}
                                >
                                  {POSITION_LABELS[player.position]}
                                </Typography>

                                <Chip
                                  label={player.position}
                                  size="small"
                                  sx={{
                                    height: { xs: "21px", md: "24px" },
                                    fontSize: { xs: "0.62rem", md: "0.7rem" },
                                    fontWeight: 800,
                                    letterSpacing: "0.5px",
                                    color: accentColor,
                                    bgcolor: isGuard
                                      ? "rgba(255, 87, 34, 0.1)"
                                      : "rgba(33, 150, 243, 0.1)",
                                    borderRadius: "999px",
                                  }}
                                />
                              </Box>

                              {/* Middle Row: Avatar + Player Name & Jersey */}
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: { xs: 1.5, md: 2 },
                                }}
                              >
                                <Avatar
                                  src={getPlayerPhoto(player)}
                                  alt={player.name}
                                  sx={{
                                    width: { xs: 56, sm: 66, md: 72 },
                                    height: { xs: 56, sm: 66, md: 72 },
                                    borderRadius: { xs: 2.5, md: 3 },
                                    border: `2px solid ${accentColor}`,
                                    bgcolor: "#f1f5f9",
                                    flexShrink: 0,
                                  }}
                                />

                                <Box sx={{ minWidth: 0 }}>
                                  <Typography
                                    sx={{
                                      fontSize: { xs: "0.78rem", md: "0.85rem" },
                                      fontWeight: 800,
                                      color: "primary.main",
                                      letterSpacing: "0.5px",
                                      lineHeight: 1.1,
                                      mb: 0.25,
                                    }}
                                  >
                                    #{player.jersey_number}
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
                                    {player.name}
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

export default Roster;