import Hero from "../components/Hero/Hero";
import NavBar from "../components/Nav/NavBar";
import SEO from "../components/SEO";

export default function Home() {

  const sportsTeamSchema = {
    "@context": "https://schema.org",
    "@type": "SportsTeam",
    name: "Clique Mambas",
    sport: "Basketball",
    url: "https://cliquemambas.org",
    logo: "https://cliquemambas.org/logo.png",
    sameAs: ["https://www.instagram.com/cliquemambas/"],
    location: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Nairobi",
        addressCountry: "KE",
      },
    },
  };

  return (
    <div>
      <SEO
        title="Home"
        description="Clique Mambas is a competitive basketball club and youth mentorship organization in Nairobi, Kenya."
        path="/" jsonLd={sportsTeamSchema}
      />
      <NavBar />
      <Hero />
    </div>
  )
}
