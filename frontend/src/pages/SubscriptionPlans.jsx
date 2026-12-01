
import { useState } from "react";
import { useNavigate } from "react-router-dom";


const plans = [
  {
    id: "starter",
    name: "Starter",
    description: "Start your matchmaking journey at an affordable price.",
    price: "₹9",
    period: "7 days",
    interestLimit: 3,
    contactUnlockLimit: 3,
    priorityInterestLimit: 0,
    profileBoostLimit: 0,
    features: [
      "Create your matrimony profile",
      "Browse registered public profiles",
      "Send up to 3 interests",
      "Basic matchmaking",
      "Limited profile details",
      "Explore broker profiles",
      "Unlock up to 3 contact details",
    ],
    action: "Choose Starter",
    theme: "starter",
  },
  {
    id: "silver",
    name: "Silver",
    description: "Take the next step towards meaningful connections.",
    price: "₹299",
    period: "30 days",
    interestLimit: 30,
    contactUnlockLimit: 10,
    priorityInterestLimit: 2,
    profileBoostLimit: 0,
    features: [
      "Create your matrimony profile",
      "Browse registered public profiles",
      "Send up to 30 interests",
      "Unlock up to 10 contact details",
      "Get 2 priority interests",
      "Advanced profile search filters",
      "View full eligible profile information",
      "Save favourite profiles",
      "Access eligible protected broker details",
    ],
    action: "Choose Silver",
    theme: "silver",
    featured: true,
  },
  {
    id: "gold",
    name: "Gold",
    description: "Enjoy a more complete matchmaking experience.",
    price: "₹699",
    period: "30 days",
    interestLimit: 100,
    contactUnlockLimit: 30,
    priorityInterestLimit: 10,
    profileBoostLimit: 5,
    features: [
      "Everything included in Silver",
      "Send up to 100 interests",
      "Unlock up to 30 contact details",
      "Get 10 priority interests",
      "5 profile boosts",
      "Advanced matchmaking filters",
      "Priority profile visibility",
      "Priority assistance",
      "Access eligible protected broker details",
    ],
    action: "Choose Gold",
    theme: "gold",
  },
];

export default function SubscriptionPlans() {
  const navigate = useNavigate();

  const [loadingPlan, setLoadingPlan] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const getToken = () =>
    localStorage.getItem("token") ||
    sessionStorage.getItem("token");

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  const handleSubscribe = (plan) => {
    if (loadingPlan) return;

    const token = getToken();

    if (!token) {
      navigate("/login");
      return;
    }

    showMessage(
      `UPI QR payment for the ${plan.name} plan is being set up. Please try again later.`,
      "error"
    );
  };

  return (
    <main>
      <section className="pricing-section">
        <div className="pricing-container">

          {/* Pricing heading */}

          <div className="pricing-heading">
            <span className="pricing-label">
              MEMBERSHIP PLANS
            </span>

            <h1>
              Find Your Perfect Match with WowMarriage
            </h1>

            <p>
              Choose an affordable membership and take
              the next step towards your happily ever after.
            </p>
          </div>

          {/* Payment status message */}

          {message && (
            <div
              role="status"
              aria-live="polite"
              style={{
                padding: "14px",
                marginBottom: "20px",
                borderRadius: "8px",
                background:
                  messageType === "success"
                    ? "#e8f8ee"
                    : "#fff0f0",
                color:
                  messageType === "success"
                    ? "#166534"
                    : "#b91c1c",
              }}
            >
              {message}
            </div>
          )}

          {/* Subscription plan cards */}

          <div className="pricing-grid">
            {plans.map((plan) => (
              <article
                className={`pricing-card pricing-${plan.theme}${
                  plan.featured ? " pricing-featured" : ""
                }`}
                key={plan.id}
              >
                {plan.featured && (
                  <span className="pricing-badge">
                    MOST POPULAR
                  </span>
                )}

                {plan.name === "Starter" && (
                  <span className="pricing-badge">
                    BUDGET FRIENDLY
                  </span>
                )}

                {plan.name === "Gold" && (
                  <span className="pricing-badge">
                    BEST VALUE
                  </span>
                )}

                <h3>{plan.name}</h3>

                <p className="pricing-description">
                  {plan.description}
                </p>

                <div className="pricing-price">
                  {plan.price} <span>/ {plan.period}</span>
                </div>

                {/* Plan limits */}

                <div className="pricing-limits">
                  <p>
                    <strong>Interests:</strong>{" "}
                    {plan.interestLimit}
                  </p>

                  <p>
                    <strong>Contact unlock quota:</strong>{" "}
                    {plan.contactUnlockLimit}
                  </p>

                  <p>
                    <strong>Priority interests:</strong>{" "}
                    {plan.priorityInterestLimit}
                  </p>

                  <p>
                    <strong>Profile boosts:</strong>{" "}
                    {plan.profileBoostLimit}
                  </p>
                </div>

                {/* Plan features */}

                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <span aria-hidden="true">✓</span>{" "}
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* Payment button */}

                <button
                  type="button"
                  className="pricing-button"
                  onClick={() => handleSubscribe(plan)}
                  disabled={Boolean(loadingPlan)}
                >
                  {loadingPlan === plan.id
                    ? "Processing..."
                    : plan.action}
                </button>
              </article>
            ))}
          </div>

          {/* Payment information */}

          <div className="pricing-note">
            <p>
              <strong>UPI payments:</strong> UPI QR payment
              setup is in progress. Membership will activate
              only after payment verification.
            </p>

            <p>
              Subscription duration starts after payment
              verification. All prices are in Indian Rupees (INR).
            </p>
          </div>

        </div>
      </section>
    </main>
  );
}
