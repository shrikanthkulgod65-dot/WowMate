
import { useEffect, useState } from "react";
import {
  Heart,
  Bell,
  Search,
  MapPin,
  ChevronRight,
  Sprout,
  BriefcaseBusiness,
  Users,
  RefreshCw,
  Home,
  Compass,
  MessageCircle,
  UserRound,
  Sparkles,
} from "lucide-react";
import { discoverMobileProfiles } from "../services/mobileApi";
import "../styles/mobile.css";

export default function MobileHome({ onNavigate }) {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("there");

  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem("wowmate_mobile_user") || "null"
      );
      if (user?.fullName) {
        setUserName(user.fullName.split(" ")[0]);
      }
    } catch {
      // Use default greeting.
    }

    async function loadRecommendations() {
      try {
        const result = await discoverMobileProfiles();
        setProfiles((result.profiles || []).slice(0, 6));
      } catch (error) {
        console.error("Recommendations could not load:", error);
      } finally {
        setLoading(false);
      }
    }

    loadRecommendations();
  }, []);

  function getName(profile) {
    return profile?.user?.fullName || profile?.fullName || "WowMate Member";
  }

  function getAge(profile) {
    if (!profile?.dateOfBirth) return "";
    const birth = new Date(profile.dateOfBirth);
    if (Number.isNaN(birth.getTime())) return "";
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    if (
      today.getMonth() < birth.getMonth() ||
      (today.getMonth() === birth.getMonth() &&
        today.getDate() < birth.getDate())
    ) age--;
    return age;
  }

 return (
  <div className="mobile-app home-dashboard">

    <header className="home-header">
      <img
        src="/wowmate-logo.webp"
        alt="WowMate"
        className="home-logo"
      />
      <button className="home-notification-button">
        <Bell size={21} />
      </button>
    </header>

    <main className="home-content">
        <section className="welcome-section">
          <div>
            <p className="welcome-kicker">WELCOME TO WOWMATE</p>
            <h1>Hello, {userName} <span>♡</span></h1>
            <p className="welcome-subtitle">
              Your journey to a beautiful together begins here.
            </p>
          </div>
        </section>

        <section className="home-search-card">
          <div className="search-card-heading">
            <div>
              <span className="search-kicker">FIND YOUR PERSON</span>
              <h2>Find your life partner</h2>
            </div>
            <div className="search-icon-circle">
              <Heart size={22} />
            </div>
          </div>

          <button
            className="partner-search-button"
            onClick={() => onNavigate?.("discover")}
          >
            <Search size={19} />
            <span>Search profiles by preferences</span>
            <ChevronRight size={19} />
          </button>

          <div className="search-tags">
            <span><Users size={13} /> All communities</span>
            <span><MapPin size={13} /> All locations</span>
          </div>
        </section>

        <section className="home-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">EXPLORE WOWMATE</p>
              <h2>Find your match</h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate?.("discover")}
            >
              View all <ChevronRight size={16} />
            </button>
          </div>

          <div className="category-grid">
            <button
              className="category-card category-farmer"
              onClick={() => onNavigate?.("discover")}
            >
              <span className="category-icon"><Sprout size={23} /></span>
              <strong>Farmer</strong>
              <small>Matrimony</small>
            </button>

            <button
              className="category-card category-professional"
              onClick={() => onNavigate?.("discover")}
            >
              <span className="category-icon"><BriefcaseBusiness size={22} /></span>
              <strong>Professional</strong>
              <small>Matrimony</small>
            </button>

            <button
              className="category-card category-second"
              onClick={() => onNavigate?.("discover")}
            >
              <span className="category-icon"><Heart size={22} /></span>
              <strong>Second Marriage</strong>
              <small>New beginnings</small>
            </button>

            <button
              className="category-card category-all"
              onClick={() => onNavigate?.("discover")}
            >
              <span className="category-icon"><Users size={22} /></span>
              <strong>All Profiles</strong>
              <small>Explore members</small>
            </button>
          </div>
        </section>

        <section className="home-promo">
          <div className="promo-content">
            <span><Sparkles size={14} /> YOUR PERFECT JOURNEY</span>
            <h2>Every great love story starts somewhere.</h2>
            <p>Take the first step towards your forever.</p>
            <button onClick={() => onNavigate?.("discover")}>
              Discover profiles <ChevronRight size={16} />
            </button>
          </div>
          <div className="promo-heart">♥</div>
        </section>

        <section className="home-section recommendation-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">HANDPICKED FOR YOU</p>
              <h2>Recommended profiles</h2>
            </div>
            <button
              className="text-link"
              onClick={() => onNavigate?.("discover")}
            >
              See all <ChevronRight size={16} />
            </button>
          </div>

          {loading ? (
            <div className="recommendation-loading">
              <RefreshCw size={19} className="loading-icon" />
              Finding profiles for you...
            </div>
          ) : profiles.length > 0 ? (
            <div className="recommendation-list">
              {profiles.map((profile, index) => (
                <button
                  className="recommendation-card"
                  key={profile._id || profile.id || index}
                  onClick={() => onNavigate?.("discover")}
                >
                  <div className="recommendation-photo">
                    {profile.profilePhoto ? (
                      <img src={profile.profilePhoto} alt={getName(profile)} />
                    ) : (
                      <UserRound size={30} />
                    )}
                  </div>
                  <div className="recommendation-info">
                    <strong>
                      {getName(profile)}
                      {getAge(profile) ? `, ${getAge(profile)}` : ""}
                    </strong>
                    <span>
                      {[profile.city, profile.state]
                        .filter(Boolean)
                        .join(", ") || "Location not specified"}
                    </span>
                    <small>{profile.occupation || "WowMate Member"}</small>
                  </div>
                  <Heart size={19} className="recommendation-heart" />
                </button>
              ))}
            </div>
          ) : (
            <div className="no-recommendations">
              <Heart size={24} />
              <p>New profiles are coming soon.</p>
              <button onClick={() => onNavigate?.("discover")}>
                Explore profiles
              </button>
            </div>
          )}
        </section>

        <section className="complete-profile-card">
          <div className="complete-profile-icon"><UserRound size={22} /></div>
          <div>
            <strong>Make your profile shine</strong>
            <p>Add your details and photos to help others know you better.</p>
            <button onClick={() => onNavigate?.("profile")}>
              Complete your profile <ChevronRight size={15} />
            </button>
          </div>
        </section>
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
