import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Copy, Eye, EyeOff, Lightbulb, Loader2, RefreshCw, ShieldQuestion } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { StrengthMeter } from "@/components/StrengthMeter";
import { CheckList } from "@/components/CheckList";
import { DashboardStats } from "@/components/DashboardStats";
import { analyzePassword, generateStrongPassword, type AnalysisResult } from "@/utils/passwordAnalysis";
import { addEntry, hashPassword, isReused } from "@/services/historyService";

export const Route = createFileRoute("/analyzer")({
  head: () => ({
    meta: [
      { title: "Password Analyzer — Score, Entropy & Crack Time" },
      {
        name: "description",
        content:
          "Enter a password to get a 0-100 strength score, security checklist, entropy in bits, crack-time estimate and improvement suggestions.",
      },
      { property: "og:title", content: "Password Analyzer" },
      {
        property: "og:description",
        content: "Score, entropy, crack time and improvement suggestions for any password.",
      },
    ],
  }),
  component: AnalyzerPage,
});

function AnalyzerPage() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [copied, setCopied] = useState(false);
const [serverMessage, setServerMessage] = useState("");

  const analyze = async () => {
  if (!password) return;

  setLoading(true);

  try {
    const hash = await hashPassword(password);
    const reused = isReused(hash);

    const analysis = analyzePassword(password, reused);

    setResult(analysis);

    addEntry({
      hash,
      score: analysis.score,
      strength: analysis.label,
      unique: !reused,
    });

    const response = await fetch("http://localhost:5000/api/password/check", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        password,
      }),
    });

    const data = await response.json();

    setServerMessage(data.message);
  } catch (error) {
    console.error(error);
    setServerMessage("❌ Backend connection failed");
  } finally {
    setLoading(false);
  }
};

  const generate = () => {
    const pw = generateStrongPassword();
    setPassword(pw);
    setVisible(true);
    setResult(null);
  };

  const copy = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
      <header className="text-center">
        <h1 className="text-3xl font-bold sm:text-4xl">
          Password <span className="gradient-text">Analyzer</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
          Everything is computed locally. Only a SHA-256 hash is stored to detect reuse.
        </p>
      </header>

      <GlassCard strong className="fade-up mt-10">
        <label htmlFor="password" className="text-sm font-medium">
          Enter Password
        </label>
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border border-input bg-secondary/40 px-3 py-2 focus-within:border-ring">
          <input
            id="password"
            type={visible ? "text" : "password"}
            value={password}
        onChange={(e) => {
  setPassword(e.target.value);
  setResult(null);
  setServerMessage("");
}}
            onKeyDown={(e) => {
              if (e.key === "Enter") void analyze();
            }}
            autoComplete="new-password"
            placeholder="Type or paste a password…"
            className="min-w-0 bg-transparent px-1 py-2 font-mono text-base outline-none placeholder:text-muted-foreground"
          />
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={copy}
              aria-label="Copy password"
              className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Copy className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setVisible((v) => !v)}
              aria-label={visible ? "Hide password" : "Show password"}
              className="grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {copied && <p className="mt-2 text-xs text-[color:var(--success)]">Copied to clipboard</p>}
{serverMessage && (
  <p className="mt-2 text-sm font-semibold text-primary">
    {serverMessage}
  </p>
)}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => void analyze()}
            disabled={!password || loading}
            className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm btn-primary"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Analyze
          </button>
          <button
            type="button"
            onClick={generate}
            className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm btn-ghost"
          >
            <RefreshCw className="h-4 w-4" />
            Generate Strong Password
          </button>
        </div>
      </GlassCard>

      {result ? (
        <div className="fade-up mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <GlassCard className="lg:col-span-3">
            <StrengthMeter score={result.score} label={result.label} />

            <div className="mt-7">
              <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Security checks
              </h2>
              <div className="mt-3">
                <CheckList checks={result.checks} />
              </div>
            </div>
          </GlassCard>

          <div className="space-y-6 lg:col-span-2">
            <GlassCard>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    Entropy
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold">
                    {result.entropy}
                    <span className="ml-1 text-sm text-muted-foreground">bits</span>
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    Time to crack
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-[color:var(--accent)]">
                    {result.crackTime}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Assumes an offline attack at 10 billion guesses per second against a fast hash.
              </p>
            </GlassCard>

            <GlassCard>
              <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                <Lightbulb className="h-4 w-4" /> Suggestions
              </h2>
              <ul className="mt-3 space-y-2.5">
                {result.suggestions.map((s) => (
                  <li key={s} className="flex gap-2.5 text-sm text-muted-foreground">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </GlassCard>
          </div>
        </div>
      ) : (
        <GlassCard className="mt-6 text-center text-sm text-muted-foreground">
          <ShieldQuestion className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-3">Enter a password and run the analysis to see your report.</p>
        </GlassCard>
      )}

      <div className="mt-12">
        <DashboardStats />
      </div>
    </div>
  );
}
