import React, { useState } from "react";
import { Coins } from "lucide-react";
import { supabase } from "../lib/supabaseClient";

export default function Auth() {
  const [mode, setMode] = useState("signin"); // signin | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setStatus({ type: "ok", msg: "Account created. Check your email if confirmation is required, then sign in." });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Something went wrong." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ft-root ft-scan" style={{ alignItems: "center", justifyContent: "center", minHeight: 480 }}>
      <div style={{ width: 320, padding: 24 }}>
        <div className="ft-title" style={{ justifyContent: "center", marginBottom: 4 }}>
          <span className="stamp"><Coins size={16} /></span>
          Every Last Coin
        </div>
        <div className="ft-sub" style={{ textAlign: "center", marginBottom: 20 }}>sign in to your ledger</div>

        <form onSubmit={submit} className="ft-card">
          <div className="ft-field">
            <label className="ft-label">Email</label>
            <input className="ft-input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="ft-field">
            <label className="ft-label">Password</label>
            <input className="ft-input" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          {status && (
            <div className={status.type === "error" ? "ft-error-banner" : "ft-suggestion"} style={{ cursor: "default" }}>
              {status.msg}
            </div>
          )}
          <button className="ft-btn" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center" }}>
            {loading ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: 14 }}>
          <button
            className="ft-btn ghost"
            onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setStatus(null); }}
            style={{ background: "none" }}
          >
            {mode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}
          </button>
        </div>
      </div>
    </div>
  );
}
