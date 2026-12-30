import { useContext } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import rbcLogo from "../assets/rbc-logo.svg";
import AuthContext from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

const NotFound = () => {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const isAuthenticated = Boolean(auth?.isAuthenticated);
  const homePath = isAuthenticated ? "/dashboard" : "/login";

  return (
    <main className="relative isolate grid min-h-screen place-items-center overflow-hidden px-5 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{ background: "var(--t-primary)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full opacity-25 blur-3xl"
        style={{ background: "var(--t-accent)" }}
      />

      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <section className="animate-rise relative z-10 w-full max-w-2xl text-center">
        <Link
          to={homePath}
          className="inline-flex items-center gap-2.5"
          aria-label="RBC Access home"
        >
          <span className="brand-mark">
            <img src={rbcLogo} alt="" />
          </span>
          <span className="font-display text-[1.5rem] leading-none text-ink">
            RBC <em className="font-normal italic">Access</em>
          </span>
        </Link>

        <p
          className="text-gradient font-display mt-8 text-[7rem] leading-[0.8] sm:text-[9.5rem]"
          aria-hidden="true"
        >
          404
        </p>

        <p className="eyebrow mt-8 justify-center">Page not found</p>
        <h1 className="page-title mt-3 text-4xl leading-[1.05] sm:text-5xl">
          This page slipped{" "}
          <em className="font-normal italic text-primary">out of scope</em>.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
          The link may be outdated, or the page may have moved. Let&apos;s get
          you back to familiar ground.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to={homePath} className="btn btn-primary py-3">
            {isAuthenticated ? "Back to dashboard" : "Go to sign in"}
            <ArrowRight aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn btn-secondary py-3"
          >
            <ArrowLeft aria-hidden="true" />
            Go back
          </button>
        </div>
      </section>

      <p className="absolute bottom-5 left-0 right-0 text-center text-[0.7rem] text-muted">
        Error 404 · RBC Access
      </p>
    </main>
  );
};

export default NotFound;
