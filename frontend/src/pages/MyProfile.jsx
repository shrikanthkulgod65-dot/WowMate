// Updated: profile cache is account-scoped so a newly registered user does not see
// another account's previously cached profile details. The server profile is the
// source of truth; account name is not automatically copied into a blank profile.
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound, Heart, Download, Eye, Pencil, Save, X, Camera,
  MapPin, GraduationCap, BriefcaseBusiness, Sparkles, Check,
  Users, FileText, Printer, ShieldCheck,
} from "lucide-react";

const STORAGE_KEY = "apnishaadiMyProfile";
const TOKEN_KEY = "token";

// Keep browser-cached profile data separate for each signed-in account.
// JWT user IDs are preferred; the token itself is a safe session-specific fallback.
function getProfileStorageKey() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return `${STORAGE_KEY}:guest`;

  try {
    const payloadPart = token.split(".")[1];
    if (payloadPart) {
      const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
      const payload = JSON.parse(atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=")));
      const userId = payload.id || payload._id || payload.userId || payload.sub;
      if (userId) return `${STORAGE_KEY}:${String(userId)}`;
    }
  } catch (error) {
    console.warn("Could not identify the signed-in account from the token.", error);
  }

  return `${STORAGE_KEY}:session:${token}`;
}
const emptyProfile = {
  fullName: "", age: "", gender: "", maritalStatus: "", religion: "",
  community: "", profession: "", education: "", location: "", income: "",
  about: "", partnerAge: "", partnerLocation: "", partnerEducation: "",
  partnerProfession: "", profilePhoto: "", height: "", motherTongue: "",
  fatherName: "", fatherOccupation: "", motherName: "", motherOccupation: "",
  siblings: "", familyType: "", familyLocation: "", dateOfBirth: "",
  email: "", mobile: "", country: "", state: "", city: "", interests: [],
  lifestyle: "", familyValues: "", partnerExpectations: "",
  partnerAgeMin: "", partnerAgeMax: "", annualIncome: "",
};

const templates = [
  { id: "royal", name: "Traditional Classic", note: "Indian-inspired ornamental frame with a rich burgundy and gold finish", tone: "Burgundy · antique gold", icon: "♛" },
  { id: "floral", name: "Floral Elegance", note: "Soft floral detailing, graceful portrait frame and warm ivory background", tone: "Ivory · blush · rose", icon: "❀" },
  { id: "modern", name: "Modern Editorial", note: "Bold magazine-style layout with a strong portrait and clean information blocks", tone: "Charcoal · champagne", icon: "◈" },
  { id: "heritage", name: "Indian Heritage", note: "Traditional arch-inspired frame with subtle Indian decorative accents", tone: "Sage · emerald · gold", icon: "⌂" },
  { id: "minimal", name: "Classic Black & White", note: "Simple monochrome biodata with crisp typography and easy-to-read details", tone: "Black · white · grey", icon: "▣" },
];

function readSavedProfile() {
  try {
    const saved = localStorage.getItem(getProfileStorageKey());
    return saved ? { ...emptyProfile, ...JSON.parse(saved) } : { ...emptyProfile };
  } catch {
    return { ...emptyProfile };
  }
}

function Field({ label, name, value, onChange, disabled, placeholder = "Enter details", type = "text", children }) {
  return (
    <label className="mp-field">
      <span>{label}</span>
      {children || <input name={name} type={type} value={value ?? ""} onChange={onChange} disabled={disabled} placeholder={placeholder} />}
    </label>
  );
}

function calculateAge(dateOfBirth) {
  if (!dateOfBirth) return "";
  const birth = new Date(dateOfBirth);
  if (Number.isNaN(birth.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  if (
    today.getMonth() < birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() < birth.getDate())
  ) age -= 1;
  return age >= 0 ? age : "";
}

function mapServerProfile(server = {}, user = {}, fallback = emptyProfile) {
  const source = server?.profile || server || {};
  const preferences = source.partnerPreferences || source.partnerPreference || {};
  const dateOfBirth = source.dateOfBirth || source.dob || fallback.dateOfBirth || "";
  const city = source.city || fallback.city || "";
  const state = source.state || fallback.state || "";
  const country = source.country || fallback.country || "";
  const location = source.location ||
    [city, state, country].filter(Boolean).join(", ") ||
    fallback.location || "";

  return {
    ...emptyProfile,
    ...fallback,
    fullName: source.fullName || source.name || fallback.fullName || "",
    email: user.email || source.email || fallback.email || "",
    mobile: user.mobile || user.phone || source.mobile || source.phone || fallback.mobile || "",
    dateOfBirth,
    age: source.age || calculateAge(dateOfBirth) || fallback.age || "",
    gender: source.gender || fallback.gender || "",
    maritalStatus: source.maritalStatus || fallback.maritalStatus || "",
    religion: source.religion || fallback.religion || "",
    community: source.community || fallback.community || "",
    height: source.height || fallback.height || "",
    education: source.education || fallback.education || "",
    profession: source.occupation || source.profession || fallback.profession || "",
    income: source.annualIncome || source.income || fallback.income || "",
    annualIncome: source.annualIncome || source.income || fallback.annualIncome || "",
    country, state, city, location,
    profilePhoto: source.profilePhoto || source.photo || fallback.profilePhoto || "",
    about: source.about || source.bio || fallback.about || "",
    partnerAgeMin: preferences.minAge ?? fallback.partnerAgeMin ?? "",
    partnerAgeMax: preferences.maxAge ?? fallback.partnerAgeMax ?? "",
    partnerAge: preferences.minAge && preferences.maxAge
      ? `${preferences.minAge}–${preferences.maxAge}`
      : fallback.partnerAge || "",
    partnerLocation: preferences.preferredCity || fallback.partnerLocation || "",
    partnerEducation: preferences.preferredEducation || fallback.partnerEducation || "",
    partnerProfession: preferences.preferredOccupation || fallback.partnerProfession || "",
    interests: source.interests || fallback.interests || [],
    lifestyle: source.lifestyle || fallback.lifestyle || "",
    familyValues: source.familyValues || fallback.familyValues || "",
    partnerExpectations: source.partnerExpectations || fallback.partnerExpectations || "",
    fatherName: source.fatherName || fallback.fatherName || "",
    fatherOccupation: source.fatherOccupation || fallback.fatherOccupation || "",
    motherName: source.motherName || fallback.motherName || "",
    motherOccupation: source.motherOccupation || fallback.motherOccupation || "",
    siblings: source.siblings || fallback.siblings || "",
    familyType: source.familyType || fallback.familyType || "",
    familyLocation: source.familyLocation || fallback.familyLocation || "",
  };
}

export default function MyProfile() {
  const [profile, setProfile] = useState(readSavedProfile);
  const [activeTab, setActiveTab] = useState("personal");
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedTemplate, setSelectedTemplate] = useState("royal");

  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      const localProfile = readSavedProfile();
      if (!cancelled) setProfile(localProfile);

      const token = localStorage.getItem(TOKEN_KEY);
      if (!token) return;

      try {
        const response = await fetch("/api/profile/me", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) return;

        const result = await response.json().catch(() => ({}));
        const serverProfile = result.profile || result.data?.profile || result.data || result;
        const serverUser = result.user || result.data?.user || {};
        const merged = mapServerProfile(serverProfile, serverUser, localProfile);

        if (!cancelled) {
          setProfile(merged);
          localStorage.setItem(getProfileStorageKey(), JSON.stringify(merged));
        }
      } catch (error) {
        console.error("Unable to load profile from server; using saved profile:", error);
      }
    }

    loadProfile();
    return () => { cancelled = true; };
  }, []);

  const displayName = profile.fullName.trim() || "Your Name";
  const selectedTemplateName = templates.find((item) => item.id === selectedTemplate)?.name;
  const completion = useMemo(() => {
    const keys = ["fullName", "age", "gender", "religion", "community", "education", "profession", "location", "about", "profilePhoto"];
    return Math.round((keys.filter((key) => String(profile[key] || "").trim()).length / keys.length) * 100);
  }, [profile]);

  function handleChange(event) {
    const { name, value } = event.target;
    setProfile((previous) => ({ ...previous, [name]: value }));
    setMessage("");
  }

  function handlePhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setMessage("Please choose an image file.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setMessage("Please choose an image smaller than 3 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setProfile((previous) => ({ ...previous, profilePhoto: String(reader.result || "") }));
    reader.onerror = () => setMessage("Unable to read this image. Please try another photo.");
    reader.readAsDataURL(file);
  }

  async function handleSave(event) {
    event.preventDefault();
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        const response = await fetch("/api/profile/me", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            dateOfBirth: profile.dateOfBirth || "",
            gender: profile.gender || "",
            religion: profile.religion || "",
            community: profile.community || "",
            maritalStatus: profile.maritalStatus || "",
            height: profile.height || "",
            education: profile.education || "",
            occupation: profile.profession || "",
            annualIncome: profile.income || "",
            country: profile.country || "",
            state: profile.state || "",
            city: profile.city || "",
            partnerPreferences: {
              minAge: Number(profile.partnerAgeMin || 0) || undefined,
              maxAge: Number(profile.partnerAgeMax || 0) || undefined,
              preferredCity: profile.partnerLocation || "",
              preferredEducation: profile.partnerEducation || "",
              preferredOccupation: profile.partnerProfession || "",
            },
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(result.message || "The server could not save your profile.");
        }
      }

      localStorage.setItem(getProfileStorageKey(), JSON.stringify(profile));
      setIsEditing(false);
      setMessage("Your profile has been saved successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save your profile.");
    }
  }

  function handleCancel() {
    setProfile(readSavedProfile());
    setIsEditing(false);
    setMessage("");
  }

  async function downloadBiodata() {
    if (!profile.fullName.trim()) {
      setMessage("Please add your full name before downloading your biodata.");
      setActiveTab("personal");
      setIsEditing(true);
      return;
    }

    const biodataElement = document.querySelector(".mp-preview-sheet.bio-fullpage");
    if (!biodataElement) {
      setMessage("Biodata preview is not ready. Please select a template and try again.");
      return;
    }

    try {
      setMessage("Preparing your biodata PDF...");
      const safeName = (profile.fullName || "WowMate-Biodata")
        .trim()
        .replace(/[^a-z0-9-_]+/gi, "-")
        .replace(/^-+|-+$/g, "");

      // Load html2pdf from a CDN at runtime so Vite does not need a local package import.
      // The script is cached on window after the first successful load.
      const loadHtml2Pdf = () => new Promise((resolve, reject) => {
        if (window.html2pdf) return resolve(window.html2pdf);
        const existing = document.querySelector('script[data-html2pdf="true"]');
        if (existing) {
          existing.addEventListener("load", () => resolve(window.html2pdf), { once: true });
          existing.addEventListener("error", () => reject(new Error("PDF library could not be loaded.")), { once: true });
          return;
        }
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js";
        script.async = true;
        script.dataset.html2pdf = "true";
        script.onload = () => window.html2pdf
          ? resolve(window.html2pdf)
          : reject(new Error("PDF library loaded but is unavailable."));
        script.onerror = () => reject(new Error("Could not load the PDF library. Check your internet connection."));
        document.head.appendChild(script);
      });

      // Wait for the original profile image to finish loading before capturing the page.
      const portraitImages = Array.from(biodataElement.querySelectorAll("img"));
      await Promise.all(portraitImages.map((image) => {
        if (image.complete && image.naturalWidth > 0) return Promise.resolve();
        if (typeof image.decode === "function") return image.decode().catch(() => undefined);
        return new Promise((resolve) => {
          image.onload = resolve;
          image.onerror = resolve;
        });
      }));

      const html2pdf = await loadHtml2Pdf();
      await html2pdf()
        .set({
          margin: 0,
          filename: `${safeName || "WowMate-Biodata"}.pdf`,
          // Render at higher resolution and keep the portrait lossless in the PDF.
          image: { type: "png" },
          html2canvas: {
            scale: 4,
            useCORS: true,
            allowTaint: false,
            backgroundColor: null,
            logging: false,
            scrollX: 0,
            scrollY: 0,
            imageTimeout: 15000,
            onclone: (clonedDocument) => {
              clonedDocument.querySelectorAll(".bio-portrait img").forEach((image) => {
                image.style.imageRendering = "high-quality";
                image.style.objectFit = "cover";
              });
            },
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["avoid-all", "css", "legacy"] },
        })
        .from(biodataElement)
        .save();

      setMessage("Your biodata PDF has been downloaded.");
    } catch (error) {
      console.error("Biodata PDF download failed:", error);
      setMessage("PDF download failed. Please try again.");
    }
  }

  const valueOrDash = (value) => String(value || "").trim() || "Not provided";

  return (
    <main className="mp-page">
      <style>{`
        .mp-page{--purple:#7027c8;--purple2:#8b4de0;--ink:#30243a;--muted:#817589;--line:#eee7f2;min-height:100vh;background:#faf8fc;color:var(--ink);font-family:Inter,Arial,sans-serif;padding:28px 4.5% 40px;box-sizing:border-box}
        .mp-page *{box-sizing:border-box}.mp-top{max-width:1320px;margin:0 auto 24px;display:flex;align-items:center;justify-content:space-between;gap:16px}.mp-brand{font-size:25px;font-weight:850;letter-spacing:-1.2px;color:#7624c7;text-decoration:none}.mp-brand span{color:#ed3d8b}.mp-top-link{color:#6f2bc0;text-decoration:none;font-size:13px;font-weight:700}
        .mp-hero{max-width:1320px;margin:0 auto 22px;border-radius:22px;padding:28px 32px;background:linear-gradient(115deg,#5720a8,#8a4de0 68%,#a66be9);color:white;display:flex;align-items:center;justify-content:space-between;gap:24px;box-shadow:0 14px 35px #7027c81c}.mp-hero-tag{font-size:11px;font-weight:800;letter-spacing:1.3px;text-transform:uppercase;color:#f0dcff}.mp-hero h1{font-size:clamp(25px,3vw,34px);margin:9px 0 7px;letter-spacing:-.8px}.mp-hero p{font-size:13px;line-height:1.7;margin:0;color:#f2e8ff}.mp-hero-stat{flex-shrink:0;text-align:center;border:1px solid #ffffff42;background:#ffffff16;border-radius:16px;padding:14px 22px;min-width:120px}.mp-hero-stat strong{display:block;font-size:27px}.mp-hero-stat span{font-size:11px;color:#f1e5ff}
        .mp-layout{max-width:1320px;margin:auto;display:grid;grid-template-columns:275px minmax(0,1fr);gap:22px;align-items:start}.mp-sidebar,.mp-content{background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 5px 20px #35204408}.mp-sidebar{padding:23px 18px;position:sticky;top:18px}.mp-avatar{width:94px;height:94px;margin:0 auto 12px;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:linear-gradient(135deg,#f0e3ff,#fce7f0);color:#792dc6;font-size:30px;font-weight:800;border:4px solid white;box-shadow:0 0 0 1px #eadcf5}.mp-avatar img{width:100%;height:100%;object-fit:cover}.mp-side-name{text-align:center;margin:0;font-size:17px}.mp-side-sub{text-align:center;color:var(--muted);font-size:12px;margin:6px 0 5px}.mp-side-location{text-align:center;color:#8c7d94;font-size:11px;margin:0 0 16px}.mp-progress{height:6px;background:#f0eaf4;border-radius:20px;overflow:hidden;margin:10px 0 5px}.mp-progress span{display:block;height:100%;background:linear-gradient(90deg,#7428c9,#ba78ed);border-radius:20px}.mp-progress-label{font-size:10px;color:#8b7b92;display:flex;justify-content:space-between}.mp-edit-button,.mp-nav button{width:100%;border:0;border-radius:10px;padding:11px 12px;font-size:12px;font-weight:750;cursor:pointer}.mp-edit-button{margin:17px 0 15px;background:#7428c9;color:#fff}.mp-nav{display:grid;gap:7px}.mp-nav button{text-align:left;background:transparent;color:#776b80;display:flex;align-items:center;gap:10px}.mp-nav button.active{background:#f4edfc;color:#6d25bc}.mp-nav button:hover{background:#f8f3fc}.mp-content{padding:25px;min-width:0}.mp-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:20px}.mp-eyebrow{font-size:10px;letter-spacing:1.4px;color:#8b4bd0;font-weight:850}.mp-heading h2{font-size:23px;margin:6px 0}.mp-heading p{font-size:12px;color:var(--muted);margin:0;line-height:1.6}.mp-small-edit{border:1px solid #e6d9f1;background:#fff;color:#7027c8;border-radius:9px;padding:9px 12px;font-size:12px;font-weight:750;cursor:pointer}.mp-message{padding:11px 13px;margin-bottom:17px;border-radius:10px;background:#f3fbf5;border:1px solid #d9efdf;color:#267441;font-size:12px;line-height:1.5}.mp-section-title{font-size:14px;margin:22px 0 13px;padding-bottom:10px;border-bottom:1px solid #f0eaf3}.mp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.mp-field{display:grid;gap:7px;color:#65576e;font-size:11px;font-weight:700}.mp-field input,.mp-field select,.mp-field textarea{width:100%;border:1px solid #e9e2ed;border-radius:9px;padding:11px 12px;background:#fff;color:#392d42;font:13px Arial,sans-serif;outline:none;min-width:0}.mp-field input:focus,.mp-field select:focus,.mp-field textarea:focus{border-color:#a875d7;box-shadow:0 0 0 3px #8b4de012}.mp-field input:disabled,.mp-field select:disabled,.mp-field textarea:disabled{background:#fbfafc;color:#756b7b;opacity:1}.mp-field textarea{resize:vertical;line-height:1.6}.mp-full{margin-top:14px}.mp-photo-row{display:flex;align-items:center;gap:15px;margin:12px 0 5px}.mp-photo-preview{width:76px;height:88px;border-radius:12px;background:#f4edf9;display:grid;place-items:center;overflow:hidden;color:#8b5ac0;border:1px solid #eadff1}.mp-photo-preview img{width:100%;height:100%;object-fit:cover}.mp-photo-help{font-size:11px;color:#8b7d91;line-height:1.6}.mp-photo-input{display:block;margin-top:8px;font-size:11px;max-width:100%}.mp-actions{display:flex;gap:9px;margin-top:24px;flex-wrap:wrap}.mp-save,.mp-cancel,.mp-download{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:10px;padding:12px 16px;font-size:12px;font-weight:800;cursor:pointer}.mp-save,.mp-download{background:#7027c8;color:white}.mp-cancel{background:#f5f1f7;color:#675b70}.mp-help{font-size:11px;color:#887a90;line-height:1.7;margin-top:16px}
        .mp-biodata-intro{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:5px 0 18px}.mp-biodata-intro h3{font-size:16px;margin:0 0 5px}.mp-biodata-intro p{font-size:11px;color:var(--muted);margin:0;line-height:1.6}.mp-download{white-space:nowrap}.mp-template-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}.mp-template-card{border:1px solid #eae2ef;border-radius:13px;padding:8px;background:#fff;text-align:left;cursor:pointer;min-width:0;transition:.2s}.mp-template-card:hover{transform:translateY(-3px);box-shadow:0 8px 20px #3b1b5412}.mp-template-card.selected{border:2px solid #7a31c9;padding:7px;box-shadow:0 0 0 3px #7a31c914}.mp-template-art{height:155px;border-radius:8px;padding:12px 9px;display:flex;flex-direction:column;align-items:center;overflow:hidden;position:relative}.mp-template-art:before{content:"";position:absolute;inset:6px;border:1px solid currentColor;opacity:.32;pointer-events:none}.mp-template-art .art-logo{font-size:8px;font-weight:900;letter-spacing:1px;margin-bottom:7px}.mp-template-art .art-photo{width:43px;height:47px;border:2px solid currentColor;opacity:.72;margin:3px 0 7px;border-radius:5px;background:#ffffff45}.mp-template-art .art-name{font-size:9px;font-weight:900;text-align:center;margin-bottom:8px}.mp-template-art .art-lines{width:82%;height:3px;background:currentColor;opacity:.25;margin:3px 0;border-radius:3px}.mp-template-art .art-lines.short{width:55%}.mp-template-art .art-bottom{margin-top:auto;font-size:7px;letter-spacing:1px}.art-royal{background:#fff5e9;color:#7d263d}.art-modern{background:#f4f3f0;color:#35343b}.art-floral{background:#fff0f3;color:#ad536c}.art-classic{background:#eef2f7;color:#28466b}.art-luxury{background:linear-gradient(145deg,#f2eaff,#fff7ed);color:#6425a9}.mp-template-name{display:block;font-size:11px;font-weight:800;color:#403448;margin:10px 2px 4px}.mp-template-note{display:block;font-size:9px;line-height:1.45;color:#8a7e91;margin:0 2px 6px;min-height:25px}.mp-template-tone{font-size:9px;color:#8a62ad;margin:0 2px 4px}.mp-selected-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:17px 0 12px;padding:11px 13px;border-radius:10px;background:#f8f3fc;color:#68418b;font-size:11px}.mp-selected-bar strong{color:#54218a}.mp-preview-wrap{border:1px solid #eee5f3;background:#f7f4f8;border-radius:14px;padding:16px;overflow:auto}.mp-preview-label{display:flex;align-items:center;gap:7px;color:#85758e;font-size:10px;font-weight:800;letter-spacing:.7px;text-transform:uppercase;margin:0 0 12px}.mp-preview-sheet{width:min(100%,590px);min-height:680px;margin:0 auto;background:#fff;box-shadow:0 5px 22px #29123b12;position:relative;padding:35px 39px;color:#342a3a;overflow:hidden}.mp-preview-sheet:before{content:"";position:absolute;inset:13px;border:1px solid #e6d8ed;pointer-events:none}.mp-sheet-top{text-align:center;position:relative;z-index:1}.mp-sheet-brand{font-size:12px;font-weight:900;letter-spacing:2px;color:#7a2cc6}.mp-sheet-brand span{color:#ed4c91}.mp-sheet-kicker{font-size:8px;letter-spacing:2px;color:#a08da9;margin-top:5px}.mp-sheet-title{font-family:Georgia,serif;font-size:27px;margin:13px 0 4px}.mp-sheet-subtitle{font-size:9px;color:#8c7d91;letter-spacing:1px}.mp-sheet-profile{display:grid;grid-template-columns:1fr 112px;gap:18px;align-items:center;margin:24px 0 20px;position:relative;z-index:1}.mp-sheet-profile h3{font-family:Georgia,serif;font-size:21px;margin:0 0 7px}.mp-sheet-profile p{font-size:9px;color:#796d80;line-height:1.8;margin:0}.mp-sheet-photo{width:105px;height:122px;border-radius:7px;overflow:hidden;background:#f2eaf7;display:grid;place-items:center;color:#9877ad}.mp-sheet-photo img{width:100%;height:100%;object-fit:cover}.mp-sheet-section{position:relative;z-index:1;margin:16px 0}.mp-sheet-section h4{font-size:9px;letter-spacing:1.4px;text-transform:uppercase;padding-bottom:7px;border-bottom:1px solid #e8deed;margin:0 0 8px;color:#7027c8}.mp-sheet-details{display:grid;grid-template-columns:1fr 1fr;gap:7px 18px}.mp-sheet-detail{font-size:9px;line-height:1.5;display:flex;gap:5px}.mp-sheet-detail b{color:#6e6176;min-width:85px;font-weight:700}.mp-sheet-about{font-size:9px;line-height:1.8;color:#65596d;margin:0}.mp-sheet-footer{position:relative;z-index:1;text-align:center;margin-top:22px;padding-top:10px;border-top:1px solid #eee6f1;color:#a18fa8;font-size:8px;letter-spacing:.5px}.mp-preview-sheet.template-royal{background:#fffaf2}.template-royal:before{border:2px double #b98a4c}.template-royal .mp-sheet-brand,.template-royal .mp-sheet-section h4{color:#852b45}.template-royal .mp-sheet-title{color:#7d263d}.template-modern:before{border-color:#c9c5c0}.template-modern .mp-sheet-title{font-family:Arial,sans-serif;font-weight:400;letter-spacing:2px}.template-modern .mp-sheet-brand,.template-modern .mp-sheet-section h4{color:#42414a}.template-floral:before{border:2px dotted #d78da0}.template-floral .mp-sheet-title{color:#a64f6b}.template-floral .mp-sheet-section h4,.template-floral .mp-sheet-brand{color:#b34e70}.template-classic:before{border-color:#9aaec5}.template-classic .mp-sheet-title{font-family:Arial,sans-serif;color:#28466b}.template-classic .mp-sheet-brand,.template-classic .mp-sheet-section h4{color:#28466b}.template-luxury:before{border:2px solid #b994dc}.template-luxury .mp-sheet-title{color:#6325a6}.template-luxury .mp-sheet-brand,.template-luxury .mp-sheet-section h4{color:#7027c8}

        /* Five genuinely different biodata compositions */
        .mp-template-art{height:174px;padding:10px;justify-content:flex-start}
        .mp-template-art .art-photo{width:48px;height:55px;margin:8px 0 7px}
        .mp-template-art.art-royal{background:#3b101d;color:#e7c77b;border:1px solid #b58a43}
        .mp-template-art.art-royal:before{inset:7px;border:1px solid #d6b66b}
        .mp-template-art.art-royal:after{content:"✺";position:absolute;top:15px;left:50%;transform:translateX(-50%);font-size:37px;color:#e7c77b;opacity:.8}
        .mp-template-art.art-royal .art-photo{margin-top:36px;border-color:#d6b66b}
        .mp-template-art.art-floral{background:#fff7f5;color:#a34f68;border-radius:20px 20px 5px 5px}
        .mp-template-art.art-floral:before{inset:5px;border:1px dashed #d79aab;border-radius:17px 17px 3px 3px}
        .mp-template-art.art-floral:after{content:"❀  ❀  ❀";position:absolute;top:12px;right:12px;font-size:17px;color:#c4778c}
        .mp-template-art.art-floral .art-photo{border-radius:50%;border-color:#d79aab}
        .mp-template-art.art-modern{background:#25252a;color:#f7f1e7;align-items:flex-start;padding:15px}
        .mp-template-art.art-modern:before{inset:0;border:0;border-left:5px solid #c6a66a}
        .mp-template-art.art-modern:after{content:"PROFILE / 01";position:absolute;right:10px;top:12px;font-size:7px;letter-spacing:1px;color:#c6a66a}
        .mp-template-art.art-modern .art-photo{position:absolute;right:16px;top:48px;width:57px;height:70px;border:1px solid #c6a66a}
        .mp-template-art.art-modern .art-name{text-align:left;max-width:65%;font-family:Georgia,serif;font-size:11px;margin-top:35px}
        .mp-template-art.art-modern .art-lines{margin-left:0}
        .mp-template-art.art-heritage{background:#eaf1e8;color:#245b43;border-radius:70px 70px 7px 7px;padding-top:17px}
        .mp-template-art.art-heritage:before{inset:6px;border:2px solid #b99a58;border-radius:65px 65px 3px 3px}
        .mp-template-art.art-heritage:after{content:"⌂";position:absolute;top:7px;left:50%;transform:translateX(-50%);font-size:31px;color:#b99a58}
        .mp-template-art.art-heritage .art-photo{margin-top:28px;border-radius:45% 45% 6px 6px;border-color:#b99a58}
        .mp-template-art.art-minimal{background:#f4f1eb;color:#31343a;align-items:stretch;padding:14px}
        .mp-template-art.art-minimal:before{inset:9px;border:1px solid #b8a47d}
        .mp-template-art.art-minimal:after{content:"W";position:absolute;right:20px;top:28px;font-family:Georgia,serif;font-size:62px;color:#d8cdb8;opacity:.55}
        .mp-template-art.art-minimal .art-logo{align-self:flex-start;color:#8a7043}
        .mp-template-art.art-minimal .art-photo{display:none}
        .mp-template-art.art-minimal .art-name{font-family:Georgia,serif;font-size:15px;margin-top:32px;text-align:left}
        .mp-template-art.art-minimal .art-lines{margin-left:0}
        .mp-preview-sheet{min-height:760px}
        .mp-preview-sheet .mp-sheet-profile{margin:25px 0 20px}
        .mp-sheet-meta{font-size:10px;line-height:1.8;opacity:.82}
        .mp-sheet-ornament{font-size:34px;letter-spacing:10px;text-align:center;margin:0 auto 10px;opacity:.75}
        .mp-sheet-contact{margin-top:14px;padding:10px 12px;font-size:9px;line-height:1.7}
        .mp-sheet-detail{align-items:flex-start}
        .mp-sheet-detail b{min-width:105px}
        .mp-preview-sheet.template-royal{background:#3b101d;color:#e8d29a;padding:42px 42px}
        .template-royal:before{inset:14px!important;border:1px solid #c7a45c!important}
        .template-royal .mp-sheet-brand,.template-royal .mp-sheet-title,.template-royal .mp-sheet-section h4{color:#e6c777}
        .template-royal .mp-sheet-subtitle,.template-royal .mp-sheet-profile p,.template-royal .mp-sheet-about{color:#d7bd83}
        .template-royal .mp-sheet-section h4{border-color:#8f6c3d}
        .template-royal .mp-sheet-detail b{color:#e8d29a}
        .template-royal .mp-sheet-photo{border:3px solid #c7a45c;background:#4c1b2a}
        .template-royal .mp-sheet-footer{color:#c8a96b;border-color:#8f6c3d}
        .template-floral{background:#fffaf8}
        .template-floral:before{inset:14px!important;border:2px dashed #d9a0ad!important;border-radius:24px}
        .template-floral .mp-sheet-top{padding:12px 0 18px}
        .template-floral .mp-sheet-title{font-family:Georgia,serif;font-style:italic;color:#a34f68}
        .template-floral .mp-sheet-profile{grid-template-columns:1fr 120px;background:#fff1f1;padding:17px;border-radius:18px}
        .template-floral .mp-sheet-photo{border-radius:50%;border:4px solid #f1cbd3}
        .template-floral .mp-sheet-section h4{color:#a34f68;border-color:#e9c5ce}
        .template-floral .mp-sheet-footer{color:#a34f68}
        .template-modern{background:#f5f3ed;color:#28282b;padding:35px 38px}
        .template-modern:before{inset:0!important;border:0!important;border-left:12px solid #c6a66a!important}
        .template-modern .mp-sheet-top{text-align:left;border-bottom:1px solid #c6a66a;padding:5px 0 18px}
        .template-modern .mp-sheet-brand{color:#9b7b43}
        .template-modern .mp-sheet-title{font-family:Arial,sans-serif;font-size:30px;letter-spacing:1px;text-transform:uppercase}
        .template-modern .mp-sheet-subtitle{letter-spacing:2px}
        .template-modern .mp-sheet-profile{grid-template-columns:1fr 125px;align-items:end}
        .template-modern .mp-sheet-profile h3{font-family:Arial,sans-serif;font-size:24px}
        .template-modern .mp-sheet-photo{border-radius:0;border:0;border-bottom:5px solid #c6a66a}
        .template-modern .mp-sheet-section h4{color:#9b7b43;border-color:#d9d2c4}
        .template-modern .mp-sheet-details{grid-template-columns:1fr}
        .template-modern .mp-sheet-detail{border-bottom:1px solid #e3ded4;padding:5px 0}
        .template-modern .mp-sheet-footer{border-color:#c6a66a;color:#82765e;text-align:left}
        .template-heritage{background:#f5f3e8;color:#254b3b}
        .template-heritage:before{inset:17px!important;border:3px double #ad9456!important;border-radius:150px 150px 8px 8px}
        .template-heritage .mp-sheet-top{padding-top:18px}
        .template-heritage .mp-sheet-title{color:#245b43;font-family:Georgia,serif}
        .template-heritage .mp-sheet-profile{background:#e7eee5;padding:16px;border:1px solid #b7a36d;border-radius:90px 90px 8px 8px}
        .template-heritage .mp-sheet-photo{border-radius:55px 55px 5px 5px;border:3px solid #b7a36d}
        .template-heritage .mp-sheet-section h4{color:#245b43;border-color:#b7a36d}
        .template-heritage .mp-sheet-footer{color:#6b754f;border-color:#b7a36d}
        .template-minimal{background:#fff;color:#30343a;padding:42px 45px}
        .template-minimal:before{inset:22px!important;border:1px solid #c9b98f!important}
        .template-minimal .mp-sheet-top{text-align:left}
        .template-minimal .mp-sheet-brand{font-size:10px;letter-spacing:3px;color:#9a8051}
        .template-minimal .mp-sheet-title{font-size:32px;font-weight:400;letter-spacing:-1px}
        .template-minimal .mp-sheet-profile{grid-template-columns:1fr 105px;border-top:1px solid #d9cfb7;border-bottom:1px solid #d9cfb7;padding:18px 0}
        .template-minimal .mp-sheet-photo{border-radius:3px}
        .template-minimal .mp-sheet-section h4{color:#9a8051;border-color:#ded6c5}
        .template-minimal .mp-sheet-details{grid-template-columns:1fr 1fr}
        .template-minimal .mp-sheet-footer{color:#8d805f}
        @media(max-width:760px){.mp-template-art{height:150px}.mp-preview-sheet{min-height:640px}.template-modern .mp-sheet-details,.template-minimal .mp-sheet-details{grid-template-columns:1fr}}


        /* Advanced A4 biodata layout: generous portrait, ordered details and full-page composition */
        .bio-fullpage{height:297mm;min-height:297mm;width:210mm;max-width:100%;margin:0 auto;padding:13mm 14mm 11mm;display:flex;flex-direction:column;gap:0;overflow:hidden;position:relative}
        .bio-cover{position:relative;z-index:2;text-align:center;padding:4mm 5mm 5mm;border-bottom:1px solid currentColor}
        .bio-brand{font-size:17px;font-weight:950;letter-spacing:3px}.bio-brand span{color:#e9a7bd}
        .bio-kicker{font-size:7px;letter-spacing:2.2px;margin-top:4px;opacity:.78}
        .bio-decoration{font-size:22px;letter-spacing:3px;margin:8px 0 4px;opacity:.85}
        .bio-cover h2{font-family:Georgia,serif;font-size:25px;line-height:1.15;margin:3px 0 4px}
        .bio-cover-subtitle{font-size:7px;letter-spacing:1.5px;margin:0;opacity:.75}
        .bio-identity{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1fr) 48mm;gap:8mm;align-items:center;padding:8mm 0 6mm}
        .bio-overline{font-size:7px;font-weight:900;letter-spacing:2px;opacity:.65}
        .bio-identity-copy h3{font-family:Georgia,serif;font-size:25px;line-height:1.15;margin:7px 0 5px;overflow-wrap:anywhere}
        .bio-occupation{font-size:13px;font-weight:800;margin:0 0 5px}
        .bio-location{font-size:10px;margin:0;opacity:.8}
        .bio-intro{font-size:9px;line-height:1.65;margin:10px 0 0;max-width:100%}
        .bio-portrait{width:48mm;height:59mm;justify-self:end;overflow:hidden;display:grid;place-items:center;position:relative}
        .bio-portrait img{width:100%;height:100%;object-fit:cover;object-position:center 25%;display:block;image-rendering:auto}
        .bio-photo-placeholder{width:100%;height:100%;display:flex;flex-direction:column;gap:8px;align-items:center;justify-content:center;font-size:7px;letter-spacing:1px}
        .bio-panel{position:relative;z-index:2;margin:0 0 5mm;padding:4mm 5mm 4.5mm;break-inside:avoid}
        .bio-panel h3,.bio-contact h3{font-size:9px;letter-spacing:1.5px;font-weight:900;margin:0 0 3mm;padding-bottom:2mm;border-bottom:1px solid currentColor}
        .bio-data-grid{display:grid;grid-template-columns:1fr 1fr;column-gap:7mm;row-gap:2.5mm}
        .bio-data-row{display:grid;grid-template-columns:35% 65%;gap:2mm;align-items:start;font-size:8.5px;line-height:1.45;min-width:0}
        .bio-data-row span{opacity:.72}.bio-data-row b{font-weight:700;overflow-wrap:anywhere}
        .bio-career .bio-data-row{font-size:9px}
        .bio-contact{position:relative;z-index:2;padding:3mm 5mm;margin-top:auto}
        .bio-contact p{font-size:8.5px;margin:0;overflow-wrap:anywhere}
        .bio-footer{position:relative;z-index:2;display:flex;justify-content:space-between;gap:10px;border-top:1px solid currentColor;padding-top:3mm;margin-top:4mm;font-size:7px;letter-spacing:1px;opacity:.8}
        .bio-watermark{position:absolute;right:17mm;bottom:23mm;font-size:40px;font-weight:950;letter-spacing:4px;opacity:.045;transform:rotate(-18deg);pointer-events:none}
        .template-royal.bio-fullpage{background:radial-gradient(ellipse at 50% 0%,#6b2439 0%,#3b101d 58%,#260a14 100%);color:#f0d99d}
        .template-royal .bio-cover{border-color:#b58a43}.template-royal .bio-brand span{color:#f0c96c}
        .template-royal .bio-decoration{font-size:27px;color:#e5c16e}
        .template-royal .bio-portrait{border:3px solid #d5b56b;padding:2mm;background:#6b2439;box-shadow:0 5px 18px #15050c88}
        .template-royal .bio-panel{background:linear-gradient(110deg,#542033aa,#6c294055);border:1px solid #8e633c;border-left:4px solid #d4ae5e}
        .template-royal .bio-panel h3,.template-royal .bio-contact h3{color:#f2d17e}
        .template-royal .bio-contact{background:#6b243955;border:1px solid #9c7544}
        .template-floral.bio-fullpage{background:radial-gradient(circle at 0 0,#ffe0e8 0%,transparent 35%),linear-gradient(145deg,#fffaf7,#fff0f3 55%,#f4e9e6);color:#71384d}
        .template-floral .bio-cover{border:0;background:linear-gradient(90deg,#f3d5dc,#fff8f5,#f3d5dc);padding:5mm;border-radius:18px 18px 4px 4px}
        .template-floral .bio-brand span{color:#c36d88}.template-floral .bio-decoration{color:#c36d88;font-size:25px}
        .template-floral .bio-portrait{border-radius:48% 48% 12px 12px;border:4px solid #fff;outline:1px solid #d89aac;box-shadow:0 8px 20px #9d536522}
        .template-floral .bio-panel{background:#fffdfb;border:1px solid #edcbd4;border-radius:14px;box-shadow:0 4px 12px #9d53620b}
        .template-floral .bio-panel h3,.template-floral .bio-contact h3{color:#a34f68;border-color:#e7b9c7}
        .template-floral .bio-contact{background:#f8e1e7;border-radius:12px}
        .template-modern.bio-fullpage{background:linear-gradient(145deg,#24242b,#35333a 65%,#19191e);color:#f8f3e9;padding-left:16mm}
        .template-modern:before{inset:0!important;border:0!important;border-left:5mm solid #c6a66a!important}
        .template-modern .bio-cover{text-align:left;border-color:#9f895d}
        .template-modern .bio-brand{color:#d8bd83}.template-modern .bio-decoration{font-size:8px;text-align:right;color:#d8bd83}
        .template-modern .bio-identity{grid-template-columns:minmax(0,1fr) 48mm}
        .template-modern .bio-portrait{border:1px solid #c6a66a;box-shadow:10px 10px 0 #c6a66a33}
        .template-modern .bio-panel{background:#ffffff0c;border:0;border-top:1px solid #8e7b58;padding-left:0;padding-right:0}
        .template-modern .bio-panel h3,.template-modern .bio-contact h3{color:#d9bd7f}
        .template-modern .bio-data-grid{grid-template-columns:1fr 1fr}
        .template-modern .bio-contact{background:#c6a66a;color:#27252a;padding:4mm 5mm}
        .template-heritage.bio-fullpage{background:linear-gradient(160deg,#e7f0e6,#f8f3df 45%,#e0eadf);color:#204b3b}
        .template-heritage .bio-cover{border:3px double #a88a4d;border-bottom-width:1px;border-radius:100px 100px 0 0;padding-top:8mm}
        .template-heritage .bio-decoration{color:#a88a4d;font-size:24px}
        .template-heritage .bio-portrait{border:4px solid #f5f0df;outline:2px solid #a88a4d;border-radius:48% 48% 5px 5px}
        .template-heritage .bio-panel{background:#f9fbf4cc;border:1px solid #b8c8a9;border-radius:4px 18px 4px 18px}
        .template-heritage .bio-panel h3,.template-heritage .bio-contact h3{color:#2f6a4d;border-color:#b39a5c}
        .template-heritage .bio-contact{background:#dce9d9;border:1px solid #a8bd9f}
        .template-minimal.bio-fullpage{background:#fff;color:#171717;padding:13mm 14mm 11mm}
        .template-minimal:before{inset:12mm!important;border:1.2px solid #222!important}
        .template-minimal .bio-cover{text-align:center;border-bottom:2px solid #222;padding-bottom:5mm}
        .template-minimal .bio-brand{color:#111}.template-minimal .bio-brand span{color:#555}
        .template-minimal .bio-decoration{text-align:center;font-size:8px;color:#555;letter-spacing:2px}
        .template-minimal .bio-cover h2{font-family:Georgia,"Times New Roman",serif;color:#111;font-size:28px;letter-spacing:3px}
        .template-minimal .bio-cover-subtitle{color:#555}
        .template-minimal .bio-portrait{border:2px solid #222;border-radius:0;box-shadow:none;filter:grayscale(100%)}
        .template-minimal .bio-panel{background:#fff;border:1px solid #bdbdbd;border-radius:0;box-shadow:none}
        .template-minimal .bio-panel h3,.template-minimal .bio-contact h3{color:#111;border-color:#777}
        .template-minimal .bio-data-row span{color:#555}
        .template-minimal .bio-contact{background:#f4f4f4;border:1px solid #777;border-left:4px solid #111}
        .template-minimal .bio-footer{color:#333;border-color:#777}
        .template-minimal .bio-watermark{color:#111;opacity:.025}
        @media(max-width:760px){.bio-fullpage{width:100%;height:auto;min-height:640px;padding:22px 18px}.bio-identity{grid-template-columns:minmax(0,1fr) 125px;gap:14px}.bio-portrait{width:125px;height:155px}.bio-data-grid{grid-template-columns:1fr}.bio-contact{margin-top:12px}}



        /* Pearl & Peach reference-inspired biodata layout */
        .template-floral.bio-fullpage{
          background:
            radial-gradient(circle at 7% 8%,#fff 0 2mm,transparent 2.5mm),
            radial-gradient(circle at 94% 12%,#fff 0 2mm,transparent 2.5mm),
            linear-gradient(135deg,#f8e9df 0%,#fff8f2 48%,#f4e2d7 100%);
          color:#171313;padding:12mm 12mm 10mm;
        }
        .template-floral.bio-fullpage:after{
          content:"";position:absolute;inset:7mm;pointer-events:none;z-index:0;
          border:1px solid #d8b7a6;box-shadow:inset 0 0 0 2px #fff8f1,inset 0 0 0 3px #d9b9a7;
          background:
            radial-gradient(circle at 0 0,#fff 0 2mm,transparent 2.8mm),
            radial-gradient(circle at 100% 0,#fff 0 2mm,transparent 2.8mm),
            radial-gradient(circle at 0 100%,#fff 0 2mm,transparent 2.8mm),
            radial-gradient(circle at 100% 100%,#fff 0 2mm,transparent 2.8mm);
        }
        .template-floral .bio-cover{
          margin:0 5mm 5mm;background:rgba(255,249,245,.82);border:0;border-radius:3mm;
          padding:5mm 4mm 4mm;box-shadow:0 2mm 6mm #a67b6818;
        }
        .template-floral .bio-brand{color:#9c5867;font-size:14px;letter-spacing:3px}
        .template-floral .bio-kicker{color:#987b76}
        .template-floral .bio-decoration{color:#c27e86;font-size:18px;margin:4px 0}
        .template-floral .bio-cover h2{
          color:#171313;font-family:Arial,sans-serif;font-size:23px;font-weight:850;
          letter-spacing:.5px;text-decoration:underline;text-underline-offset:2mm;
        }
        .template-floral .bio-cover-subtitle{color:#927c75;font-size:6.5px}
        .template-floral .bio-identity{
          grid-template-columns:minmax(0,1fr) 55mm;gap:7mm;
          align-items:center;margin:0 5mm 4mm;padding:2mm 0 4mm;
        }
        .template-floral .bio-identity-copy h3{font-family:Arial,sans-serif;font-size:18px;color:#34202a}
        .template-floral .bio-overline{color:#9d6a6b}
        .template-floral .bio-portrait{
          width:55mm;height:61mm;border:2px solid #fff;border-radius:0;outline:1px solid #d8b6a3;
          box-shadow:0 2mm 5mm #7d574022;filter:none;background:#fff;
        }
        .template-floral .bio-portrait img{object-fit:cover;object-position:center 20%;filter:none}
        .template-floral .pearl-columns{
          display:grid;grid-template-columns:1fr 1fr;gap:7mm;position:relative;z-index:2;
          min-height:0;align-items:start;
        }
        .template-floral .pearl-column{min-width:0;display:flex;flex-direction:column;gap:4mm}
        .template-floral .bio-panel{
          margin:0;padding:0;background:transparent;border:0;border-radius:0;box-shadow:none;
          break-inside:avoid;page-break-inside:avoid;
        }
        .template-floral .bio-panel h3,.template-floral .bio-contact h3{
          margin:0 0 3mm;padding:2.2mm 3mm;font-family:Arial,sans-serif;font-size:9.5px;
          line-height:1.25;letter-spacing:.15px;text-transform:uppercase;color:#171313;
          background:linear-gradient(180deg,#f6c9ad,#fff0e5 52%,#eeb995);
          border:1px solid #d9a27f;box-shadow:0 1px 1px #9a654522;
        }
        .template-floral .bio-data-grid{grid-template-columns:1fr;gap:1.25mm;padding:0 3mm}
        .template-floral .bio-data-row{
          display:grid;grid-template-columns:minmax(0,42%) minmax(0,58%);gap:1mm;
          font-size:8.4px;line-height:1.38;color:#211a18;
        }
        .template-floral .bio-data-row span{opacity:1;font-weight:650;color:#211a18}
        .template-floral .bio-data-row b{font-weight:600;color:#211a18}
        .template-floral .bio-address p,.template-floral .bio-contact p{
          padding:0 3mm;font-size:8.4px;line-height:1.55;color:#211a18;overflow-wrap:anywhere;
        }
        .template-floral .bio-contact{margin:0;padding:0;background:transparent;border:0;border-radius:0}
        .template-floral .bio-contact p+p{margin-top:3mm}
        .template-floral .bio-footer{margin-top:auto;color:#987d73;border-color:#d8b7a6}
        .template-floral .bio-watermark{display:none}
        @media(max-width:760px){
          .template-floral .pearl-columns{grid-template-columns:1fr}
          .template-floral .bio-identity{grid-template-columns:minmax(0,1fr) 125px}
          .template-floral .bio-portrait{width:125px;height:145px}
        }

        /* Typography refinement */
        .bio-fullpage{font-family:Inter,"Segoe UI",Arial,sans-serif;letter-spacing:.05px}
        .bio-cover h2{font-size:24px;font-weight:700;letter-spacing:1.8px;text-transform:uppercase}
        .bio-brand{font-size:15px;letter-spacing:3.2px}
        .bio-kicker{font-size:7.5px;letter-spacing:1.8px}
        .bio-identity-copy h3{font-size:24px;font-weight:750;line-height:1.2;letter-spacing:.1px}
        .bio-occupation{font-size:12px;font-weight:650;letter-spacing:.15px}
        .bio-location{font-size:9.5px;letter-spacing:.1px}
        .bio-intro{font-size:9.2px;line-height:1.7;letter-spacing:.08px}
        .bio-panel h3,.bio-contact h3{font-size:9px;letter-spacing:1.25px;line-height:1.4}
        .bio-data-row{font-size:9px;line-height:1.55;letter-spacing:.05px;column-gap:3mm}
        .bio-data-row span{font-weight:500}
        .bio-data-row b{font-weight:650}
        .bio-footer{font-size:7.5px;letter-spacing:.8px}
        .template-minimal .bio-cover h2{font-family:Georgia,"Times New Roman",serif;font-size:29px;font-weight:600;letter-spacing:2.4px;color:#343940}
        .template-minimal .bio-cover-subtitle{display:none}
        .template-minimal .bio-kicker{display:none}
        .template-minimal .bio-decoration{margin:7px 0 2px}
        .template-minimal .bio-identity-copy h3{font-family:Georgia,"Times New Roman",serif;font-size:25px;font-weight:600}
        .template-minimal .bio-panel h3{font-size:9.5px;letter-spacing:1.5px}
        .template-minimal .bio-data-row{font-size:9.2px;line-height:1.6}
        @media print{
          .bio-fullpage{font-family:Inter,"Segoe UI",Arial,sans-serif!important}
          .bio-data-row{font-size:9pt!important}
          .bio-identity-copy h3{font-size:24pt!important}
        }

        .mp-footer{max-width:1320px;margin:22px auto 0;display:flex;justify-content:space-between;gap:12px;color:#9a8da0;font-size:10px}.mp-footer a{color:#7027c8;text-decoration:none;font-weight:700}
        @media(max-width:1050px){.mp-template-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.mp-layout{grid-template-columns:230px minmax(0,1fr)}}
        @media(max-width:760px){.mp-page{padding:17px 13px 28px}.mp-hero{padding:22px;align-items:flex-start;flex-direction:column}.mp-layout{grid-template-columns:1fr}.mp-sidebar{position:static}.mp-nav{grid-template-columns:repeat(3,minmax(0,1fr))}.mp-nav button{justify-content:center;text-align:center;font-size:10px;padding:10px 5px;flex-direction:column;gap:5px}.mp-content{padding:18px}.mp-template-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mp-biodata-intro{align-items:flex-start;flex-direction:column}.mp-preview-sheet{padding:28px 25px;min-height:640px}.mp-sheet-details{grid-template-columns:1fr}.mp-footer{flex-direction:column;text-align:center}}
        @media(max-width:420px){.mp-grid{grid-template-columns:1fr}.mp-template-art{height:135px}.mp-sheet-profile{grid-template-columns:1fr 85px}.mp-sheet-photo{width:82px;height:100px}.mp-sheet-profile h3{font-size:17px}}
        @media print{ @page{size:A4;margin:0}html,body{background:#fff!important;margin:0!important;padding:0!important}.mp-page{padding:0!important;background:#fff!important}.mp-top,.mp-hero,.mp-sidebar,.mp-heading,.mp-biodata-intro,.mp-template-grid,.mp-selected-bar,.mp-actions,.mp-help,.mp-footer{display:none!important}.mp-layout{display:block!important;margin:0!important;max-width:none!important}.mp-content{display:block!important;border:0!important;box-shadow:none!important;padding:0!important}.mp-preview-wrap{display:block!important;padding:0!important;border:0!important;background:#fff!important;overflow:visible!important}.mp-preview-label{display:none!important}.mp-preview-sheet.bio-fullpage{width:210mm!important;max-width:none!important;height:297mm!important;min-height:297mm!important;margin:0!important;box-shadow:none!important;break-after:avoid;page-break-after:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}.mp-preview-sheet.bio-fullpage:before{pointer-events:none}.bio-panel,.bio-identity,.bio-contact{break-inside:avoid;page-break-inside:avoid}}
        .mp-print-only{display:none}
      `}</style>

      <div className="mp-top">
        <Link to="/" className="mp-brand">Wow<span>Mate</span></Link>
        <Link to="/dashboard" className="mp-top-link">← Back to Dashboard</Link>
      </div>

      <section className="mp-hero">
        <div><div className="mp-hero-tag"><Sparkles size={13} style={{ verticalAlign: "middle" }} /> &nbsp;Your matrimony profile</div><h1>Make your story shine, {displayName}.</h1><p>Keep your details updated and create a beautiful biodata to share with prospective matches and families.</p></div>
        <div className="mp-hero-stat"><strong>{completion}%</strong><span>Profile completed</span></div>
      </section>

      <div className="mp-layout">
        <aside className="mp-sidebar">
          <div className="mp-avatar">{profile.profilePhoto ? <img src={profile.profilePhoto} alt="Profile" /> : (profile.fullName.trim().charAt(0).toUpperCase() || "♡")}</div>
          <h2 className="mp-side-name">{displayName}</h2>
          <p className="mp-side-sub">{profile.profession || "Add your profession"}</p>
          <p className="mp-side-location"><MapPin size={12} style={{ verticalAlign: "middle" }} /> {profile.location || "Add your location"}</p>
          <div className="mp-progress"><span style={{ width: `${completion}%` }} /></div><div className="mp-progress-label"><span>Profile strength</span><b>{completion}%</b></div>
          <button type="button" className="mp-edit-button" onClick={() => { setActiveTab("personal"); setIsEditing((v) => !v); setMessage(""); }}><Pencil size={14} style={{ verticalAlign: "middle" }} /> &nbsp;{isEditing ? "Stop Editing" : "Edit Profile"}</button>
          <nav className="mp-nav">
            <button type="button" className={activeTab === "personal" ? "active" : ""} onClick={() => setActiveTab("personal")}><UserRound size={16} /> Personal details</button>
            <button type="button" className={activeTab === "family" ? "active" : ""} onClick={() => setActiveTab("family")}><Users size={16} /> Family details</button>
            <button type="button" className={activeTab === "partner" ? "active" : ""} onClick={() => setActiveTab("partner")}><Heart size={16} /> Partner preferences</button>
            <button type="button" className={activeTab === "biodata" ? "active" : ""} onClick={() => { setActiveTab("biodata"); setIsEditing(false); }}><FileText size={16} /> Biodata designs</button>
          </nav>
        </aside>

        <section className="mp-content">
          <div className="mp-heading"><div><span className="mp-eyebrow">WOWMATE MEMBER SPACE</span><h2>{activeTab === "personal" ? "Personal Information" : activeTab === "family" ? "Family Information" : activeTab === "partner" ? "Partner Preferences" : "Create Your Biodata"}</h2><p>{activeTab === "biodata" ? "Choose from five completely different layouts, preview your details and save your biodata as a PDF." : "Your information helps other members and families get to know you."}</p></div>{activeTab !== "biodata" && !isEditing && <button className="mp-small-edit" type="button" onClick={() => setIsEditing(true)}><Pencil size={13} /> Edit</button>}</div>
          {message && <div className="mp-message" role="status">{message}</div>}

          {activeTab === "biodata" ? (
            <>
              <div className="mp-biodata-intro"><div><h3>Choose your biodata template</h3><p>Each design has its own layout, decorative style and colour story. Select one to preview.</p></div><button className="mp-download" type="button" onClick={downloadBiodata}><Download size={15} /> Download PDF</button></div>
              <div className="mp-template-grid">
                {templates.map((template) => <button key={template.id} type="button" className={`mp-template-card ${selectedTemplate === template.id ? "selected" : ""}`} onClick={() => setSelectedTemplate(template.id)} aria-pressed={selectedTemplate === template.id}>
                  <div className={`mp-template-art art-${template.id}`}><div className="art-logo">WOWMATE</div><div className="art-photo" /><div className="art-name">{profile.fullName || "YOUR NAME"}</div><div className="art-lines" /><div className="art-lines short" /><div className="art-lines" /><div className="art-lines short" /><div className="art-bottom">BIODATA</div></div>
                  <span className="mp-template-name">{template.icon} &nbsp;{template.name} {selectedTemplate === template.id && <Check size={12} style={{ color: "#7027c8", verticalAlign: "middle" }} />}</span><span className="mp-template-note">{template.note}</span><span className="mp-template-tone">{template.tone}</span>
                </button>)}
              </div>
              <div className="mp-selected-bar"><span>Selected design: <strong>{selectedTemplateName}</strong></span><span><ShieldCheck size={13} style={{ verticalAlign: "middle" }} /> &nbsp;WowMate branded</span></div>
              <div className="mp-preview-wrap">
                <div className="mp-preview-label"><Eye size={13} /> Live biodata preview</div>
                <BiodataSheet profile={profile} template={selectedTemplate} valueOrDash={valueOrDash} />
              </div>
              <div className="mp-actions"><button className="mp-download" type="button" onClick={downloadBiodata}><Printer size={15} /> Download selected template as PDF</button><button className="mp-cancel" type="button" onClick={() => setActiveTab("personal")}>Edit profile details</button></div>
              <p className="mp-help">Your selected biodata design downloads directly as an A4 PDF. Only the selected template is included in the file.</p>
            </>
          ) : (
            <form onSubmit={handleSave}>
              {activeTab === "personal" && <>
                <h3 className="mp-section-title">Basic Details</h3>
                <div className="mp-photo-row"><div className="mp-photo-preview">{profile.profilePhoto ? <img src={profile.profilePhoto} alt="Profile preview" /> : <Camera size={24} />}</div><div className="mp-photo-help">Add a clear, recent profile photograph. JPG, PNG or WebP; maximum 3 MB.{isEditing && <input className="mp-photo-input" type="file" accept="image/*" onChange={handlePhoto} />}</div></div>
                <div className="mp-grid">
                  <Field label="Full Name *" name="fullName" value={profile.fullName} onChange={handleChange} disabled={!isEditing} placeholder="Enter your full name" />
                  <Field label="Email Address" name="email" type="email" value={profile.email} onChange={handleChange} disabled={!isEditing} placeholder="Registered email address" />
                  <Field label="Mobile Number" name="mobile" value={profile.mobile} onChange={handleChange} disabled={!isEditing} placeholder="Registered mobile number" />
                  <Field label="Age *" name="age" type="number" value={profile.age} onChange={handleChange} disabled={!isEditing} placeholder="Your age" />
                  <Field label="Gender" name="gender" value={profile.gender} onChange={handleChange} disabled={!isEditing}><select name="gender" value={profile.gender} onChange={handleChange} disabled={!isEditing}><option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option></select></Field>
                  <Field label="Date of Birth" name="dateOfBirth" value={profile.dateOfBirth} onChange={handleChange} disabled={!isEditing}><input type="date" name="dateOfBirth" value={profile.dateOfBirth} onChange={handleChange} disabled={!isEditing} /></Field>
                  <Field label="Marital Status" name="maritalStatus" value={profile.maritalStatus} onChange={handleChange} disabled={!isEditing}><select name="maritalStatus" value={profile.maritalStatus} onChange={handleChange} disabled={!isEditing}><option value="">Select status</option><option>Never Married</option><option>Divorced</option><option>Widowed</option><option>Awaiting Divorce</option></select></Field>
                  <Field label="Religion" name="religion" value={profile.religion} onChange={handleChange} disabled={!isEditing} />
                  <Field label="Community" name="community" value={profile.community} onChange={handleChange} disabled={!isEditing} />
                  <Field label="Height" name="height" value={profile.height} onChange={handleChange} disabled={!isEditing} placeholder="e.g. 5 ft 6 in" />
                  <Field label="Mother Tongue" name="motherTongue" value={profile.motherTongue} onChange={handleChange} disabled={!isEditing} />
                </div>
                <h3 className="mp-section-title">Education & Career</h3><div className="mp-grid">
                  <Field label="Education" name="education" value={profile.education} onChange={handleChange} disabled={!isEditing} placeholder="Your qualification" />
                  <Field label="Profession" name="profession" value={profile.profession} onChange={handleChange} disabled={!isEditing} placeholder="Your occupation" />
                  <Field label="Annual Income" name="income" value={profile.income} onChange={handleChange} disabled={!isEditing} placeholder="e.g. ₹5–8 lakh" />
                  <Field label="City / Village" name="location" value={profile.location} onChange={handleChange} disabled={!isEditing} placeholder="Enter your location" />
                </div>
                <h3 className="mp-section-title">About Me</h3><Field label="Tell us about yourself" name="about" value={profile.about} onChange={handleChange} disabled={!isEditing}><textarea name="about" rows="4" value={profile.about} onChange={handleChange} disabled={!isEditing} placeholder="Write about your personality, interests and lifestyle..." /></Field>
              </>}

              {activeTab === "family" && <>
                <h3 className="mp-section-title">Family Background</h3><div className="mp-grid">
                  <Field label="Father's Name" name="fatherName" value={profile.fatherName} onChange={handleChange} disabled={!isEditing} />
                  <Field label="Father's Occupation" name="fatherOccupation" value={profile.fatherOccupation} onChange={handleChange} disabled={!isEditing} />
                  <Field label="Mother's Name" name="motherName" value={profile.motherName} onChange={handleChange} disabled={!isEditing} />
                  <Field label="Mother's Occupation" name="motherOccupation" value={profile.motherOccupation} onChange={handleChange} disabled={!isEditing} />
                  <Field label="Siblings" name="siblings" value={profile.siblings} onChange={handleChange} disabled={!isEditing} placeholder="e.g. One elder brother, one younger sister" />
                  <Field label="Family Type" name="familyType" value={profile.familyType} onChange={handleChange} disabled={!isEditing}><select name="familyType" value={profile.familyType} onChange={handleChange} disabled={!isEditing}><option value="">Select family type</option><option>Joint Family</option><option>Nuclear Family</option></select></Field>
                  <Field label="Family Location" name="familyLocation" value={profile.familyLocation} onChange={handleChange} disabled={!isEditing} placeholder="City / village" />
                </div><p className="mp-help">Family fields are optional. Add only the information you want to share in your biodata.</p>
              </>}

              {activeTab === "partner" && <><h3 className="mp-section-title">Your Ideal Life Partner</h3><div className="mp-grid">
                <Field label="Preferred Age Range" name="partnerAge" value={profile.partnerAge} onChange={handleChange} disabled={!isEditing} placeholder="e.g. 25–30" />
                <Field label="Preferred Location" name="partnerLocation" value={profile.partnerLocation} onChange={handleChange} disabled={!isEditing} placeholder="City, state or anywhere" />
                <Field label="Preferred Education" name="partnerEducation" value={profile.partnerEducation} onChange={handleChange} disabled={!isEditing} placeholder="Preferred qualification" />
                <Field label="Preferred Profession" name="partnerProfession" value={profile.partnerProfession} onChange={handleChange} disabled={!isEditing} placeholder="Preferred occupation" />
              </div><p className="mp-help">These preferences are saved with your profile. They are not included in the shareable biodata.</p></>}

              {isEditing && <div className="mp-actions"><button type="submit" className="mp-save"><Save size={15} /> Save Profile</button><button type="button" className="mp-cancel" onClick={handleCancel}><X size={15} /> Cancel</button></div>}
              {!isEditing && <div className="mp-actions"><button type="button" className="mp-download" onClick={() => setActiveTab("biodata")}><FileText size={15} /> Create Biodata</button></div>}
            </form>
          )}
        </section>
      </div>
      <footer className="mp-footer"><Link to="/">← Back to Home</Link><span>© {new Date().getFullYear()} WowMate. Rishton Ki Nayi Shuruaat.</span></footer>
    </main>
  );
}

function BiodataSheet({ profile, template, valueOrDash }) {
  const personal = [
    ["Date of Birth", profile.dateOfBirth],
    ["Age", profile.age ? `${profile.age} years` : ""],
    ["Gender", profile.gender],
    ["Marital Status", profile.maritalStatus],
    ["Religion", profile.religion],
    ["Community", profile.community],
    ["Height", profile.height],
    ["Mother Tongue", profile.motherTongue],
    ["Weight", profile.weight],
    ["Blood Group", profile.bloodGroup],
    ["Complexion", profile.complexion],
    ["Physical Status", profile.physicalStatus],
  ].filter(([, value]) => String(value || "").trim());

  const career = [
    ["Education", profile.education],
    ["Occupation", profile.profession],
    ["Annual Income", profile.income],
    ["Location", profile.location],
    ["Education Level", profile.educationLevel],
    ["Education Details", profile.educationDetails],
    ["Job / Occupation Details", profile.occupationDetails],
    ["Salary / Income", profile.salary],
  ].filter(([, value]) => String(value || "").trim());

  const family = [
    ["Father's Name", profile.fatherName],
    ["Father's Occupation", profile.fatherOccupation],
    ["Mother's Name", profile.motherName],
    ["Mother's Occupation", profile.motherOccupation],
    ["Siblings", profile.siblings],
    ["Family Type", profile.familyType],
    ["Family Location", profile.familyLocation],
    ["Brothers", profile.brothers],
    ["Sisters", profile.sisters],
  ].filter(([, value]) => String(value || "").trim());

  const contact = [profile.mobile, profile.email].filter(Boolean);
  const title = templates.find((item) => item.id === template)?.name || "Marriage Biodata";
  const intro = profile.about || profile.partnerExpectations || "";
  const detailsBlock = (heading, items, className = "") => items.length > 0 && (
    <section className={`bio-panel ${className}`}>
      <h3>{heading}</h3>
      <div className="bio-data-grid">
        {items.map(([label, value]) => (
          <div className="bio-data-row" key={label}>
            <span>{label}</span><b>{valueOrDash(value)}</b>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <article className={`mp-preview-sheet template-${template} bio-fullpage`}>
      <header className="bio-cover">
        <div className="bio-brand">WOW<span>MATE</span></div>
        <div className="bio-kicker">RISHTON KI NAYI SHURUAAT</div>
        <div className="bio-decoration" aria-hidden="true">
          {template === "royal" ? "✺　✧　❈　✧　✺" :
           template === "floral" ? "❀　✿　❁　✿　❀" :
           template === "modern" ? "PERSONAL PROFILE　/　01" :
           template === "heritage" ? "⌘　✥　⌘　✥　⌘" : "—　A LIFE. A STORY. A FUTURE.　—"}
        </div>
        <h2>BIODATA</h2>
        {template !== "minimal" && <p className="bio-cover-subtitle">PERSONAL & FAMILY PROFILE</p>}
      </header>

      <section className="bio-identity">
        <div className="bio-identity-copy">
          <span className="bio-overline">PROFILE</span>
          <h3>{valueOrDash(profile.fullName)}</h3>
          {profile.profession && <p className="bio-occupation">{profile.profession}</p>}
          {profile.location && <p className="bio-location">{profile.location}</p>}
          {intro && <p className="bio-intro">{intro}</p>}
        </div>
        <div className="bio-portrait">
          {profile.profilePhoto
            ? <img src={profile.profilePhoto} alt="Profile portrait" />
            : <div className="bio-photo-placeholder"><UserRound size={52} /><span>PROFILE PHOTO</span></div>}
        </div>
      </section>

      {template === "floral" ? (
        <div className="pearl-columns">
          <div className="pearl-column">
            {detailsBlock("PERSONAL DETAILS", personal, "bio-personal")}
            {detailsBlock("HOROSCOPE DETAILS", [
              ["Time of Birth", profile.timeOfBirth],
              ["Place of Birth", profile.placeOfBirth],
              ["Manglik", profile.manglik],
              ["Devak / Kuldaivat / Gotra", profile.gotra],
            ].filter(([, value]) => String(value || "").trim()), "bio-horoscope")}
            {detailsBlock("EDUCATION DETAILS", [
              ["Education Level", profile.educationLevel || profile.education],
              ["Education Details", profile.educationDetails],
            ].filter(([, value]) => String(value || "").trim()), "bio-education")}
            {detailsBlock("OCCUPATION / JOB", [
              ["Occupation", profile.occupationDetails || profile.profession],
              ["Company", profile.company],
              ["Income", profile.salary || profile.income],
            ].filter(([, value]) => String(value || "").trim()), "bio-job")}
          </div>
          <div className="pearl-column">
            {detailsBlock("FAMILY BACKGROUND DETAILS", family, "bio-family")}
            {detailsBlock("FATHER’S OCCUPATION", [
              ["Occupation", profile.fatherOccupation],
            ].filter(([, value]) => String(value || "").trim()), "bio-father")}
            <section className="bio-panel bio-address">
              <h3>RESIDENTIAL ADDRESS</h3>
              <p>{valueOrDash(profile.address || profile.residentialAddress || profile.location)}</p>
            </section>
            <section className="bio-panel bio-contact">
              <h3>CONTACT DETAILS</h3>
              {profile.mobile && <p><b>Contact No.</b><br />{profile.mobile}</p>}
              {profile.email && <p><b>E-mail ID:</b><br />{profile.email}</p>}
            </section>
          </div>
        </div>
      ) : (
        <>
          {detailsBlock("01 · PERSONAL DETAILS", personal, "bio-personal")}
          {detailsBlock("02 · EDUCATION & OCCUPATION", career, "bio-career")}
          {detailsBlock("03 · FAMILY DETAILS", family, "bio-family")}
          {contact.length > 0 && (
            <section className="bio-contact">
              <h3>CONTACT DETAILS</h3>
              <p>{contact.join("　·　")}</p>
            </section>
          )}
        </>
      )}
      <footer className="bio-footer">
        <span>WOWMATE.CO.IN</span>
        <span>Rishton Ki Nayi Shuruaat</span>
      </footer>
      <div className="bio-watermark" aria-hidden="true">WOWMATE</div>
    </article>
  );
}

function SheetSection({ title, items, valueOrDash }) {
  const visibleItems = items.filter(([, value]) => String(value || "").trim());
  if (!visibleItems.length) return null;
  return <section className="mp-sheet-section"><h4>{title}</h4><div className="mp-sheet-details">{visibleItems.map(([label, value]) => <div className="mp-sheet-detail" key={label}><b>{label}</b><span>{valueOrDash(value)}</span></div>)}</div></section>;
}
