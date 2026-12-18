import { site } from "@/lib/site";
import { projects } from "@/lib/projects";

/**
 * JSON-LD built strictly from facts supported by the repository.
 * No invented ratings, reviews, awards, or unverified claims.
 */
export function StructuredData() {
  const person = {
    "@type": "Person",
    "@id": `${site.url}/#person`,
    name: site.name,
    alternateName: site.brand,
    url: `${site.url}/`,
    image: `${site.url}${site.logo}`,
    email: `mailto:${site.email}`,
    telephone: `+${site.whatsapp.primaryIntl}`,
    jobTitle: "Independent developer and creative technologist",
    description:
      "Independent software developer and creative technologist in Nigeria, building websites, storefronts and web applications as AYODEX Labs.",
    address: { "@type": "PostalAddress", addressCountry: "NG" },
    sameAs: [site.github],
    knowsAbout: [
      "React",
      "Next.js",
      "TypeScript",
      "JavaScript",
      "Web design",
      "Front-end development",
      "E-commerce interfaces",
      "Web applications",
    ],
  };

  const website = {
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: `${site.url}/`,
    name: `${site.brand}.`,
    alternateName: site.brand,
    image: `${site.url}${site.logo}`,
    description:
      "AYODEX Labs: web design and full-stack product engineering by Elasoru Solomon Ayodeji.",
    inLanguage: "en",
    publisher: { "@id": `${site.url}/#person` },
    author: { "@id": `${site.url}/#person` },
  };

  const service = {
    "@type": "ProfessionalService",
    "@id": `${site.url}/#service`,
    name: site.brand,
    url: `${site.url}/`,
    logo: `${site.url}${site.logo}`,
    image: `${site.url}/og.png`,
    description:
      "Web design and full-stack product studio partnering with founders and businesses to build fast websites, storefronts, and custom web applications.",
    founder: { "@id": `${site.url}/#person` },
    email: `mailto:${site.email}`,
    telephone: `+${site.whatsapp.primaryIntl}`,
    address: { "@type": "PostalAddress", addressCountry: "NG" },
    areaServed: "Worldwide",
    sameAs: [site.github],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "AYODEX Labs Services",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Websites",
            description:
              "Business, corporate, personal and landing pages designed around your content and built to load fast on mobile.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Storefronts",
            description:
              "E-commerce experiences with clear product presentation, persistent cart and wishlist state, and WhatsApp or checkout flows.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Web applications",
            description:
              "Custom React and Next.js interfaces for data views, multi-step forms, dashboards, and API-backed tools.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "Redesigns & fixes",
            description:
              "Typography, layout, responsive mobile repair, and performance upgrades for existing websites.",
          },
        },
      ],
    },
  };

  const faq = {
    "@type": "FAQPage",
    "@id": `${site.url}/#faq`,
    mainEntity: [
      {
        "@type": "Question",
        name: "Who runs AYODEX Labs?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "AYODEX Labs is run by Elasoru Solomon Ayodeji, an independent developer and creative technologist based in Nigeria who designs, builds, and ships web products end to end.",
        },
      },
      {
        "@type": "Question",
        name: "What services does AYODEX Labs offer?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "AYODEX Labs builds business, corporate, and portfolio websites, e-commerce storefronts with cart and WhatsApp order flows, custom React and Next.js web applications, and redesigns or performance fixes for existing sites.",
        },
      },
      {
        "@type": "Question",
        name: "Does AYODEX Labs work with clients outside Nigeria?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. AYODEX Labs is based in Nigeria and works remotely with founders and businesses worldwide.",
        },
      },
      {
        "@type": "Question",
        name: "How can I start a project or contact AYODEX Labs?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `You can submit a project brief at ${site.url}/hire/, email ${site.email}, or message on WhatsApp at ${site.whatsapp.primaryUrl}.`,
        },
      },
    ],
  };

  const works = projects.map((project) => ({
    "@type": "CreativeWork",
    "@id": `${site.url}/work/${project.slug}/#work`,
    name: project.name,
    description: project.summary,
    url: `${site.url}/work/${project.slug}/`,
    genre: project.category,
    keywords: project.stack.join(", "),
    creator: { "@id": `${site.url}/#person` },
    ...(project.liveUrl ? { sameAs: project.liveUrl } : {}),
  }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [person, website, service, faq, ...works],
  };

  return (
    <script
      type="application/ld+json"
      // Content is static, typed data. No user input reaches this string.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
