import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const SITE_URL = "https://wowmate.co.in";
const DEFAULT_IMAGE = `${SITE_URL}/image.png`;

const PAGE_SEO = {
  "/": {
    title: "WowMate Matrimony | Find Your Life Partner in India",
    description:
      "Discover meaningful marriage connections on WowMate Matrimony. Explore Indian matrimony profiles, farmer matrimony, professional matrimony and trusted matchmaking services.",
    keywords:
      "WowMate, WowMate Matrimony, Indian matrimony, matrimony India, marriage profiles, find life partner",
    type: "website",
  },
  "/marriage-biodata-maker": {
    title: "Free Marriage Biodata Maker Online | Create Biodata PDF | WowMate",
    description:
      "Create a marriage biodata online with WowMate. Add personal, education, career and family details, choose from five biodata designs, preview and download a PDF.",
    keywords:
      "marriage biodata maker, free marriage biodata maker, create marriage biodata online, marriage biodata format, biodata maker online, marriage biodata PDF",
  },
  "/farmer-matrimony": {
    title: "Farmer Matrimony in India | WowMate",
    description:
      "Explore farmer matrimony profiles on WowMate. Connect with brides and grooms from farming and agricultural families across India.",
    keywords:
      "farmer matrimony, agriculture matrimony, farmer marriage, farmer bride, farmer groom, Karnataka farmer matrimony",
  },
  "/professional-matrimony": {
    title: "Professional Matrimony in India | WowMate",
    description:
      "Discover professional matrimony profiles on WowMate and connect with compatible working professionals, graduates and career-focused families.",
    keywords:
      "professional matrimony, working professionals matrimony, educated bride, educated groom, engineer matrimony, doctor matrimony",
  },
  "/broker": {
    title: "Matrimony Brokers & Marriage Bureau Services | WowMate",
    description:
      "Explore matrimony broker and marriage bureau services on WowMate to connect with matchmaking professionals and families.",
    keywords:
      "matrimony broker, marriage bureau, matchmaking services, marriage brokers India",
  },
  "/broker-matrimony": {
    title: "Matrimony Brokers & Marriage Bureau Services | WowMate",
    description:
      "Explore matrimony broker and marriage bureau services on WowMate to connect with matchmaking professionals and families.",
    canonical: "/broker",
  },
  "/broker-services": {
    title: "Matrimony Brokers & Marriage Bureau Services | WowMate",
    description:
      "Explore matrimony broker and marriage bureau services on WowMate to connect with matchmaking professionals and families.",
    canonical: "/broker",
  },
  "/about": {
    title: "About WowMate | Our Matrimony & Matchmaking Mission",
    description:
      "Learn about WowMate Matrimony, our approach to meaningful matchmaking, family involvement, privacy and helping people discover compatible life partners.",
  },
  "/contact": {
    title: "Contact WowMate Matrimony | Get in Touch",
    description:
      "Contact the WowMate Matrimony team for help, questions, feedback or support with your matrimony experience.",
  },
  "/subscription-plans": {
    title: "WowMate Matrimony Plans & Pricing",
    description:
      "Compare WowMate Matrimony membership plans and features. Choose a plan to explore matrimony profiles and connect with potential matches.",
  },
  "/blog": {
    title: "Matrimony & Marriage Advice Blog | WowMate",
    description:
      "Read practical matrimony and marriage advice from WowMate, including profile tips, relationship conversations and guidance for finding a life partner.",
    keywords:
      "matrimony blog, marriage advice, marriage tips, matrimony profile tips, relationship advice",
  },
  "/privacy-policy": {
    title: "Privacy Policy | WowMate Matrimony",
    description:
      "Read the WowMate Matrimony privacy policy to understand how information is handled when you use our website and services.",
  },
  "/terms": {
    title: "Terms & Conditions | WowMate Matrimony",
    description:
      "Review the terms and conditions that apply when using the WowMate Matrimony website and services.",
  },
};

const NO_INDEX_PATHS = [
  "/login",
  "/register",
  "/dashboard",
  "/my-profile",
  "/dashboard/my-profile",
  "/discover",
  "/discover-profiles",
  "/search",
  "/search-results",
  "/AIMatch",
];

function setMeta(attribute, key, content) {
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", url);
}

export default function SEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const page = PAGE_SEO[path] || {
      title: "WowMate Matrimony | Find Your Life Partner",
      description:
        "Discover meaningful marriage connections and explore matrimony services with WowMate.",
    };
    const noIndex =
      NO_INDEX_PATHS.includes(path) ||
      path.startsWith("/admin") ||
      path.startsWith("/profile/");

    const canonicalPath = page.canonical || path;
    const canonicalUrl = `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`;

    document.title = page.title;
    setMeta("name", "description", page.description);
    setMeta("name", "robots", noIndex ? "noindex, nofollow" : "index, follow");
    setMeta("property", "og:type", page.type || "website");
    setMeta("property", "og:title", page.title);
    setMeta("property", "og:description", page.description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:site_name", "WowMate Matrimony");
    setMeta("property", "og:image", DEFAULT_IMAGE);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", page.title);
    setMeta("name", "twitter:description", page.description);
    setMeta("name", "twitter:image", DEFAULT_IMAGE);
    if (page.keywords) setMeta("name", "keywords", page.keywords);
    else {
      const keywordMeta = document.head.querySelector('meta[name="keywords"]');
      if (keywordMeta) keywordMeta.remove();
    }
    setCanonical(canonicalUrl);

    const structuredData = {
      "@context": "https://schema.org",
      "@type": path === "/" ? "WebSite" : "WebPage",
      name: page.title,
      description: page.description,
      url: canonicalUrl,
      isPartOf: {
        "@type": "WebSite",
        name: "WowMate Matrimony",
        url: `${SITE_URL}/`,
      },
    };
    let script = document.head.querySelector("#wowmate-page-schema");
    if (!script) {
      script = document.createElement("script");
      script.id = "wowmate-page-schema";
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(structuredData);
  }, [pathname]);

  return null;
}
