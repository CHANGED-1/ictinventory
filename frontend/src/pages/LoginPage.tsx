import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tag, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/Button";
import { Input, Label } from "../components/ui/Field";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      navigate("/");
    } catch {
      setError("Incorrect username or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-paper-50">
      {/* Left: brand panel — ledger-page motif */}
      <div className="hidden lg:flex flex-col justify-between bg-ink-900 text-paper-100 p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent, transparent 27px, #D9B978 28px)",
          }}
        />
        <div className="flex items-center gap-2.5 relative">
          <span className="grid place-items-center h-9 w-9 rounded-md bg-brass-500 text-ink-950">
            <Tag size={18} strokeWidth={2.5} />
          </span>
          <span className="font-display font-semibold text-white">ICT Asset Registry</span>
        </div>

        <div className="relative">
          <p className="font-display text-3xl leading-tight text-white max-w-md">
            Every laptop, router and license — tracked from procurement to disposal.
          </p>
          <p className="mt-4 text-ink-300 max-w-sm text-sm leading-relaxed">
            One record per asset, one tag per record, and a permanent history of who
            had it, where it went, and what it cost to keep running.
          </p>
        </div>

        <div className="relative flex items-center gap-6 text-ink-300 text-xs font-mono">
          <span>PROCUREMENT</span>
          <span className="h-px w-6 bg-ink-700" />
          <span>ASSIGNMENT</span>
          <span className="h-px w-6 bg-ink-700" />
          <span>DISPOSAL</span>
        </div>
      </div>

      {/* Right: login form */}
      <div className="flex items-center justify-center p-8">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <span className="grid place-items-center h-9 w-9 rounded-md bg-ink-900 text-brass-300">
              <Tag size={18} strokeWidth={2.5} />
            </span>
            <span className="font-display font-semibold text-ink-900">ICT Asset Registry</span>
          </div>

          <h1 className="font-display text-2xl font-semibold text-ink-900 mb-1">Sign in</h1>
          <p className="text-sm text-ink-500 mb-6">Use your ICT-issued account credentials.</p>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg bg-status-bad-bg text-status-bad text-sm px-3 py-2.5">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <div className="mb-4">
            <Label required>Username</Label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
              required
              placeholder="e.g. ictadmin"
            />
          </div>

          <div className="mb-6">
            <Label required>Password</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••••"
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
