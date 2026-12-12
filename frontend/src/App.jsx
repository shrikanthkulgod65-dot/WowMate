import { Capacitor } from "@capacitor/core";

import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import AdminApp from "./admin/AdminApp";

// Mobile application
import MobileApp from "./mobile/MobileApp";

// Website pages
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import AIMatch from "./pages/AIMatch";
import Blog from "./pages/Blog";
import Brokerservices from "./pages/Brokerservices";
import Contact from "./pages/contact";
import DiscoverProfiles from "./pages/DiscoverProfiles";
import FarmerMatrimony from "./pages/FarmerMatrimony";
import Home from "./pages/Home";
import MyProfile from "./pages/MyProfile";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import ProfessionalMatrimony from "./pages/ProfessionalMatrimony";
import SearchResults from "./pages/SearchResults";
import SubscriptionPlans from "./pages/SubscriptionPlans";
import Terms from "./pages/Terms";

// Authentication
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

// Styles
import "./admin/styles/admin.css";
import "./index.css";

// --------------------------------------------------
// Coming Soon / Page Not Found
// --------------------------------------------------

function ComingSoon({ title }) {
  return (
    <main className="coming-soon">
      <span className="eyebrow">WOWMATE</span>
      <h1>{title}</h1>
      <p>This page is part of our upcoming development phase.</p>

      <Link to="/" className="primary-button">
        Back to Home
      </Link>
    </main>
  );
}

// --------------------------------------------------
// Subscription Access Protection
// --------------------------------------------------

function RequireSubscription({ children, requiredFeature }) {
  const location = useLocation();
  const [access, setAccess] = useState("checking");

  useEffect(() => {
    let cancelled = false;

    async function verifySubscription() {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) {
        if (!cancelled) setAccess("blocked");
        return;
      }

      try {
        const response = await fetch("/api/subscriptions/me", {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json().catch(() => ({}));

        const featureAllowed =
          requiredFeature &&
          data.features?.[requiredFeature] === true;

        if (!cancelled) {
          setAccess(
            response.ok &&
              data.active === true &&
              featureAllowed
              ? "allowed"
              : "blocked"
          );
        }
      } catch (error) {
        console.error("Subscription verification failed:", error);

        if (!cancelled) setAccess("blocked");
      }
    }

    verifySubscription();

    return () => {
      cancelled = true;
    };
  }, [requiredFeature]);

  if (access === "checking") {
    return (
      <main style={{ padding: 30, textAlign: "center" }}>
        Checking subscription access...
      </main>
    );
  }

  if (access !== "allowed") {
    return (
      <Navigate
        to="/subscription-plans"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}

// --------------------------------------------------
// Main Website Routes
// --------------------------------------------------

function AppRoutes() {
  const { pathname } = useLocation();

  const isAuthPage =
    pathname === "/login" || pathname === "/register";

  const isAdminPage = pathname.startsWith("/admin");

  const isMobilePreview =
    pathname === "/mobile-preview" ||
    pathname.startsWith("/mobile-preview/");

  return (
    <>
      {/* Website navigation */}
      {!isAuthPage && !isAdminPage && !isMobilePreview && (
        <Navbar />
      )}

      <Routes>
        {/* MOBILE APP PREVIEW */}
        <Route
          path="/mobile-preview"
          element={<MobileApp />}
        />

        {/* PUBLIC WEBSITE */}
        <Route path="/" element={<Home />} />

        {/* MATRIMONY CATEGORIES */}
        <Route
          path="/farmer-matrimony"
          element={<FarmerMatrimony />}
        />

        <Route
          path="/professional-matrimony"
          element={<ProfessionalMatrimony />}
        />

        {/* BROKER SERVICES */}
        <Route path="/broker" element={<Brokerservices />} />

        <Route
          path="/broker-matrimony"
          element={<Brokerservices />}
        />

        <Route
          path="/broker-services"
          element={<Brokerservices />}
        />

        {/* AUTHENTICATION */}
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        {/* MEMBER DASHBOARD */}
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/my-profile" element={<MyProfile />} />

        <Route
          path="/dashboard/my-profile"
          element={<MyProfile />}
        />

        {/* SEARCH */}
        <Route path="/search" element={<SearchResults />} />

        <Route
          path="/search-results"
          element={<SearchResults />}
        />

        {/* DISCOVER */}
        <Route
          path="/discover"
          element={<DiscoverProfiles />}
        />

        <Route
          path="/discover-profiles"
          element={<DiscoverProfiles />}
        />

        {/* AI MATCH */}
        <Route path="/AIMatch" element={<AIMatch />} />

        {/* INTERESTS */}
        <Route
          path="/my-interests"
          element={<ComingSoon title="My Interests" />}
        />

        {/* INFORMATION PAGES */}
        <Route path="/about" element={<About />} />

        <Route path="/contact" element={<Contact />} />

        <Route path="/blog" element={<Blog />} />

        {/* SUBSCRIPTIONS */}
        <Route
          path="/subscription-plans"
          element={<SubscriptionPlans />}
        />

        {/* LEGAL PAGES */}
        <Route
          path="/privacy-policy"
          element={<PrivacyPolicy />}
        />

        <Route path="/terms" element={<Terms />} />

        {/* ADMIN PANEL */}
        <Route path="/admin/*" element={<AdminApp />} />

        {/* PAGE NOT FOUND */}
        <Route
          path="*"
          element={<ComingSoon title="Page Not Found" />}
        />
      </Routes>

      {/* Website footer */}
      {!isAuthPage && !isAdminPage && !isMobilePreview && (
        <Footer />
      )}
    </>
  );
}

// --------------------------------------------------
// Main Application
// --------------------------------------------------

export default function App() {
  // Android and iOS open the dedicated mobile application.
  if (Capacitor.isNativePlatform()) {
    return <MobileApp />;
  }

  // Normal browser continues to use the existing website.
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}