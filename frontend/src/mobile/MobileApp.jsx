
import { useState } from "react";
import {
  Home,
  Compass,
  Heart,
  MessageCircle,
  UserRound,
} from "lucide-react";

import MobileHome from "./screens/MobileHome";
import MobileDiscover from "./screens/MobileDiscover";

function MobilePlaceholder({ title, description }) {
  return (
    <main className="mobile-loading">
      <Heart size={40} color="#e44387" />
      <h2>{title}</h2>
      <p>{description}</p>
    </main>
  );
}

export default function MobileApp() {
  const [activeScreen, setActiveScreen] = useState("home");

  const screens = {
    home: <MobileHome onNavigate={setActiveScreen} />,
    discover: <MobileDiscover onNavigate={setActiveScreen} />,
    matches: (
      <MobilePlaceholder
        title="Your Matches"
        description="Your mutual matches will appear here."
      />
    ),
    chats: (
      <MobilePlaceholder
        title="Messages"
        description="Your conversations will appear here when messaging is connected."
      />
    ),
    profile: (
      <MobilePlaceholder
        title="My Profile"
        description="Your personal profile section is coming next."
      />
    ),
  };

  return (
    <div>
      {screens[activeScreen] || screens.home}

      {(activeScreen === "matches" ||
        activeScreen === "chats" ||
        activeScreen === "profile") && (
        <nav className="mobile-bottom-nav">
          <button
            className={`nav-item ${activeScreen === "home" ? "active" : ""}`}
            onClick={() => setActiveScreen("home")}
          >
            <Home size={21} /><span>Home</span>
          </button>

          <button
            className={`nav-item ${activeScreen === "discover" ? "active" : ""}`}
            onClick={() => setActiveScreen("discover")}
          >
            <Compass size={21} /><span>Discover</span>
          </button>

          <button
            className={`nav-item ${activeScreen === "matches" ? "active" : ""}`}
            onClick={() => setActiveScreen("matches")}
          >
            <Heart size={21} /><span>Matches</span>
          </button>

          <button
            className={`nav-item ${activeScreen === "chats" ? "active" : ""}`}
            onClick={() => setActiveScreen("chats")}
          >
            <MessageCircle size={21} /><span>Chats</span>
          </button>

          <button
            className={`nav-item ${activeScreen === "profile" ? "active" : ""}`}
            onClick={() => setActiveScreen("profile")}
          >
            <UserRound size={21} /><span>Profile</span>
          </button>
        </nav>
      )}
    </div>
  );
}
