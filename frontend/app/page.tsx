"use client";

import { FormEvent, useEffect, useState } from "react";

const slides = [
  {
    image:
      "https://images.pexels.com/photos/358223/pexels-photo-358223.jpeg?auto=compress&w=2000",
    value: "TOUR MANAGEMENT",
    title: "Build tours that\nspark a journey.",
    description:
      "Create and update your offers, destinations, dates, pricing, and available spots.",
  },
  {
    image:
      "https://images.pexels.com/photos/163864/santorini-oia-greece-travel-163864.jpeg?auto=compress&w=2000",
    value: "VISA APPLICATIONS",
    title: "Make visa support\npart of the journey.",
    description:
      "Create and manage visa options by destination, type, fee, and processing time.",
  },
  {
    image:
      "https://images.pexels.com/photos/188014/pexels-photo-188014.jpeg?auto=compress&w=2000",
    value: "TOUR BOOKINGS",
    title: "Keep every booking\nwithin reach.",
    description:
      "Review tour reservations made through Visitour from your agency workspace.",
  },
  {
    image:
      "https://images.pexels.com/photos/8531053/pexels-photo-8531053.jpeg?auto=compress&w=2000",
    value: "VISA BOOKINGS",
    title: "Stay on top of\nvisa bookings.",
    description:
      "See visa bookings linked to the services your agency offers.",
  },
  {
    image:
      "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=2000&q=90",
    value: "AGENCY PROFILE",
    title: "Keep your business\nready to be found.",
    description:
      "Update your agency profile and verify your business registration.",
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

export default function AgencyAuthPage() {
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
      const response = await fetch(`/api/agency-auth/${submitMode}`, {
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
              .filter((item): item is string => item !== null);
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
          text: "Your agency application is in. We’ll review your details and let you know when your account is ready to access.",
        });
      } else {
        const agencyName =
          typeof responseBody === "object" &&
          responseBody !== null &&
          "agency_name" in responseBody &&
          typeof responseBody.agency_name === "string"
            ? ` for ${responseBody.agency_name}`
            : "";
        setMessage({
          type: "success",
          text: `You're signed in${agencyName}. Your agency workspace is ready.`,
        });
        window.localStorage.setItem(
          "visitour_account_name",
          typeof responseBody === "object" &&
            responseBody !== null &&
            "agency_name" in responseBody &&
            typeof responseBody.agency_name === "string"
            ? responseBody.agency_name
            : "",
        );
        window.location.assign("/dashboard");
      }
    } catch (error) {
      console.error("Visitour agency authentication request failed", error);
      setMessage({
        type: "error",
        text: "Could not reach Visitour. Check your connection and try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="login-page agency-auth-page">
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
            {mode === "login" ? (
              <h1 id="login-title">Welcome back</h1>
            ) : (
              <h1 id="login-title">
                Create your <span className="agency-accent">agency</span>{" "}
                account
              </h1>
            )}
            <p className="welcome-copy">
              {mode === "login"
                ? "Sign in to manage tours, bookings, visa applications, and your agency profile."
                : "Tell us about your business and the person who’ll manage it on Visitour."}
            </p>
          </div>

          <form
            className={`login-form${mode === "signup" ? " signup-form agency-signup-form" : ""}`}
            onSubmit={handleSubmit}
          >
            {mode === "signup" && (
              <>
                <p className="form-section-label">AGENCY DETAILS</p>
                <label className="field-label" htmlFor="agency_name">
                  Agency name
                </label>
                <input
                  autoComplete="organization"
                  className="text-input"
                  id="agency_name"
                  name="agency_name"
                  placeholder="Your travel agency"
                  required
                />
                <label className="field-label agency-description-label" htmlFor="description">
                  What does your agency do?
                </label>
                <textarea
                  className="text-input agency-description"
                  id="description"
                  name="description"
                  placeholder="e.g. Organize guided tours, safaris, and visa assistance."
                  required
                  rows={3}
                />
                <label className="field-label agency-cac-label" htmlFor="cac_number">
                  Business / Company Registration Number{" "}
                  <span>(optional)</span>
                </label>
                <input
                  autoComplete="off"
                  className="text-input"
                  id="cac_number"
                  name="cac_number"
                  placeholder="Enter your registration number"
                />

                <p className="form-section-label agency-contact-heading">
                  ACCOUNT ADMINISTRATOR
                </p>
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
              </>
            )}

            <label className="field-label" htmlFor="email">
              Work email
            </label>
            <input
              autoComplete="email"
              className="text-input"
              id="email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@youragency.com"
              required
              type="email"
              value={email}
            />

            {mode === "signup" && (
              <>
                <div className="agency-contact-fields">
                  <label className="signup-field">
                    <span className="field-label">Phone number</span>
                    <input
                      autoComplete="tel"
                      className="text-input"
                      inputMode="tel"
                      name="phone_number"
                      placeholder="+12345678900"
                      required
                      type="tel"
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
                <div className="agency-address-fields">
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
                    <span className="field-label">Business address</span>
                    <input
                      autoComplete="street-address"
                      className="text-input"
                      name="address"
                      placeholder="Street address"
                      required
                    />
                  </label>
                </div>
              </>
            )}

            <div className="password-label-row">
              <label className="field-label" htmlFor="password">
                Password
              </label>
              {mode === "login" && (
                <a
                  className="text-link"
                  href="mailto:support@visitour.com?subject=Agency%20password%20reset"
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

            {mode === "login" && (
              <p className="agency-verification-note">
                New agency accounts are reviewed before access is enabled.
              </p>
            )}
            <button className="primary-button" disabled={isSubmitting} type="submit">
              {isSubmitting
                ? mode === "login"
                  ? "Signing in..."
                  : "Submitting application..."
                : mode === "login"
                  ? "Sign in to agency portal"
                  : "Submit agency application"}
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

          <p className="signup-prompt">
            {mode === "login"
              ? "New to Visitour as an agency? "
              : "Already have an agency account? "}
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
              {mode === "login" ? "Register your agency" : "Sign in"}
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

      <aside className="story-panel agency-story-panel" aria-label="Agency tools">
        {slides.map((slide, index) => (
          <div
            aria-hidden="true"
            className={`story-image${index === activeSlide ? " is-active" : ""}`}
            key={slide.image}
            style={{ backgroundImage: `url("${slide.image}")` }}
          />
        ))}
        <div className="story-shade" />

        <div className="story-note" aria-label="Built for travel agencies">
          <span aria-hidden="true" className="story-note-dot" />
          <span>BUILT FOR TRAVEL AGENCIES</span>
        </div>

        <div
          aria-live="polite"
          className="story-caption"
          key={slides[activeSlide].value}
        >
          <p className="story-value">{slides[activeSlide].value}</p>
          <h2>
            {slides[activeSlide].title.split("\n").map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p className="story-description">
            {slides[activeSlide].description}
          </p>
          <div className="story-footer">
            <div className="slide-controls" aria-label="Choose an agency feature">
              {slides.map((slide, index) => (
                <button
                  aria-label={`Show ${slide.value.toLowerCase()}`}
                  aria-pressed={index === activeSlide}
                  className={`slide-dot${index === activeSlide ? " is-active" : ""}`}
                  key={slide.value}
                  onClick={() => setActiveSlide(index)}
                  type="button"
                />
              ))}
            </div>
            <button
              aria-label="Show next agency feature"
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
      </aside>
    </main>
  );
}
