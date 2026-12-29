import { useState, useEffect, useMemo } from "react";
import axiosInstance from "../api/axiosInstance";
import NavBar from "../components/Nav/NavBar";
import Footer from "../components/Footer";
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Grid,
  CircularProgress,
  Alert,
  ThemeProvider,
  createTheme,
  ImageList,
  ImageListItem,
  useMediaQuery,
  Container,
  Tabs,
  Tab,
  Stack,
  Chip,
  Divider,
  Dialog,
  DialogContent,
  IconButton,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { styled } from "@mui/system";

// Icons
import NewspaperOutlinedIcon from "@mui/icons-material/NewspaperOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import CloseIcon from "@mui/icons-material/Close";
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

const StyledImageListItem = styled(ImageListItem)(({ theme }) => ({
  borderRadius: "14px",
  overflow: "hidden",
  cursor: "pointer",
  border: "1px solid #e2e8f0",
  backgroundColor: "white",
  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
  [theme.breakpoints.up("md")]: {
    borderRadius: "16px",
  },
  "& img": {
    width: "100%",
    height: "100%",
    display: "block",
    transition: "transform 0.5s cubic-bezier(0.33, 1, 0.68, 1)",
  },
  "&:hover img": {
    transform: "scale(1.06)",
  },
  "&:hover .overlay": {
    opacity: 1,
  },
}));

const ImageOverlay = styled(Box)(({ theme }) => ({
  position: "absolute",
  inset: 0,
  background:
    "linear-gradient(to top, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.25) 55%, transparent 100%)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-end",
  padding: "14px",
  opacity: 0,
  transition: "opacity 0.3s ease",
  color: "white",
  [theme.breakpoints.up("md")]: {
    padding: "20px",
  },
}));

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18 },
  },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.16 } },
};

type Article = {
  id: number;
  title: string;
  content: string;
  published_date: string;
  image_url: string | null;
};

type GalleryItem = {
  id: number;
  caption: string;
  image_url: string | null;
};

const formatPublishedDate = (dateStr?: string): string => {
  if (!dateStr) return "Recent Update";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return "Recent Update";
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const News = () => {
  const [news, setNews] = useState<Article[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tabValue, setTabValue] = useState(0);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);

  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTab = useMediaQuery(theme.breakpoints.down("md"));
  const cols = isMobile ? 1 : isTab ? 2 : 3;

  useEffect(() => {
    const fetchMediaCenter = async () => {
      setLoading(true);
      setError(null);
      try {
        const [newsRes, galleryRes] = await Promise.all([
          axiosInstance.get("news/"),
          axiosInstance.get("gallery/"),
        ]);
        setNews(newsRes.data);
        setGallery(galleryRes.data);
      } catch {
        setError(
          "Oops! Failed to load Media Center content. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchMediaCenter();
  }, []);

  const sortedNews = useMemo(
    () =>
      [...news].sort(
        (a, b) =>
          new Date(b.published_date).getTime() -
          new Date(a.published_date).getTime()
      ),
    [news]
  );

  const handleTabChange = (_event: unknown, newValue: number) => {
    setTabValue(newValue);
  };

  const newsSchema = sortedNews.slice(0, 10).map((article) => ({
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    datePublished: article.published_date,
    image: article.image_url ? [article.image_url] : undefined,
    author: {
      "@type": "Organization",
      name: "Clique Mambas",
      url: "https://cliquemambas.org",
    },
    publisher: {
      "@type": "Organization",
      name: "Clique Mambas",
      logo: {
        "@type": "ImageObject",
        url: "https://cliquemambas.org/logo.png",
      },
    },
  }));

  return (
    <>
      <SEO
        title="Club News, Recaps & Media Gallery"
        description="Read the latest Clique Mambas club news, game recaps, and browse photos from the Mamba Archives."
        path="/news"
        jsonLd={newsSchema}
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
                {/* Title + Eyebrow */}
                <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.6,
                      mb: 0.15,
                    }}
                  >
                    <NewspaperOutlinedIcon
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
                      Press &amp; Archives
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
                    Media Center
                  </Typography>
                </Box>

                {/* Pill Filter Tabs */}
                <Tabs
                  value={tabValue}
                  onChange={handleTabChange}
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
                    { label: "Latest News", count: news.length },
                    { label: "Gallery", count: gallery.length },
                  ].map((item) => (
                    <Tab
                      key={item.label}
                      label={`${item.label} (${item.count})`}
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        minHeight: { xs: "30px", md: "34px" },
                        px: { xs: 1.4, sm: 2.5 },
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
            sx={{ py: { xs: 2.5, sm: 3.5, md: 5 }, flexGrow: 1 }}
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
                  Loading media center...
                </Typography>
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ borderRadius: 3 }}>
                {error}
              </Alert>
            ) : (
              <AnimatePresence mode="wait">
                {tabValue === 0 ? (
                  <motion.div
                    key="news"
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    {sortedNews.length === 0 ? (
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
                        <NewspaperOutlinedIcon
                          sx={{
                            fontSize: { xs: 34, md: 42 },
                            color: "#cbd5e1",
                            mb: 1,
                          }}
                        />
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: "#1a202c",
                            fontSize: { xs: "0.95rem", md: "1.05rem" },
                          }}
                        >
                          No news articles published yet
                        </Typography>
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: { xs: "0.78rem", md: "0.85rem" },
                            mt: 0.5,
                          }}
                        >
                          Check back soon for team announcements, recaps, and
                          club updates.
                        </Typography>
                      </Box>
                    ) : (
                      <Grid container spacing={{ xs: 1.75, sm: 2.5, md: 3 }}>
                        {sortedNews.map((article, index) => {
                          const isLeadStory = index === 0;
                          const accentColor = isLeadStory ? "#FF5722" : "#2196F3";

                          return (
                            <Grid
                              size={{ xs: 12, md: isLeadStory ? 12 : 6 }}
                              key={article.id}
                            >
                              <Card
                                elevation={0}
                                onClick={() => setSelectedArticle(article)}
                                sx={{
                                  height: "100%",
                                  display: "flex",
                                  flexDirection: "column",
                                  borderRadius: { xs: 3, md: 4 },
                                  bgcolor: "white",
                                  cursor: "pointer",
                                  border: isLeadStory
                                    ? "1.5px solid rgba(255, 87, 34, 0.4)"
                                    : "1px solid #e2e8f0",
                                  boxShadow: isLeadStory
                                    ? "0 12px 28px rgba(255, 87, 34, 0.08)"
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

                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: {
                                      xs: "column",
                                      md: isLeadStory ? "row" : "column",
                                    },
                                    flexGrow: 1,
                                  }}
                                >
                                  <CardMedia
                                    component="img"
                                    image={
                                      article.image_url ||
                                      "https://placehold.co/800x500/1a202c/FFFFFF?text=CLIQUE+MAMBAS+NEWS"
                                    }
                                    alt={article.title}
                                    sx={{
                                      width: {
                                        xs: "100%",
                                        md: isLeadStory ? "46%" : "100%",
                                      },
                                      height: {
                                        xs: 175,
                                        sm: 210,
                                        md: isLeadStory ? 310 : 220,
                                      },
                                      objectFit: "cover",
                                      bgcolor: "#f1f5f9",
                                      flexShrink: 0,
                                    }}
                                  />

                                  <CardContent
                                    sx={{
                                      flex: 1,
                                      p: { xs: 1.75, sm: 2.5, md: 3 },
                                      "&:last-child": {
                                        pb: { xs: 1.75, sm: 2.5, md: 3 },
                                      },
                                      display: "flex",
                                      flexDirection: "column",
                                      justifyContent: "space-between",
                                    }}
                                  >
                                    <Box>
                                      {/* Top Metadata Row */}
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "space-between",
                                          gap: 1,
                                          mb: { xs: 1, md: 1.5 },
                                        }}
                                      >
                                        <Chip
                                          label={
                                            isLeadStory
                                              ? "Featured Story"
                                              : "Club News"
                                          }
                                          size="small"
                                          sx={{
                                            height: { xs: "21px", md: "24px" },
                                            fontSize: { xs: "0.62rem", md: "0.68rem" },
                                            fontWeight: 800,
                                            letterSpacing: "0.5px",
                                            textTransform: "uppercase",
                                            color: accentColor,
                                            bgcolor: isLeadStory
                                              ? "rgba(255, 87, 34, 0.1)"
                                              : "rgba(33, 150, 243, 0.1)",
                                            borderRadius: "999px",
                                          }}
                                        />

                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                          }}
                                        >
                                          <CalendarTodayOutlinedIcon
                                            sx={{
                                              fontSize: { xs: "0.78rem", md: "0.85rem" },
                                              color: "#64748b",
                                            }}
                                          />
                                          <Typography
                                            sx={{
                                              fontSize: { xs: "0.7rem", md: "0.75rem" },
                                              fontWeight: 600,
                                              color: "text.secondary",
                                            }}
                                          >
                                            {formatPublishedDate(
                                              article.published_date
                                            )}
                                          </Typography>
                                        </Box>
                                      </Box>

                                      <Typography
                                        sx={{
                                          fontSize: isLeadStory
                                            ? { xs: "1.05rem", md: "1.45rem" }
                                            : { xs: "0.96rem", md: "1.1rem" },
                                          fontWeight: 800,
                                          color: "#1a202c",
                                          lineHeight: 1.25,
                                          mb: { xs: 0.75, md: 1.25 },
                                        }}
                                      >
                                        {article.title}
                                      </Typography>

                                      <Typography
                                        sx={{
                                          fontSize: { xs: "0.8rem", md: "0.86rem" },
                                          color: "text.secondary",
                                          lineHeight: 1.55,
                                          display: "-webkit-box",
                                          WebkitLineClamp: isLeadStory ? 3 : 3,
                                          WebkitBoxOrient: "vertical",
                                          overflow: "hidden",
                                        }}
                                      >
                                        {article.content}
                                      </Typography>
                                    </Box>

                                    <Box sx={{ mt: { xs: 1.5, md: 2.25 } }}>
                                      <Divider
                                        sx={{
                                          borderColor: "#f1f5f9",
                                          mb: { xs: 1, md: 1.5 },
                                        }}
                                      />
                                      <Box
                                        sx={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: 0.5,
                                          color: "primary.main",
                                          fontWeight: 700,
                                          fontSize: { xs: "0.75rem", md: "0.8rem" },
                                        }}
                                      >
                                        <span>Read Full Story</span>
                                        <ArrowForwardIcon
                                          sx={{ fontSize: "0.9rem" }}
                                        />
                                      </Box>
                                    </Box>
                                  </CardContent>
                                </Box>
                              </Card>
                            </Grid>
                          );
                        })}
                      </Grid>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="gallery"
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    {gallery.length === 0 ? (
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
                        <PhotoLibraryOutlinedIcon
                          sx={{
                            fontSize: { xs: 34, md: 42 },
                            color: "#cbd5e1",
                            mb: 1,
                          }}
                        />
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: "#1a202c",
                            fontSize: { xs: "0.95rem", md: "1.05rem" },
                          }}
                        >
                          No gallery photos uploaded yet
                        </Typography>
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: { xs: "0.78rem", md: "0.85rem" },
                            mt: 0.5,
                          }}
                        >
                          Game-day photography and archive moments will appear
                          here soon.
                        </Typography>
                      </Box>
                    ) : (
                      <ImageList
                        variant="masonry"
                        cols={cols}
                        gap={isMobile ? 12 : 20}
                      >
                        {gallery.map((item) => (
                          <StyledImageListItem
                            key={item.id}
                            onClick={() => setSelectedPhoto(item)}
                          >
                            <img
                              src={
                                item.image_url ||
                                "https://placehold.co/600x400/E2E8F0/64748B?text=Mamba+Archive"
                              }
                              alt={item.caption || "Mamba Archive"}
                              loading="lazy"
                            />
                            <ImageOverlay className="overlay">
                              <Typography
                                sx={{
                                  fontWeight: 800,
                                  fontSize: { xs: "0.88rem", md: "1rem" },
                                  lineHeight: 1.25,
                                  mb: 0.5,
                                }}
                              >
                                {item.caption || "Mamba Archive"}
                              </Typography>
                              <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    width: 24,
                                    height: 2.5,
                                    borderRadius: 999,
                                    bgcolor: "#FF5722",
                                  }}
                                />
                                <Typography
                                  sx={{
                                    fontSize: { xs: "0.62rem", md: "0.68rem" },
                                    textTransform: "uppercase",
                                    letterSpacing: 1.3,
                                    fontWeight: 700,
                                    color: "rgba(255,255,255,0.88)",
                                  }}
                                >
                                  Mamba Archives
                                </Typography>
                              </Stack>
                            </ImageOverlay>
                          </StyledImageListItem>
                        ))}
                      </ImageList>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </Container>

          {/* --- ARTICLE READER DIALOG --- */}
          <Dialog
            open={Boolean(selectedArticle)}
            onClose={() => setSelectedArticle(null)}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: { xs: 3, md: 4 },
                overflow: "hidden",
                border: "1px solid #e2e8f0",
              },
            }}
          >
            {selectedArticle && (
              <>
                <Box sx={{ height: "4px", bgcolor: "primary.main" }} />
                <Box sx={{ position: "relative" }}>
                  {selectedArticle.image_url && (
                    <Box
                      component="img"
                      src={selectedArticle.image_url}
                      alt={selectedArticle.title}
                      sx={{
                        width: "100%",
                        maxHeight: { xs: 220, md: 360 },
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  )}
                  <IconButton
                    onClick={() => setSelectedArticle(null)}
                    aria-label="Close article"
                    sx={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      bgcolor: "rgba(15, 23, 42, 0.72)",
                      color: "white",
                      "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
                    }}
                  >
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </Box>
                <DialogContent sx={{ p: { xs: 2, md: 4 } }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 1.25,
                    }}
                  >
                    <Chip
                      label="Club News"
                      size="small"
                      sx={{
                        height: "22px",
                        fontSize: "0.65rem",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        color: "primary.main",
                        bgcolor: "rgba(255, 87, 34, 0.1)",
                      }}
                    />
                    <Typography
                      sx={{ fontSize: "0.75rem", color: "text.secondary" }}
                    >
                      {formatPublishedDate(selectedArticle.published_date)}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontSize: { xs: "1.15rem", md: "1.6rem" },
                      fontWeight: 800,
                      color: "#1a202c",
                      lineHeight: 1.25,
                      mb: 1.5,
                    }}
                  >
                    {selectedArticle.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: { xs: "0.88rem", md: "0.95rem" },
                      color: "#334155",
                      lineHeight: 1.7,
                      whiteSpace: "pre-line",
                    }}
                  >
                    {selectedArticle.content}
                  </Typography>
                </DialogContent>
              </>
            )}
          </Dialog>

          {/* --- GALLERY LIGHTBOX DIALOG --- */}
          <Dialog
            open={Boolean(selectedPhoto)}
            onClose={() => setSelectedPhoto(null)}
            maxWidth="md"
            fullWidth
            PaperProps={{
              sx: {
                borderRadius: { xs: 3, md: 4 },
                overflow: "hidden",
                bgcolor: "#0f172a",
                color: "white",
              },
            }}
          >
            {selectedPhoto && (
              <Box sx={{ position: "relative" }}>
                <IconButton
                  onClick={() => setSelectedPhoto(null)}
                  aria-label="Close photo"
                  sx={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    bgcolor: "rgba(15, 23, 42, 0.72)",
                    color: "white",
                    "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
                <Box
                  component="img"
                  src={
                    selectedPhoto.image_url ||
                    "https://placehold.co/800x600/1E293B/FFFFFF?text=Mamba+Archive"
                  }
                  alt={selectedPhoto.caption || "Mamba Archive"}
                  sx={{
                    width: "100%",
                    maxHeight: "75vh",
                    objectFit: "contain",
                    display: "block",
                    bgcolor: "#020617",
                  }}
                />
                <Box sx={{ p: { xs: 1.75, md: 2.5 } }}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: { xs: "0.9rem", md: "1rem" },
                    }}
                  >
                    {selectedPhoto.caption || "Mamba Archive"}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.68rem",
                      textTransform: "uppercase",
                      letterSpacing: 1.3,
                      color: "#FF5722",
                      fontWeight: 700,
                      mt: 0.35,
                    }}
                  >
                    Clique Mambas Archives
                  </Typography>
                </Box>
              </Box>
            )}
          </Dialog>

          <Footer />
        </Box>
      </ThemeProvider>
    </>
  );
};

export default News;