"use client";

import { FormEvent, useEffect, useState } from "react";

const slides = [
  {
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1800&q=85",
    title: "Find your own\nslice of paradise.",
    location: "The Maldives",
    description: "Turquoise water, warm sand, and nowhere else to be.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1800&q=85",
    title: "Let the journey\nchange your view.",
    location: "The Italian Alps",
    description: "Quiet mornings and mountain air worth waking up for.",
  },
];

function VisitourMark({ reverse = false }: { reverse?: boolean }) {
  return (
    <img
      alt=""
      className={`brand-mark${reverse ? " brand-mark--reverse" : ""}`}
      src="/brand/visitour-mark.png"
    />
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 18 18" className="google-mark">
      <path
        fill="#4285F4"
        d="M17.6 9.2c0-.6-.1-1.2-.2-1.8H9v3.4h4.8a4.1 4.1 0 0 1-1.8 2.7v2.2h2.9c1.7-1.6 2.7-3.9 2.7-6.5Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.4 0 4.4-.8 5.9-2.3L12 13.5c-.8.5-1.8.9-3 .9-2.3 0-4.2-1.5-4.9-3.6H1.1v2.3A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M4.1 10.8A5.4 5.4 0 0 1 3.8 9c0-.6.1-1.2.3-1.8V4.9H1.1A9 9 0 0 0 1.1 13l3-2.2Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.6c1.3 0 2.4.4 3.3 1.3l2.5-2.5A8.4 8.4 0 0 0 9 0a9 9 0 0 0-7.9 4.9l3 2.3C4.8 5.1 6.7 3.6 9 3.6Z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 6500);

    return () => window.clearInterval(timer);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const submitMode = mode;
    const formData = new FormData(event.currentTarget);
    const formValues = Object.fromEntries(formData.entries());

    if (
      submitMode === "signup" &&
      formValues.password !== formValues.confirm_password
    ) {
      setMessage({ type: "error", text: "Your passwords do not match." });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/auth/${submitMode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formValues),
      });
      const responseText = await response.text();
      let responseBody: unknown;

      try {
        responseBody = responseText ? JSON.parse(responseText) : null;
      } catch {
        setMessage({
          type: "error",
          text: "The server returned an invalid response. Please try again.",
        });
        return;
      }

      if (!response.ok) {
        if (submitMode === "login" && response.status === 404) {
          setMessage({ type: "error", text: "Email does not exist" });
          return;
        }

        if (submitMode === "login" && response.status === 401) {
          setMessage({ type: "error", text: "Password does not match" });
          return;
        }

        let errorMessage = "We could not complete your request.";
        if (
          typeof responseBody === "object" &&
          responseBody !== null &&
          "detail" in responseBody
        ) {
          const detail = responseBody.detail;
          if (typeof detail === "string") {
            errorMessage = detail;
          } else if (Array.isArray(detail)) {
            const validationErrors = detail
              .map((item) =>
                typeof item === "object" &&
                item !== null &&
                "msg" in item &&
                typeof item.msg === "string"
                  ? item.msg
                  : null,
              )
              .filter((item): item is string => item !== null)
            if (validationErrors.length > 0) {
              errorMessage = validationErrors.join(". ");
            }
          }
        }

        setMessage({ type: "error", text: errorMessage });
        return;
      }

      if (submitMode === "signup") {
        setEmail(String(formValues.email));
        setMode("login");
        setMessage({
          type: "success",
          text: "Your account has been created. Log in to continue.",
        });
      } else {
        const firstName =
          typeof responseBody === "object" &&
          responseBody !== null &&
          "first_name" in responseBody &&
          typeof responseBody.first_name === "string"
            ? `, ${responseBody.first_name}`
            : "";
        setMessage({
          type: "success",
          text: `You're signed in${firstName}.`,
        });
        window.localStorage.setItem(
          "visitour_account_name",
          typeof responseBody === "object" &&
            responseBody !== null &&
            "first_name" in responseBody &&
            typeof responseBody.first_name === "string"
            ? responseBody.first_name
            : "",
        );
        window.location.assign("/dashboard");
      }
    } catch (error) {
      console.error("Visitour authentication request failed", error);
      setMessage({
        type: "error",
        text: "Could not reach Visitour. Check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section
        className={`login-panel${mode === "signup" ? " login-panel--signup" : ""}`}
        aria-labelledby="login-title"
      >
        <div className="login-content">
          <a className="brand" href="/" aria-label="Visitour home">
            <VisitourMark />
            <span>
              visi<span className="brand-accent">tour</span>
            </span>
          </a>

          <div className="welcome">
            <h1 id="login-title">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p className="welcome-copy">
              {mode === "login"
                ? "Log in to pick up where your next adventure begins."
                : "Tell us a little about yourself to get started."}
            </p>
          </div>

          <form
            className={`login-form${mode === "signup" ? " signup-form" : ""}`}
            onSubmit={handleSubmit}
          >
            {mode === "signup" && (
              <div className="signup-fields">
                <label className="signup-field">
                  <span className="field-label">First name</span>
                  <input
                    autoComplete="given-name"
                    className="text-input"
                    name="first_name"
                    placeholder="First name"
                    required
                  />
                </label>
                <label className="signup-field">
                  <span className="field-label">Last name</span>
                  <input
                    autoComplete="family-name"
                    className="text-input"
                    name="last_name"
                    placeholder="Last name"
                    required
                  />
                </label>
              </div>
            )}

            <label className="field-label" htmlFor="email">
              Email
            </label>
            <input
              autoComplete="email"
              className="text-input"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@email.com"
              required
              type="email"
              value={email}
            />

            {mode === "signup" && (
              <>
                <div className="signup-fields signup-fields--details">
                  <label className="signup-field">
                    <span className="field-label">Phone number</span>
                    <input
                      autoComplete="tel"
                      className="text-input"
                      inputMode="tel"
                      name="phone_number"
                      pattern="\+?[0-9]{10,15}"
                      placeholder="+12345678900"
                      required
                      title="Enter 10 to 15 digits, optionally starting with +."
                      type="tel"
                    />
                  </label>
                  <label className="signup-field">
                    <span className="field-label">Date of birth</span>
                    <input
                      autoComplete="bday"
                      className="text-input"
                      name="date_of_birth"
                      required
                      type="date"
                    />
                  </label>
                </div>
                <label className="field-label" htmlFor="address">
                  Street address
                </label>
                <input
                  autoComplete="street-address"
                  className="text-input"
                  id="address"
                  name="address"
                  placeholder="Street address"
                  required
                />
                <div className="signup-fields signup-fields--details">
                  <label className="signup-field">
                    <span className="field-label">City</span>
                    <input
                      autoComplete="address-level2"
                      className="text-input"
                      name="city"
                      placeholder="City"
                      required
                    />
                  </label>
                  <label className="signup-field">
                    <span className="field-label">Country</span>
                    <input
                      autoComplete="country-name"
                      className="text-input"
                      name="country"
                      placeholder="Country"
                      required
                    />
                  </label>
                </div>
                <label className="field-label" htmlFor="nationality">
                  Nationality
                </label>
                <input
                  autoComplete="country-name"
                  className="text-input"
                  id="nationality"
                  name="nationality"
                  placeholder="Nationality"
                  required
                />
              </>
            )}

            <div className="password-label-row">
              <label className="field-label" htmlFor="password">
                Password
              </label>
              {mode === "login" && (
                <a
                  className="text-link"
                  href="mailto:support@visitour.com?subject=Password%20reset"
                >
                  Forgot password?
                </a>
              )}
            </div>
            <div className="password-input-wrap">
              <input
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                className="text-input password-input"
                id="password"
                name="password"
                minLength={mode === "signup" ? 8 : undefined}
                pattern={
                  mode === "signup"
                    ? "(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}"
                    : undefined
                }
                placeholder={
                  mode === "login" ? "Enter your password" : "At least 8 characters"
                }
                required
                title={
                  mode === "signup"
                    ? "Use at least 8 characters, including an uppercase letter, a lowercase letter, and a number."
                    : undefined
                }
                type={showPassword ? "text" : "password"}
              />
              <button
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="password-toggle"
                onClick={() => setShowPassword((shown) => !shown)}
                type="button"
              >
                {showPassword ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M3 3 21 21M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c5.5 0 9 7 9 7a14 14 0 0 1-3.1 3.8M6.2 6.2A15.4 15.4 0 0 0 3 12s3.5 7 9 7c1 0 2-.2 2.8-.6" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7Z" />
                    <circle cx="12" cy="12" r="2.5" />
                  </svg>
                )}
              </button>
            </div>

            {mode === "signup" && (
              <>
                <p className="password-hint">
                  Use at least 8 characters, with uppercase and lowercase
                  letters and a number.
                </p>
                <label className="field-label confirm-password-label" htmlFor="confirm_password">
                  Confirm password
                </label>
                <input
                  autoComplete="new-password"
                  className="text-input"
                  id="confirm_password"
                  name="confirm_password"
                  placeholder="Re-enter your password"
                  required
                  type={showPassword ? "text" : "password"}
                />
              </>
            )}

            <button className="primary-button" disabled={isSubmitting} type="submit">
              {isSubmitting
                ? mode === "login"
                  ? "Logging in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Log in"
                  : "Create account"}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
            {message && (
              <p
                className={`form-message form-message--${message.type}`}
                role={message.type === "error" ? "alert" : "status"}
              >
                {message.text}
              </p>
            )}
          </form>

          {mode === "login" && (
            <>
              <div className="divider" aria-hidden="true">
                <span />
                <span>or</span>
                <span />
              </div>

              <button
                className="google-button"
                onClick={() =>
                  setMessage({
                    type: "error",
                    text: "Google sign-in is not available yet.",
                  })
                }
                type="button"
              >
                <GoogleMark />
                <span>Continue with Google</span>
              </button>
            </>
          )}

          <p className="signup-prompt">
            {mode === "login" ? "New to Visitour? " : "Already have an account? "}
            <button
              className="mode-switch"
              disabled={isSubmitting}
              onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setMessage(null);
                setShowPassword(false);
              }}
              type="button"
            >
              {mode === "login" ? "Create an account" : "Log in"}
            </button>
          </p>
          <p className="terms">
            By continuing, you agree to Visitour&apos;s{" "}
            <a href="mailto:support@visitour.com?subject=Terms%20of%20service">
              terms of service
            </a>{" "}
            and{" "}
            <a href="mailto:support@visitour.com?subject=Privacy%20policy">
              privacy policy
            </a>
            .
          </p>
        </div>
      </section>

      <aside className="story-panel" aria-label="Travel inspiration">
        {slides.map((slide, index) => (
          <div
            aria-hidden="true"
            className={`story-image${index === activeSlide ? " is-active" : ""}`}
            key={slide.image}
            style={{ backgroundImage: `url("${slide.image}")` }}
          />
        ))}
        <div className="story-shade" />

        <div className="story-note">
          <span className="story-note-dot" />
          For Travelers: Your next strip starts here
        </div>

        <div className="story-caption" aria-live="polite">
          <h2>
            {slides[activeSlide].title.split("\n").map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p className="story-description">
            {slides[activeSlide].description}
          </p>
          <div className="story-footer">
            <span className="story-location">{slides[activeSlide].location}</span>
            <div className="slide-controls" aria-label="Choose a travel image">
              {slides.map((slide, index) => (
                <button
                  aria-label={`Show ${slide.location}`}
                  aria-pressed={index === activeSlide}
                  className={`slide-dot${index === activeSlide ? " is-active" : ""}`}
                  key={slide.location}
                  onClick={() => setActiveSlide(index)}
                  type="button"
                />
              ))}
            </div>
            <button
              aria-label="Show next travel image"
              className="next-slide"
              onClick={() =>
                setActiveSlide((current) => (current + 1) % slides.length)
              }
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 12h14m-6-6 6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
        <p className="story-counter" aria-hidden="true">
          0{activeSlide + 1} <span>/</span> 0{slides.length}
        </p>
      </aside>
    </main>
  );
}
