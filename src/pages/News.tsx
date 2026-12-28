import { useState, useEffect, SyntheticEvent, useMemo } from "react";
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
      letterSpacing: "0.5px",
    },
  },
});

const StyledImageListItem = styled(ImageListItem)({
  borderRadius: "16px",
  overflow: "hidden",
  cursor: "pointer",
  border: "1px solid #e2e8f0",
  backgroundColor: "white",
  boxShadow: "0 4px 16px rgba(15, 23, 42, 0.05)",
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
});

const ImageOverlay = styled(Box)({
  position: "absolute",
  inset: 0,
  background:
    "linear-gradient(to top, rgba(15, 23, 42, 0.88) 0%, rgba(15, 23, 42, 0.25) 55%, transparent 100%)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-end",
  padding: "20px",
  opacity: 0,
  transition: "opacity 0.3s ease",
  color: "white",
});

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 120, damping: 18 },
  },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.18 } },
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
      } catch (err) {
        setError("Oops! Failed to load Media Center content. Please try again later.");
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

  const handleTabChange = (_event: SyntheticEvent, newValue: number) => {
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
        path="/news" jsonLd={newsSchema} />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: "100vh",
          bgcolor: "#f4f6f8",
        }}
      >
        <ThemeProvider theme={theme}>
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

            <Container maxWidth="lg" sx={{ py: { xs: 2, md: 2.5 } }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: { xs: "column", md: "row" },
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 2,
                }}
              >
                {/* Title + Eyebrow */}
                <Box sx={{ textAlign: { xs: "center", md: "left" } }}>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.75,
                      mb: 0.25,
                    }}
                  >
                    <NewspaperOutlinedIcon
                      sx={{ fontSize: "1rem", color: "primary.main" }} />
                    <Typography
                      sx={{
                        fontSize: "0.72rem",
                        fontWeight: 700,
                        letterSpacing: "1.4px",
                        textTransform: "uppercase",
                        color: "primary.main",
                      }}
                    >
                      Press & Archives
                    </Typography>
                  </Box>
                  <Typography
                    variant="h4"
                    sx={{
                      fontSize: { xs: "1.35rem", md: "1.75rem" },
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
                    minHeight: "40px",
                    bgcolor: "#f1f5f9",
                    p: 0.5,
                    borderRadius: "999px",
                    "& .MuiTabs-indicator": { display: "none" },
                    "& .MuiTabs-flexContainer": { gap: 0.5 },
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
                        minHeight: "34px",
                        px: { xs: 1.75, sm: 2.5 },
                        borderRadius: "999px",
                        fontSize: "0.8rem",
                        color: "text.secondary",
                        transition: "all 0.2s ease",
                        "&.Mui-selected": {
                          color: "white",
                          bgcolor: "primary.main",
                          boxShadow: "0 4px 12px rgba(255, 87, 34, 0.32)",
                        },
                      }} />
                  ))}
                </Tabs>
              </Box>
            </Container>
          </Box>

          {/* --- MAIN CONTENT --- */}
          <Container maxWidth="lg" sx={{ py: { xs: 3.5, md: 5 }, flexGrow: 1 }}>
            {loading ? (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  mt: 10,
                  gap: 2,
                }}
              >
                <CircularProgress color="primary" />
                <Typography sx={{ fontSize: "0.85rem", color: "text.secondary" }}>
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
                          py: 8,
                          px: 3,
                          bgcolor: "white",
                          borderRadius: 4,
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <NewspaperOutlinedIcon
                          sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: "#1a202c",
                            fontSize: "1.05rem",
                          }}
                        >
                          No news articles published yet
                        </Typography>
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: "0.85rem",
                            mt: 0.5,
                          }}
                        >
                          Check back soon for team announcements, recaps, and club updates.
                        </Typography>
                      </Box>
                    ) : (
                      <Grid container spacing={3}>
                        {sortedNews.map((article, index) => {
                          const isLeadStory = index === 0;
                          const accentColor = isLeadStory ? "#FF5722" : "#2196F3";

                          return (
                            <Grid
                              item
                              xs={12}
                              md={isLeadStory ? 12 : 6}
                              key={article.id}
                            >
                              <Card
                                elevation={0}
                                onClick={() => setSelectedArticle(article)}
                                sx={{
                                  height: "100%",
                                  display: "flex",
                                  flexDirection: "column",
                                  borderRadius: 4,
                                  bgcolor: "white",
                                  cursor: "pointer",
                                  border: isLeadStory
                                    ? "1.5px solid rgba(255, 87, 34, 0.4)"
                                    : "1px solid #e2e8f0",
                                  boxShadow: isLeadStory
                                    ? "0 12px 28px rgba(255, 87, 34, 0.08)"
                                    : "0 4px 16px rgba(15, 23, 42, 0.04)",
                                  overflow: "hidden",
                                  transition: "transform 0.22s ease, box-shadow 0.22s ease",
                                  "&:hover": {
                                    transform: "translateY(-5px)",
                                    boxShadow: "0 14px 30px rgba(15, 23, 42, 0.09)",
                                  },
                                }}
                              >
                                {/* Top Accent Bar */}
                                <Box
                                  sx={{
                                    height: "5px",
                                    width: "100%",
                                    bgcolor: accentColor,
                                  }} />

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
                                    image={article.image_url ||
                                      "https://placehold.co/800x500/1a202c/FFFFFF?text=CLIQUE+MAMBAS+NEWS"}
                                    alt={article.title}
                                    sx={{
                                      width: {
                                        xs: "100%",
                                        md: isLeadStory ? "46%" : "100%",
                                      },
                                      height: {
                                        xs: 210,
                                        md: isLeadStory ? 310 : 220,
                                      },
                                      objectFit: "cover",
                                      bgcolor: "#f1f5f9",
                                      flexShrink: 0,
                                    }} />

                                  <CardContent
                                    sx={{
                                      flex: 1,
                                      p: { xs: 2.5, md: 3 },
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
                                          mb: 1.5,
                                        }}
                                      >
                                        <Chip
                                          label={isLeadStory
                                            ? "Featured Story"
                                            : "Club News"}
                                          size="small"
                                          sx={{
                                            height: "24px",
                                            fontSize: "0.68rem",
                                            fontWeight: 800,
                                            letterSpacing: "0.5px",
                                            textTransform: "uppercase",
                                            color: accentColor,
                                            bgcolor: isLeadStory
                                              ? "rgba(255, 87, 34, 0.1)"
                                              : "rgba(33, 150, 243, 0.1)",
                                            borderRadius: "999px",
                                          }} />

                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.6,
                                          }}
                                        >
                                          <CalendarTodayOutlinedIcon
                                            sx={{
                                              fontSize: "0.85rem",
                                              color: "#64748b",
                                            }} />
                                          <Typography
                                            sx={{
                                              fontSize: "0.75rem",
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
                                            ? { xs: "1.2rem", md: "1.45rem" }
                                            : "1.1rem",
                                          fontWeight: 800,
                                          color: "#1a202c",
                                          lineHeight: 1.25,
                                          mb: 1.25,
                                        }}
                                      >
                                        {article.title}
                                      </Typography>

                                      <Typography
                                        sx={{
                                          fontSize: "0.86rem",
                                          color: "text.secondary",
                                          lineHeight: 1.6,
                                          display: "-webkit-box",
                                          WebkitLineClamp: isLeadStory ? 4 : 3,
                                          WebkitBoxOrient: "vertical",
                                          overflow: "hidden",
                                        }}
                                      >
                                        {article.content}
                                      </Typography>
                                    </Box>

                                    <Box sx={{ mt: 2.25 }}>
                                      <Divider
                                        sx={{ borderColor: "#f1f5f9", mb: 1.5 }} />
                                      <Box
                                        sx={{
                                          display: "inline-flex",
                                          alignItems: "center",
                                          gap: 0.6,
                                          color: "primary.main",
                                          fontWeight: 700,
                                          fontSize: "0.8rem",
                                        }}
                                      >
                                        <span>Read Full Story</span>
                                        <ArrowForwardIcon
                                          sx={{ fontSize: "0.95rem" }} />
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
                          py: 8,
                          px: 3,
                          bgcolor: "white",
                          borderRadius: 4,
                          border: "1px solid #e2e8f0",
                        }}
                      >
                        <PhotoLibraryOutlinedIcon
                          sx={{ fontSize: 42, color: "#cbd5e1", mb: 1 }} />
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: "#1a202c",
                            fontSize: "1.05rem",
                          }}
                        >
                          No gallery photos uploaded yet
                        </Typography>
                        <Typography
                          sx={{
                            color: "text.secondary",
                            fontSize: "0.85rem",
                            mt: 0.5,
                          }}
                        >
                          Game-day photography and archive moments will appear here soon.
                        </Typography>
                      </Box>
                    ) : (
                      <ImageList variant="masonry" cols={cols} gap={20}>
                        {gallery.map((item) => (
                          <StyledImageListItem
                            key={item.id}
                            onClick={() => setSelectedPhoto(item)}
                          >
                            <img
                              src={item.image_url ||
                                "https://placehold.co/600x400/E2E8F0/64748B?text=Mamba+Archive"}
                              alt={item.caption || "Mamba Archive"}
                              loading="lazy" />
                            <ImageOverlay className="overlay">
                              <Typography
                                sx={{
                                  fontWeight: 800,
                                  fontSize: "1rem",
                                  lineHeight: 1.25,
                                  mb: 0.75,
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
                                    width: 28,
                                    height: 2.5,
                                    borderRadius: 999,
                                    bgcolor: "#FF5722",
                                  }} />
                                <Typography
                                  sx={{
                                    fontSize: "0.68rem",
                                    textTransform: "uppercase",
                                    letterSpacing: 1.4,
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
                borderRadius: 4,
                overflow: "hidden",
                border: "1px solid #e2e8f0",
              },
            }}
          >
            {selectedArticle && (
              <>
                <Box sx={{ height: "5px", bgcolor: "primary.main" }} />
                <Box sx={{ position: "relative" }}>
                  {selectedArticle.image_url && (
                    <Box
                      component="img"
                      src={selectedArticle.image_url}
                      alt={selectedArticle.title}
                      sx={{
                        width: "100%",
                        maxHeight: 360,
                        objectFit: "cover",
                        display: "block",
                      }} />
                  )}
                  <IconButton
                    onClick={() => setSelectedArticle(null)}
                    aria-label="Close article"
                    sx={{
                      position: "absolute",
                      top: 12,
                      right: 12,
                      bgcolor: "rgba(15, 23, 42, 0.72)",
                      color: "white",
                      "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
                    }}
                  >
                    <CloseIcon />
                  </IconButton>
                </Box>
                <DialogContent sx={{ p: { xs: 3, md: 4 } }}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 1.5,
                    }}
                  >
                    <Chip
                      label="Club News"
                      size="small"
                      sx={{
                        height: "24px",
                        fontSize: "0.68rem",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        color: "primary.main",
                        bgcolor: "rgba(255, 87, 34, 0.1)",
                      }} />
                    <Typography
                      sx={{ fontSize: "0.78rem", color: "text.secondary" }}
                    >
                      {formatPublishedDate(selectedArticle.published_date)}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      fontSize: { xs: "1.3rem", md: "1.6rem" },
                      fontWeight: 800,
                      color: "#1a202c",
                      lineHeight: 1.25,
                      mb: 2,
                    }}
                  >
                    {selectedArticle.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.95rem",
                      color: "#334155",
                      lineHeight: 1.75,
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
                borderRadius: 4,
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
                    top: 12,
                    right: 12,
                    bgcolor: "rgba(15, 23, 42, 0.72)",
                    color: "white",
                    "&:hover": { bgcolor: "rgba(15, 23, 42, 0.9)" },
                  }}
                >
                  <CloseIcon />
                </IconButton>
                <Box
                  component="img"
                  src={selectedPhoto.image_url ||
                    "https://placehold.co/800x600/1E293B/FFFFFF?text=Mamba+Archive"}
                  alt={selectedPhoto.caption || "Mamba Archive"}
                  sx={{
                    width: "100%",
                    maxHeight: "75vh",
                    objectFit: "contain",
                    display: "block",
                    bgcolor: "#020617",
                  }} />
                <Box sx={{ p: 2.5 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: "1rem" }}>
                    {selectedPhoto.caption || "Mamba Archive"}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: "0.72rem",
                      textTransform: "uppercase",
                      letterSpacing: 1.3,
                      color: "#FF5722",
                      fontWeight: 700,
                      mt: 0.4,
                    }}
                  >
                    Clique Mambas Archives
                  </Typography>
                </Box>
              </Box>
            )}
          </Dialog>
        </ThemeProvider>
        <Footer />
      </Box></>
  );
};

export default News;