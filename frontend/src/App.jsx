import { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";

const text = (v, fallback = "Not disclosed") =>
  typeof v === "string" && v.trim() ? v : fallback;

function JobCard({ job, index }) {
  const match = text(job.match, "unrated").toLowerCase();
  const tone = ["strong", "partial", "weak"].includes(match)
    ? match
    : "unrated";
  let host = "";
  let link = "";
  try {
    const url = new URL(job.url);
    if (url.protocol === "https:") {
      link = url.href;
      host = url.hostname.replace(/^www\./, "");
    }
  } catch {
    /* no valid link */
  }

  return (
    <article className="job-card" style={{ animationDelay: `${index * 80}ms` }}>
      <div className="job-top">
        <div className="company-mark">
          {text(job.company, "?").slice(0, 2).toUpperCase()}
        </div>
        <span className={`match ${tone}`}>
          {tone === "unrated" ? "Unrated" : `${tone} match`}
        </span>
      </div>
      <p className="company">{text(job.company)}</p>
      <h3>{text(job.title, "Untitled role")}</h3>
      <div className="meta">
        <span>⌖ {text(job.location)}</span>
        <span>{text(job.experience)}</span>
      </div>
      <div className="insight">
        <strong>Why it fits</strong>
        <p>{text(job.reason)}</p>
      </div>
      <div className="insight">
        <strong>Skills to explore</strong>
        <p>{text(job.gaps, "Not disclosed")}</p>
      </div>
      <div className="job-footer">
        <div>
          <small>{text(job.posted, "Posting date unknown")}</small>
          {host && <small>{host}</small>}
        </div>
        {link ? (
          <a
            className="apply"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
          >
            View role ↗
          </a>
        ) : (
          <span className="unavailable">Link unavailable</span>
        )}
      </div>
    </article>
  );
}

export default function App() {
  const [profile, setProfile] = useState("");
  const [query, setQuery] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function search(e) {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://127.0.0.1:8000/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: profile.trim(), query: query.trim() }),
      });
      const result = await res.json();
      if (res.status === 429)
        throw new Error(
          "Groq is taking a breather. Your free limit will reset; please try again later.",
        );
      if (!res.ok)
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : "Unable to complete the search.",
        );
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const jobs = data?.jobs || [];
  const suggestions = [
    "Java backend in Bengaluru",
    "Fintech engineering",
    "Remote full-stack roles",
  ];

  return (
    <>
      <nav className="nav">
        <div className="nav-inner">
          <a className="brand" href="#home">
            <span className="brand-mark">
              H<span>✦</span>
            </span>
            HireScout<span className="ai">AI</span>
          </a>
          <div className="nav-right">
            <a href="#search">Explore jobs</a>
            <span className="live">
              <i /> Web search
            </span>
          </div>
        </div>
      </nav>

      <main id="home" className="page">
        <section className="hero">
          <div className="orb orb-one" />
          <div className="orb orb-two" />
          <div className="hero-content">
            <span className="pill">✦ YOUR AI CAREER COMPANION</span>
            <h1>
              Your next move.
              <br />
              <span>Made clearer.</span>
            </h1>
            <p>
              Discover opportunities matched to your experience, backed by live
              web search. A little less scrolling. A lot more clarity.
            </p>
            <a className="hero-cta" href="#search">
              Find my opportunities <span>↓</span>
            </a>
            <div className="hero-proofs">
              <span>Live research</span>
              <span>Skill matching</span>
              <span>Direct job links</span>
            </div>
          </div>
        </section>

        <section id="search" className="workspace">
          <aside className="search-panel">
            <span className="kicker">01 / YOUR PROFILE</span>
            <h2>Let's find your fit.</h2>
            <p className="muted">Tell us a little about your career.</p>
            <form onSubmit={search}>
              <label htmlFor="profile">Skills and experience</label>
              <textarea
                id="profile"
                required
                maxLength={2000}
                value={profile}
                onChange={(e) => setProfile(e.target.value)}
                placeholder="Java, Spring Boot, React, 4.6 years of experience…"
              />
              <label htmlFor="query">Role or location</label>
              <input
                id="query"
                required
                maxLength={300}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Java developer in Bengaluru"
              />
              <div className="suggestions">
                {suggestions.map((s) => (
                  <button type="button" key={s} onClick={() => setQuery(s)}>
                    {s} ↗
                  </button>
                ))}
              </div>
              <button className="search-button" disabled={loading}>
                {loading ? "Finding opportunities…" : "Explore matching jobs"}
                <span>{loading ? "•••" : "→"}</span>
              </button>
            </form>
            <p className="privacy">
              ◈ Your API key stays server-side. Avoid entering personal contact
              details.
            </p>
          </aside>

          <section className="results" aria-busy={loading}>
            <div className="results-head">
              <div>
                <span className="kicker">02 / DISCOVER</span>
                <h2>Curated opportunities.</h2>
              </div>
              {data && (
                <span className="result-count">{jobs.length} matches</span>
              )}
            </div>
            {loading && (
              <div className="loading" role="status">
                <span className="spinner" /> Researching the web and matching
                your skills…
              </div>
            )}
            {error && (
              <div className="error" role="alert">
                <strong>Search paused</strong>
                <p>{error}</p>
              </div>
            )}
            {!data && !loading && !error && (
              <div className="empty">
                <div className="empty-symbol">✦</div>
                <h3>Great opportunities start with a search.</h3>
                <p>
                  Tell us your skills and what you're looking for. We'll handle
                  the research.
                </p>
              </div>
            )}
            {loading && !data && (
              <div className="job-grid">
                {[0, 1, 2, 3].map((i) => (
                  <div className="skeleton" key={i}>
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                ))}
              </div>
            )}
            <div className="job-grid">
              {jobs.map((job, index) => (
                <JobCard
                  key={`${job.company}-${index}`}
                  job={job}
                  index={index}
                />
              ))}
            </div>
            {data?.fallback && (
              <div className="fallback">
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  skipHtml
                  disallowedElements={["img"]}
                >
                  {data.fallback}
                </Markdown>
              </div>
            )}
            {data && !jobs.length && !data.fallback && (
              <div className="empty">
                <h3>No recent matches found.</h3>
                <p>Try a broader role or another location.</p>
              </div>
            )}
            {data && (
              <p className="disclaimer">
                AI-generated suggestions. Verify the original vacancy before
                applying.
              </p>
            )}
          </section>
        </section>
        <footer>
          <strong>HireScout AI</strong>
          <span>Built with React · FastAPI · Groq</span>
        </footer>
      </main>
    </>
  );
}
