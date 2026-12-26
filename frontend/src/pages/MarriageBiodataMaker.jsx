import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Heart,
  Image,
  Palette,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";

const designs = [
  {
    name: "Traditional Classic",
    detail: "A rich burgundy and antique-gold look inspired by traditional Indian wedding aesthetics.",
    className: "biodata-design-royal",
    mark: "✦",
  },
  {
    name: "Floral Elegance",
    detail: "A soft peach, pearl and ivory-inspired layout with graceful detailing.",
    className: "biodata-design-floral",
    mark: "❀",
  },
  {
    name: "Modern Editorial",
    detail: "A clean, contemporary layout with strong typography and structured details.",
    className: "biodata-design-modern",
    mark: "◈",
  },
  {
    name: "Indian Heritage",
    detail: "A heritage-inspired design with calm green tones and ornamental framing.",
    className: "biodata-design-heritage",
    mark: "⌂",
  },
  {
    name: "Classic Black & White",
    detail: "A simple monochrome design focused on clarity and easy reading.",
    className: "biodata-design-minimal",
    mark: "W",
  },
];

const steps = [
  {
    icon: UserRound,
    title: "Enter your details",
    description: "Add your personal, education, career and family information.",
  },
  {
    icon: Palette,
    title: "Choose a design",
    description: "Select the biodata template that suits your style.",
  },
  {
    icon: Download,
    title: "Preview and download",
    description: "Review your biodata and download a PDF to share with your family.",
  },
];

export default function MarriageBiodataMaker() {
  useEffect(() => {
    const pageUrl = "https://wowmate.co.in/marriage-biodata-maker";
    const pageTitle = "Marriage Biodata Maker Online | 5 PDF Templates - WowMate";
    const pageDescription =
      "Create an Indian marriage biodata online with WowMate. Add personal, education, career and family details, choose from 5 designs, preview your biodata and download it as a PDF.";

    document.title = pageTitle;

    const setMeta = (selector, attribute, key, content) => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', "name", "description", pageDescription);
    setMeta('meta[name="robots"]', "name", "robots", "index,follow,max-image-preview:large");
    setMeta('meta[property="og:type"]', "property", "og:type", "website");
    setMeta('meta[property="og:title"]', "property", "og:title", pageTitle);
    setMeta('meta[property="og:description"]', "property", "og:description", pageDescription);
    setMeta('meta[property="og:url"]', "property", "og:url", pageUrl);
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", pageTitle);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", pageDescription);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", pageUrl);

    const structuredData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: pageTitle,
          description: pageDescription,
          isPartOf: { "@type": "WebSite", name: "WowMate", url: "https://wowmate.co.in/" }
        },
        {
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "What is a marriage biodata?",
              acceptedAnswer: { "@type": "Answer", text: "A marriage biodata is a short personal document that introduces someone to prospective marriage partners and their families. It commonly includes personal, education, career and family information." }
            },
            {
              "@type": "Question",
              name: "Can I add my photograph to the biodata?",
              acceptedAnswer: { "@type": "Answer", text: "Yes. The biodata creator supports adding a profile photograph so it can appear in your selected design." }
            },
            {
              "@type": "Question",
              name: "Can I choose a biodata design?",
              acceptedAnswer: { "@type": "Answer", text: "Yes. WowMate provides five design options: Traditional Classic, Floral Elegance, Modern Editorial, Indian Heritage and Classic Black & White." }
            },
            {
              "@type": "Question",
              name: "Can I download my marriage biodata?",
              acceptedAnswer: { "@type": "Answer", text: "Yes. After entering your details and selecting a design, you can preview the biodata and download it as a PDF." }
            },
            {
              "@type": "Question",
              name: "What information should I include?",
              acceptedAnswer: { "@type": "Answer", text: "You can include the details you are comfortable sharing, such as your name, age, education, profession, location and family background. Review your biodata before sharing it." }
            }
          ]
        }
      ]
    };

    let schemaScript = document.getElementById("wowmate-biodata-seo-schema");
    if (!schemaScript) {
      schemaScript = document.createElement("script");
      schemaScript.id = "wowmate-biodata-seo-schema";
      schemaScript.type = "application/ld+json";
      document.head.appendChild(schemaScript);
    }
    schemaScript.textContent = JSON.stringify(structuredData);
  }, []);

  return (
    <main className="biodata-maker-page">
      <style>{`
        .biodata-maker-page{--bm-ink:#30243a;--bm-muted:#746a79;--bm-purple:#7027c8;--bm-line:#eee5f0;color:var(--bm-ink);background:#fffdfd;font-family:Inter,Arial,sans-serif}
        .biodata-maker-page *{box-sizing:border-box}
        .bm-wrap{width:min(1160px,calc(100% - 40px));margin:0 auto}
        .bm-hero{background:radial-gradient(circle at 85% 15%,#f7dce5 0,transparent 28%),linear-gradient(135deg,#fff8f3,#f7effc);padding:76px 0 68px;overflow:hidden}
        .bm-hero-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:45px;align-items:center}
        .bm-eyebrow{display:inline-flex;align-items:center;gap:8px;color:#8a4db4;background:#fff;border:1px solid #eadcf1;border-radius:30px;padding:8px 13px;font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase}
        .bm-hero h1{font-size:clamp(34px,5vw,55px);line-height:1.08;letter-spacing:-1.8px;margin:20px 0 16px;max-width:680px}
        .bm-hero h1 span{color:#8a43bd}
        .bm-hero-copy{font-size:16px;line-height:1.8;color:#6f6475;max-width:600px;margin:0}
        .bm-hero-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:26px}
        .bm-primary,.bm-secondary{display:inline-flex;align-items:center;justify-content:center;gap:9px;padding:14px 19px;border-radius:12px;text-decoration:none;font-size:13px;font-weight:800;transition:.2s}
        .bm-primary{background:#7027c8;color:white;box-shadow:0 9px 22px #7027c82a}.bm-primary:hover{transform:translateY(-2px);background:#5f1eae}
        .bm-secondary{background:#fff;color:#7027c8;border:1px solid #e8d9f1}
        .bm-trust{display:flex;gap:18px;flex-wrap:wrap;margin-top:20px;color:#766b7b;font-size:11px}.bm-trust span{display:inline-flex;align-items:center;gap:6px}
        .bm-showcase{position:relative;display:flex;justify-content:center;align-items:center;min-height:390px}
        .bm-paper{width:270px;min-height:350px;background:#fffaf6;border:1px solid #e6c9bd;box-shadow:0 22px 55px #6c4a5b20;padding:23px 20px;transform:rotate(4deg);position:relative}
        .bm-paper:before{content:"";position:absolute;inset:9px;border:1px solid #e2c6b7;pointer-events:none}
        .bm-paper-brand{text-align:center;font-size:11px;letter-spacing:3px;font-weight:900;color:#9c5867}.bm-paper-title{text-align:center;font-family:Georgia,serif;font-size:20px;margin:16px 0 14px;color:#36232b}
        .bm-paper-person{display:grid;grid-template-columns:1fr 75px;gap:12px;align-items:center;padding:12px;background:#f9e8e7;border-radius:8px}
        .bm-paper-person strong{font-family:Georgia,serif;font-size:14px}.bm-paper-person small{display:block;font-size:8px;line-height:1.7;color:#76616a;margin-top:5px}
        .bm-paper-photo{height:84px;background:linear-gradient(145deg,#e9c8c1,#f7e7df);border:3px solid white;display:grid;place-items:center;color:#9c5867}
        .bm-paper-section{margin-top:16px}.bm-paper-section b{display:block;background:linear-gradient(90deg,#f2c3a7,#fff0e6);padding:6px 8px;font-size:8px;letter-spacing:1px}.bm-paper-line{height:5px;background:#eadbd5;margin:8px 8px;width:85%}.bm-paper-line.short{width:56%}
        .bm-floating{position:absolute;right:2%;bottom:28px;background:white;border:1px solid #f0e6ed;border-radius:13px;padding:12px 15px;box-shadow:0 10px 30px #4a29451c;font-size:11px;font-weight:800;color:#70457f;display:flex;align-items:center;gap:8px}
        .bm-section{padding:70px 0}.bm-section.soft{background:#fbf8fc}.bm-section-head{text-align:center;max-width:690px;margin:0 auto 34px}.bm-section-head .bm-eyebrow{background:#fff}.bm-section-head h2{font-size:clamp(26px,3.5vw,37px);letter-spacing:-.8px;margin:14px 0 10px}.bm-section-head p{font-size:14px;line-height:1.8;color:var(--bm-muted);margin:0}
        .bm-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.bm-step{padding:25px;border:1px solid var(--bm-line);border-radius:17px;background:#fff}.bm-step-icon{width:45px;height:45px;display:grid;place-items:center;border-radius:13px;background:#f4eafa;color:#762cc1}.bm-step h3{font-size:16px;margin:17px 0 8px}.bm-step p{font-size:12px;line-height:1.7;color:var(--bm-muted);margin:0}
        .bm-designs{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}.bm-design-card{border:1px solid var(--bm-line);border-radius:14px;padding:10px;background:#fff}.bm-design-preview{height:190px;padding:14px 11px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;border-radius:8px}.bm-design-preview:after{content:"";position:absolute;inset:7px;border:1px solid currentColor;opacity:.35;pointer-events:none}.bm-design-preview .bm-design-mark{font-size:22px}.bm-design-preview strong{font-family:Georgia,serif;font-size:12px;margin:14px 0 10px;text-align:center}.bm-design-preview i{height:4px;width:78%;margin:4px;background:currentColor;opacity:.22;border-radius:4px}.bm-design-preview i.short{width:48%}.biodata-design-royal{background:#3b101d;color:#e7c77b}.biodata-design-floral{background:#fff2f0;color:#a34f68;border-radius:25px 25px 7px 7px}.biodata-design-modern{background:#27272c;color:#f3e8d1;align-items:flex-start}.biodata-design-heritage{background:#eaf1e8;color:#245b43;border-radius:60px 60px 7px 7px}.biodata-design-minimal{background:#f4f1eb;color:#31343a;align-items:flex-start}.bm-design-card h3{font-size:12px;margin:12px 2px 5px}.bm-design-card p{font-size:10px;line-height:1.55;color:var(--bm-muted);margin:0 2px 4px;min-height:48px}
        .bm-feature-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px}.bm-feature{display:flex;gap:12px;padding:18px;border:1px solid var(--bm-line);border-radius:13px;background:#fff}.bm-feature svg{flex-shrink:0;color:#7d36bd}.bm-feature strong{display:block;font-size:12px;margin-bottom:5px}.bm-feature span{font-size:11px;line-height:1.6;color:var(--bm-muted)}
        .bm-cta{padding:42px;border-radius:22px;background:linear-gradient(120deg,#5720a8,#8a4de0);color:#fff;text-align:center}.bm-cta h2{font-size:clamp(25px,3vw,34px);margin:0 0 10px}.bm-cta p{font-size:13px;color:#f0e5ff;line-height:1.7;margin:0 auto 22px;max-width:600px}.bm-cta .bm-primary{background:#fff;color:#7027c8;box-shadow:none}
        .bm-faq{max-width:820px;margin:auto}.bm-faq details{border-bottom:1px solid var(--bm-line);padding:17px 3px}.bm-faq summary{cursor:pointer;font-size:13px;font-weight:800}.bm-faq p{font-size:12px;line-height:1.8;color:var(--bm-muted);margin:10px 0 0}
        @media(max-width:850px){.bm-hero-grid{grid-template-columns:1fr}.bm-showcase{min-height:330px}.bm-designs{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:600px){.bm-wrap{width:min(100% - 28px,1160px)}.bm-hero{padding:50px 0}.bm-section{padding:50px 0}.bm-steps,.bm-feature-grid{grid-template-columns:1fr}.bm-designs{grid-template-columns:repeat(2,1fr)}.bm-design-preview{height:155px}.bm-cta{padding:30px 18px}.bm-floating{right:0;bottom:0}}
      `}</style>

      <section className="bm-hero">
        <div className="bm-wrap bm-hero-grid">
          <div>
            <span className="bm-eyebrow"><Sparkles size={14} /> WowMate Biodata Studio</span>
            <h1>Marriage Biodata Maker: Create Your <span>Indian Marriage Biodata</span> Online</h1>
            <p className="bm-hero-copy">
              Make a well-organised marriage biodata with your personal, education,
              career and family details. Choose a design, preview your information
              and download a PDF to share with prospective matches and families.
            </p>
            <div className="bm-hero-actions">
              <Link to="/my-profile" className="bm-primary">Create My Biodata <ArrowRight size={16} /></Link>
              <a href="#biodata-designs" className="bm-secondary">Explore 5 designs</a>
            </div>
            <div className="bm-trust">
              <span><CheckCircle2 size={14} /> Five template designs</span>
              <span><CheckCircle2 size={14} /> Photo support</span>
              <span><CheckCircle2 size={14} /> PDF download</span>
            </div>
          </div>
          <div className="bm-showcase" aria-label="Illustration of a marriage biodata preview">
            <div className="bm-paper">
              <div className="bm-paper-brand">WOWMATE</div>
              <div className="bm-paper-title">Marriage Biodata</div>
              <div className="bm-paper-person">
                <div><strong>Your Name</strong><small>Education · Profession<br/>City, State</small></div>
                <div className="bm-paper-photo"><UserRound size={28}/></div>
              </div>
              <div className="bm-paper-section"><b>PERSONAL DETAILS</b><i className="bm-paper-line"/><i className="bm-paper-line short"/></div>
              <div className="bm-paper-section"><b>FAMILY DETAILS</b><i className="bm-paper-line"/><i className="bm-paper-line short"/></div>
              <div className="bm-paper-section"><b>CAREER & EDUCATION</b><i className="bm-paper-line"/><i className="bm-paper-line short"/></div>
            </div>
            <div className="bm-floating"><FileText size={17}/> Printable biodata PDF</div>
          </div>
        </div>
      </section>

      <section className="bm-section">
        <div className="bm-wrap">
          <div className="bm-section-head">
            <span className="bm-eyebrow">Simple process</span>
            <h2>How to create an Indian marriage biodata online</h2>
            <p>Prepare your biodata in three straightforward steps. Add the information you want to share and choose a layout that presents it clearly.</p>
          </div>
          <div className="bm-steps">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <article className="bm-step" key={title}>
                <div className="bm-step-icon"><Icon size={21}/></div>
                <h3>{index + 1}. {title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bm-section soft" id="biodata-designs">
        <div className="bm-wrap">
          <div className="bm-section-head">
            <span className="bm-eyebrow">Choose your look</span>
            <h2>Choose from five marriage biodata templates</h2>
            <p>Choose from five different visual styles, from traditional Indian-inspired details to a clean, modern presentation.</p>
          </div>
          <div className="bm-designs">
            {designs.map((design) => (
              <article className="bm-design-card" key={design.name}>
                <div className={`bm-design-preview ${design.className}`}>
                  <span className="bm-design-mark">{design.mark}</span>
                  <strong>Marriage Biodata</strong>
                  <i/><i/><i className="short"/><i/><i className="short"/>
                </div>
                <h3>{design.name}</h3>
                <p>{design.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bm-section">
        <div className="bm-wrap">
          <div className="bm-section-head">
            <span className="bm-eyebrow">Made to share</span>
            <h2>What you can include in your biodata</h2>
            <p>Organise the details that help prospective matches and families get to know you.</p>
          </div>
          <div className="bm-feature-grid">
            <div className="bm-feature"><UserRound size={20}/><div><strong>Personal information</strong><span>Name, age, date of birth, religion, community and location.</span></div></div>
            <div className="bm-feature"><Image size={20}/><div><strong>Profile photograph</strong><span>Add a portrait to personalise your marriage biodata.</span></div></div>
            <div className="bm-feature"><FileText size={20}/><div><strong>Education and career</strong><span>Present your education, profession and income details.</span></div></div>
            <div className="bm-feature"><Heart size={20}/><div><strong>Family details</strong><span>Include family information and background details.</span></div></div>
            <div className="bm-feature"><Download size={20}/><div><strong>PDF format</strong><span>Download a document that is convenient to print or share.</span></div></div>
            <div className="bm-feature"><ShieldCheck size={20}/><div><strong>Review before sharing</strong><span>Check your details and choose what information you want to share.</span></div></div>
          </div>
        </div>
      </section>

      <section className="bm-section soft">
        <div className="bm-wrap">
          <div className="bm-cta">
            <h2>Ready to create your marriage biodata?</h2>
            <p>Start entering your details, explore the available designs and prepare a biodata you can share with your family.</p>
            <Link to="/my-profile" className="bm-primary">Create My Biodata <ArrowRight size={16}/></Link>
          </div>
        </div>
      </section>

      <section className="bm-section">
        <div className="bm-wrap">
          <div className="bm-section-head">
            <span className="bm-eyebrow">Frequently asked questions</span>
            <h2>Marriage biodata maker: frequently asked questions</h2>
          </div>
          <div className="bm-faq">
            <details><summary>What is a marriage biodata?</summary><p>A marriage biodata is a short personal document that introduces someone to prospective marriage partners and their families. It commonly includes personal, education, career and family information.</p></details>
            <details><summary>Can I add my photograph to the biodata?</summary><p>Yes. The biodata creator supports adding a profile photograph so it can appear in your selected design.</p></details>
            <details><summary>Can I choose a biodata design?</summary><p>Yes. WowMate provides five design options: Traditional Classic, Floral Elegance, Modern Editorial, Indian Heritage and Classic Black &amp; White.</p></details>
            <details><summary>Can I download my marriage biodata?</summary><p>Yes. After entering your details and selecting a design, you can preview the biodata and download it as a PDF.</p></details>
            <details><summary>What information should I include?</summary><p>You can include the details you are comfortable sharing, such as your name, age, education, profession, location and family background. Review your biodata before sharing it.</p></details>
          </div>
        </div>
      </section>
    </main>
  );
}
