import type { ReactNode } from "react";
import { Link } from "react-router";
import { Check, KeyRound, ShieldCheck, Sparkles, Users } from "lucide-react";
import rbcLogo from "../../assets/rbc-logo.svg";
import ThemeToggle from "../ThemeToggle";

const highlights = [
  {
    icon: Users,
    title: "Role-aware directory",
    text: "See who has access, and why, at a glance.",
  },
  {
    icon: ShieldCheck,
    title: "Least-privilege guardrails",
    text: "Assign only the roles and permissions that fit.",
  },
  {
    icon: KeyRound,
    title: "Granular permissions",
    text: "Understand exactly what every role can do.",
  },
];

interface AuthShellProps {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  footer?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}

function AuthShell({
  eyebrow,
  title,
  subtitle,
  footer,
  wide = false,
  children,
}: AuthShellProps) {
  return (
    <div className="auth-page min-h-screen lg:grid lg:grid-cols-[1.06fr_0.94fr]">
      <aside className="auth-visual auth-aside hidden flex-col justify-between p-10 lg:flex xl:p-14">
        <Link
          to="/login"
          className="relative z-10 inline-flex w-fit items-center gap-3"
          aria-label="RBC Access sign in"
        >
          <span className="brand-mark">
            <img src={rbcLogo} alt="" />
          </span>
          <span>
            <span className="font-display block text-[1.65rem] leading-none">
              RBC <em className="font-normal italic">Access</em>
            </span>
            <span className="auth-muted mt-1.5 block text-[0.6rem] font-bold uppercase tracking-[0.26em]">
              Identity &amp; access
            </span>
          </span>
        </Link>

        <div className="auth-hero relative z-10 max-w-xl py-10">
          <span className="auth-pill">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Role-based access control
          </span>

          <h2 className="hero-title auth-hero-title mt-6 text-[3.4rem] leading-[0.98] xl:text-[4.1rem]">
            Every identity.
            <br />
            <em className="auth-accent-text font-normal italic">Perfectly</em>{" "}
            governed.
          </h2>

          <p className="auth-lead auth-muted mt-6 max-w-md text-[0.95rem] leading-relaxed">
            One considered workspace for users, roles, and permissions — keeping
            the right people connected to the right access.
          </p>

          <div className="auth-showcase auth-showcase-panel mt-9">
            <div className="flex items-center justify-between gap-3 px-1 pb-2">
              <span className="auth-muted text-[0.64rem] font-bold uppercase tracking-[0.18em]">
                Access posture
              </span>
              <span className="auth-pill">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                Protected
              </span>
            </div>

            <div>
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="auth-showcase-row">
                    <span className="auth-showcase-icon">
                      <Icon aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className="text-sm font-semibold"
                        style={{ color: "var(--t-auth-ink)" }}
                      >
                        {item.title}
                      </p>
                      <p className="auth-muted mt-0.5 text-xs">{item.text}</p>
                    </div>
                    <Check
                      className="auth-showcase-check"
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="auth-footnote auth-muted relative z-10 flex items-center justify-between gap-4 text-[0.72rem] font-medium">
          <span>Clarity by design · Security by role</span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "var(--t-auth-accent)" }}
              aria-hidden="true"
            />
            Secure workspace
          </span>
        </div>
      </aside>

      <main className="auth-main relative flex min-h-screen flex-col px-5 py-6 sm:px-8 lg:px-10 xl:px-16">
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/login"
            className="flex items-center gap-2.5 lg:hidden"
            aria-label="RBC Access sign in"
          >
            <span className="brand-mark">
              <img src={rbcLogo} alt="" />
            </span>
            <span className="font-display text-[1.4rem] leading-none text-ink">
              RBC <em className="font-normal italic">Access</em>
            </span>
          </Link>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>

        <div className="auth-card-wrap flex flex-1 items-center justify-center py-8 sm:py-10">
          <section
            className={`auth-card animate-rise ${
              wide ? "max-w-lg" : "max-w-md"
            }`}
          >
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="auth-card-title page-title mt-3 text-[2.15rem] leading-[1.05] sm:text-[2.6rem]">
              {title}
            </h1>
            <p className="auth-card-subtitle mt-2.5 text-sm leading-relaxed text-muted">
              {subtitle}
            </p>

            <div className="auth-card-body mt-7">{children}</div>

            {footer && (
              <div
                className="auth-card-footer mt-6 border-t pt-5 text-center text-sm text-muted"
                style={{ borderColor: "var(--t-line)" }}
              >
                {footer}
              </div>
            )}
          </section>
        </div>

        <p className="text-center text-[0.7rem] font-medium tracking-wide text-muted">
          © {new Date().getFullYear()} RBC Access · Identity &amp; access
          management
        </p>
      </main>
    </div>
  );
}

export default AuthShell;
