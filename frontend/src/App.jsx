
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

import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import AIMatch from "./pages/AIMatch";
import Blog from "./pages/Blog";
import Brokerservices from "./pages/Brokerservices";
import Contact from "./pages/contact";
import DiscoverProfiles from "./pages/DiscoverProfiles";
import FarmerMatrimony from "./pages/FarmerMatrimony";
import Home from "./pages/Home";
import MarriageBiodataMaker from "./pages/MarriageBiodataMaker";
import MyProfile from "./pages/MyProfile";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import ProfessionalMatrimony from "./pages/ProfessionalMatrimony";
import SearchResults from "./pages/SearchResults";
import SubscriptionPlans from "./pages/SubscriptionPlans";
import Terms from "./pages/Terms";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import "./admin/styles/admin.css";
import "./index.css";
import SEO from "./components/SEO.jsx";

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

function RequireAuth({ children }) {
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}

function AppRoutes() {
  const { pathname } = useLocation();

  const isAuthPage =
    pathname === "/login" || pathname === "/register";

  const isAdminPage = pathname.startsWith("/admin");

  return (
    <>
      <SEO />

      {!isAuthPage && !isAdminPage && <Navbar />}

      <Routes>
        {/* PUBLIC WEBSITE ROUTES */}

        <Route path="/" element={<Home />} />

        {/* MARRIAGE BIODATA SEO LANDING PAGE */}
        <Route
          path="/marriage-biodata-maker"
          element={<MarriageBiodataMaker />}
        />

        <Route
          path="/farmer-matrimony"
          element={<FarmerMatrimony />}
        />

        <Route
          path="/professional-matrimony"
          element={<ProfessionalMatrimony />}
        />

        <Route path="/broker" element={<Brokerservices />} />
        <Route path="/broker-matrimony" element={<Brokerservices />} />
        <Route path="/broker-services" element={<Brokerservices />} />

        {/* AUTHENTICATION ROUTES */}

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* USER DASHBOARD AND PROFILE */}

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/my-profile" element={<MyProfile />} />
        <Route path="/dashboard/my-profile" element={<MyProfile />} />

        {/* SEARCH ROUTES */}

        <Route path="/search" element={<SearchResults />} />
        <Route path="/search-results" element={<SearchResults />} />

        {/* PROTECTED DISCOVERY ROUTES */}

        <Route
          path="/discover"
          element={
            <RequireAuth>
              <DiscoverProfiles />
            </RequireAuth>
          }
        />

        <Route
          path="/discover-profiles"
          element={
            <RequireAuth>
              <DiscoverProfiles />
            </RequireAuth>
          }
        />

        <Route path="/AIMatch" element={<AIMatch />} />

        <Route
          path="/my-interests"
          element={<ComingSoon title="My Interests" />}
        />

        {/* INFORMATIONAL PAGES */}

        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route
          path="/subscription-plans"
          element={<SubscriptionPlans />}
        />

        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/blog" element={<Blog />} />

        {/* FOUNDER & CEO ADMIN PANEL */}

        <Route path="/admin/*" element={<AdminApp />} />

        {/* PAGE NOT FOUND */}

        <Route
          path="*"
          element={<ComingSoon title="Page Not Found" />}
        />
      </Routes>

      {!isAuthPage && !isAdminPage && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
