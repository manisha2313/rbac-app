import { ExternalLink, ShieldAlert, ShieldCheck } from "lucide-react";
import PageHeader from "../components/ui/PageHeader";

function Test() {
  // A STRING, like what would come from a database or API
  const value = '<b>hi</b><img src="x" onerror="alert(1)">';
  const user = {
    name: "John Doe",
    website: "https://example.com",
  };

  return (
    <div>
      <PageHeader
        eyebrow="Security lab"
        title={
          <>
            Output, <em className="font-normal italic text-primary">encoded</em>
          </>
        }
        description="A quick check that untrusted values are rendered as text, not interpreted as markup."
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="app-card animate-rise p-5 sm:p-6">
          <span className="icon-tile tone-success">
            <ShieldCheck aria-hidden="true" />
          </span>
          <h2 className="section-title mt-4 text-2xl">Safe (plain text)</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            React escapes values interpolated into JSX, so the markup stays
            visible as harmless text.
          </p>

          <h3 className="field-label mt-5">Rendered value</h3>
          <div className="soft-box px-4 py-3 text-sm text-ink">{value}</div>

          <a
            href={user.website}
            className="btn btn-secondary btn-sm mt-5"
            target="_blank"
            rel="noreferrer"
          >
            My website
            <ExternalLink aria-hidden="true" />
          </a>
        </section>

        <section className="app-card animate-rise p-5 sm:p-6">
          <span className="icon-tile tone-danger">
            <ShieldAlert aria-hidden="true" />
          </span>
          <h2 className="section-title mt-4 text-2xl">
            Dangerous (raw HTML)
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            dangerouslySetInnerHTML injects raw markup directly into the page.
          </p>

          <h3 className="field-label mt-5">Rendered value</h3>
          <div
            className="soft-box px-4 py-3 text-sm text-ink"
            dangerouslySetInnerHTML={{ __html: value }}
          />
        </section>
      </div>
    </div>
  );
}

export default Test;
