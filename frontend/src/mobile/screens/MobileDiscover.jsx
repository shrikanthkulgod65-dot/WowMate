
import { useEffect, useState } from "react";
import {
  discoverMobileProfiles,
  sendMobileInterest,
} from "../services/mobileApi";
import {
  Heart,
  X,
  Star,
  Home,
  Compass,
  MessageCircle,
  UserRound,
  MapPin,
  BriefcaseBusiness,
  GraduationCap,
  RefreshCw,
} from "lucide-react";
import "../styles/mobile.css";

export default function MobileHome({ onNavigate }) {
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadProfiles() {
    try {
      setLoading(true);
      setError("");
      const result = await discoverMobileProfiles();
      setProfiles(result.profiles || []);
      setCurrentIndex(0);
    } catch (err) {
      setError(err.message || "Unable to load profiles.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProfiles();
  }, []);

  const profile = profiles[currentIndex];

  function getName(item) {
    return item?.user?.fullName || item?.fullName || "WowMate Member";
  }

  function getAge(item) {
    if (!item?.dateOfBirth) return "";
    const birthDate = new Date(item.dateOfBirth);
    if (Number.isNaN(birthDate.getTime())) return "";
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const month = today.getMonth() - birthDate.getMonth();
    if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }

  function nextProfile() {
    setMessage("");
    setCurrentIndex((index) => index + 1);
  }

  async function handleInterest() {
    const receiverId =
      profile?.user?.id ||
      profile?.user?._id ||
      profile?.userId;

    if (!receiverId) {
      setMessage("Profile information is incomplete. Please try another profile.");
      return;
    }

    try {
      await sendMobileInterest(receiverId);
      setMessage("Interest sent successfully! ❤️");
      setTimeout(() => {
        nextProfile();
      }, 1000);
    } catch (err) {
      setMessage(err.message || "Unable to send interest.");
    }
  }

  if (loading) {
    return (
      <div className="mobile-loading">
        <div className="mobile-spinner" />
        <p>Finding your perfect match...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mobile-loading">
        <p>{error}</p>
        <button className="mobile-retry" onClick={loadProfiles}>
          <RefreshCw size={17} /> Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mobile-app">
      <header className="mobile-header">
        <div className="mobile-brand">
          <span className="brand-heart">♥</span>
          <span>WowMate</span>
        </div>
        <button className="header-action" aria-label="Refresh profiles" onClick={loadProfiles}>
          <RefreshCw size={19} />
        </button>
      </header>

      <main className="discover-screen">
        <div className="discover-heading">
          <div>
            <p className="eyebrow">YOUR JOURNEY STARTS HERE</p>
            <h1>Discover <span>Love</span></h1>
          </div>
          <span className="profile-count">
            {profiles.length} profiles
          </span>
        </div>

        {profile ? (
          <>
            <article className="match-card">
              <div className="profile-photo">
                {profile.profilePhoto ? (
                  <img src={profile.profilePhoto} alt={getName(profile)} />
                ) : (
                  <div className="photo-placeholder">
                    <UserRound size={70} />
                    <span>Photo not available</span>
                  </div>
                )}

                <div className="photo-gradient" />

                <div className="profile-overlay">
                  <span className="verified-label">♥ WOWMATE PROFILE</span>
                  <h2>
                    {getName(profile)}
                    {getAge(profile) ? `, ${getAge(profile)}` : ""}
                  </h2>

                  <p className="profile-location">
                    <MapPin size={14} />
                    {[profile.city, profile.state, profile.country]
                      .filter(Boolean)
                      .join(", ") || "Location not specified"}
                  </p>
                </div>
              </div>

              <div className="profile-details">
                <div className="details-title">About</div>
                <p className="about-text">
                  {profile.aboutMe || "Discover this member and learn more about their journey."}
                </p>

                <div className="quick-details">
                  {profile.occupation && (
                    <span><BriefcaseBusiness size={14} /> {profile.occupation}</span>
                  )}
                  {profile.education && (
                    <span><GraduationCap size={14} /> {profile.education}</span>
                  )}
                </div>

                {profile.religion && (
                  <div className="profile-meta">
                    <span>Religion</span>
                    <strong>{profile.religion}</strong>
                  </div>
                )}
                {profile.maritalStatus && (
                  <div className="profile-meta">
                    <span>Marital status</span>
                    <strong>{profile.maritalStatus}</strong>
                  </div>
                )}
              </div>
            </article>

            <div className="profile-actions">
              <button
                className="action-circle pass-action"
                onClick={nextProfile}
                aria-label="Skip profile"
              >
                <X size={25} />
              </button>

              <button
                className="action-circle star-action"
                onClick={nextProfile}
                aria-label="Next profile"
              >
                <Star size={23} />
              </button>

              <button
                className="action-circle like-action"
                onClick={handleInterest}
                aria-label="Send interest"
              >
                <Heart size={25} fill="currentColor" />
              </button>
            </div>

            {message && <p className="action-message">{message}</p>}
          </>
        ) : (
          <div className="empty-profiles">
            <div className="empty-heart">♥</div>
            <h2>You've seen all profiles!</h2>
            <p>Come back later to discover more members.</p>
            <button className="mobile-retry" onClick={loadProfiles}>
              <RefreshCw size={17} /> Refresh profiles
            </button>
          </div>
        )}
      </main>

      <nav className="mobile-bottom-nav">
        <button className="nav-item active" onClick={() => onNavigate?.("home")}>
          <Home size={21} /><span>Home</span>
        </button>
        <button className="nav-item" onClick={() => onNavigate?.("discover")}>
          <Compass size={21} /><span>Discover</span>
        </button>
        <button className="nav-item" onClick={() => onNavigate?.("matches")}>
          <Heart size={21} /><span>Matches</span>
        </button>
        <button className="nav-item" onClick={() => onNavigate?.("chats")}>
          <MessageCircle size={21} /><span>Chats</span>
        </button>
        <button className="nav-item" onClick={() => onNavigate?.("profile")}>
          <UserRound size={21} /><span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
