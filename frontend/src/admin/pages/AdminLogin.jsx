
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  AlertCircle,
  Loader2,
} from "lucide-react";

// Correct backend API URL
const API_BASE_URL = "https://wowmate-backend.vercel.app/api";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // 1. Authenticate with backend
      const loginResponse = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const loginData = await loginResponse.json();

      if (!loginResponse.ok || !loginData.success) {
        throw new Error(
          loginData.message || "Invalid email or password."
        );
      }

      if (!loginData.token || !loginData.user) {
        throw new Error("Invalid login response from server.");
      }

      // 2. Verify admin role
      if (loginData.user.role !== "admin") {
        throw new Error(
          "Access denied. Founder & CEO account required."
        );
      }

      // 3. Verify admin dashboard access
      const dashboardResponse = await fetch(
        `${API_BASE_URL}/admin/dashboard`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${loginData.token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const dashboardData = await dashboardResponse.json();

      if (!dashboardResponse.ok || !dashboardData.success) {
        throw new Error(
          dashboardData.message ||
            "You are not authorized to access the admin dashboard."
        );
      }

      // 4. Save authentication details
      localStorage.setItem("token", loginData.token);
      localStorage.setItem(
        "user",
        JSON.stringify(loginData.user)
      );

      // 5. Open admin dashboard
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      console.error("Admin login error:", err);
      setError(
        err.message || "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="wm-admin-login">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .wm-admin-login {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background:
            radial-gradient(circle at 15% 15%, #35235d 0%, transparent 35%),
            radial-gradient(circle at 85% 85%, #1c3158 0%, transparent 35%),
            #0b1020;
          font-family: Inter, Arial, sans-serif;
        }

        .wm-login-card {
          width: 100%;
          max-width: 440px;
          padding: 42px 36px;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 22px;
          background: rgba(20, 26, 47, 0.96);
          box-shadow: 0 25px 80px rgba(0,0,0,0.4);
          color: #fff;
        }

        .wm-login-logo {
          width: 64px;
          height: 64px;
          margin: 0 auto 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 18px;
          color: #fff;
          background: linear-gradient(135deg, #8b5cf6, #5b35c5);
          box-shadow: 0 10px 30px rgba(139,92,246,0.3);
        }

        .wm-login-title {
          text-align: center;
          font-size: 27px;
          font-weight: 800;
          margin: 0 0 9px;
          letter-spacing: -0.7px;
        }

        .wm-login-subtitle {
          text-align: center;
          color: #a7aec4;
          font-size: 14px;
          line-height: 1.6;
          margin: 0 0 32px;
        }

        .wm-login-label {
          display: block;
          color: #e2e5f0;
          font-size: 13px;
          font-weight: 600;
          margin-bottom: 9px;
        }

        .wm-login-input-wrap {
          position: relative;
          margin-bottom: 21px;
        }

        .wm-login-input-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: #929bb4;
          pointer-events: none;
        }

        .wm-login-input {
          width: 100%;
          height: 51px;
          padding: 0 48px;
          border: 1px solid #343d59;
          border-radius: 11px;
          outline: none;
          background: #11182d;
          color: #fff;
          font-size: 14px;
          transition: border 0.2s, box-shadow 0.2s;
        }

        .wm-login-input:focus {
          border-color: #9570f5;
          box-shadow: 0 0 0 3px rgba(149,112,245,0.15);
        }

        .wm-login-input::placeholder {
          color: #737d97;
        }

        .wm-password-toggle {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #929bb4;
          cursor: pointer;
          display: flex;
          padding: 5px;
        }

        .wm-login-error {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 12px;
          margin-bottom: 20px;
          border: 1px solid rgba(248,113,113,0.3);
          border-radius: 10px;
          background: rgba(127,29,29,0.2);
          color: #fca5a5;
          font-size: 13px;
          line-height: 1.5;
        }

        .wm-login-button {
          width: 100%;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border: none;
          border-radius: 11px;
          background: linear-gradient(135deg, #8b5cf6, #633bd0);
          color: #fff;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          transition: opacity 0.2s, transform 0.2s;
        }

        .wm-login-button:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
        }

        .wm-login-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .wm-login-secure {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          margin-top: 25px;
          color: #8993ad;
          font-size: 12px;
        }

        .wm-login-footer {
          text-align: center;
          margin-top: 26px;
          color: #747e98;
          font-size: 12px;
        }

        @media (max-width: 480px) {
          .wm-admin-login {
            padding: 16px;
          }

          .wm-login-card {
            padding: 34px 23px;
          }

          .wm-login-title {
            font-size: 24px;
          }
        }
      `}</style>

      <div className="wm-login-card">
        <div className="wm-login-logo">
          <ShieldCheck size={34} />
        </div>

        <h1 className="wm-login-title">
          Founder Login
        </h1>

        <p className="wm-login-subtitle">
          Welcome to the WowMate administration console.
          Sign in with your authorized Founder & CEO account.
        </p>

        <form onSubmit={handleLogin}>
          <label className="wm-login-label">
            Email Address
          </label>

          <div className="wm-login-input-wrap">
            <Mail
              className="wm-login-input-icon"
              size={19}
            />

            <input
              className="wm-login-input"
              type="email"
              placeholder="Enter your admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="username"
              required
              disabled={loading}
            />
          </div>

          <label className="wm-login-label">
            Password
          </label>

          <div className="wm-login-input-wrap">
            <LockKeyhole
              className="wm-login-input-icon"
              size={19}
            />

            <input
              className="wm-login-input"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              disabled={loading}
            />

            <button
              type="button"
              className="wm-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              disabled={loading}
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>
          </div>

          {error && (
            <div className="wm-login-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="wm-login-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="wm-login-spinner" size={19} />
                Verifying...
              </>
            ) : (
              <>
                <LockKeyhole size={18} />
                Secure Login
              </>
            )}
          </button>
        </form>

        <div className="wm-login-secure">
          <ShieldCheck size={15} />
          Protected Founder & CEO access
        </div>

        <div className="wm-login-footer">
          © {new Date().getFullYear()} WowMate. All rights reserved.
        </div>
      </div>
    </div>
  );
}
