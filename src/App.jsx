import React, { useState, useEffect, useCallback } from "react";
import { Coins, Gauge, Plus, Target, Sparkles, BookOpen, LogOut } from "lucide-react";
import { supabase, loadUserData, saveUserData } from "./lib/supabaseClient";
import { defaultData, uid, trainClassifier } from "./lib/finance";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import AddEntry from "./components/AddEntry";
import Goals from "./components/Goals";
import Learning from "./components/Learning";
import History from "./components/History";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = checking, null = signed out
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState("dashboard");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session) setData(null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    (async () => {
      try {
        const existing = await loadUserData(session.user.id);
        if (existing) setData(existing);
        else {
          const fresh = defaultData();
          setData(fresh);
          await saveUserData(session.user.id, fresh);
        }
      } catch (e) {
        setError("Couldn't load your data: " + e.message);
        setData(defaultData());
      }
    })();
  }, [session?.user?.id]);

  const persist = useCallback(async (next) => {
    setData(next);
    try {
      await saveUserData(session.user.id, next);
      setError(null);
    } catch (e) {
      setError("Couldn't save your last change: " + e.message);
    }
  }, [session]);

  const addTransaction = (entry) => {
    const next = JSON.parse(JSON.stringify(data));
    next.transactions.push({ id: uid(), ...entry });
    trainClassifier(next.classifier, entry.description, entry.category);
    persist(next);
  };

  const deleteTransaction = (id) => {
    const next = JSON.parse(JSON.stringify(data));
    next.transactions = next.transactions.filter((t) => t.id !== id);
    persist(next);
  };

  const setTarget = (category, target) => {
    const next = JSON.parse(JSON.stringify(data));
    next.targets[category] = target;
    persist(next);
  };

  const resetAll = async () => {
    if (!window.confirm("This clears every entry and everything the model has learned. Continue?")) return;
    await persist(defaultData());
  };

  if (session === undefined) {
    return <div className="ft-root ft-scan" style={{ alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <div style={{ color: "var(--muted)", fontFamily: "var(--font-mono)", fontSize: 13 }}>Checking your session…</div>
    </div>;
  }

  if (!session) return <Auth />;

  if (!data) {
    return <div className="ft-root ft-scan" style={{ alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
      <div style={{ color: "var(--muted)", fontFamily: "var(--font-mono)", fontSize: 13 }}>Loading your ledger…</div>
    </div>;
  }

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: Gauge },
    { id: "add", label: "Add Entry", icon: Plus },
    { id: "goals", label: "Goals & Funds", icon: Target },
    { id: "learning", label: "Learning", icon: Sparkles },
    { id: "history", label: "Ledger", icon: BookOpen },
  ];

  return (
    <div className="ft-root ft-scan">
      <div className="ft-header">
        <div>
          <div className="ft-title">
            <span className="stamp"><Coins size={16} /></span>
            Every Last Coin
          </div>
          <div className="ft-sub">{session.user.email}</div>
        </div>
        <button className="ft-btn ghost" onClick={() => supabase.auth.signOut()}>
          <LogOut size={14} /> Sign out
        </button>
      </div>

      <div className="ft-tabs">
        {tabs.map((t) => (
          <button key={t.id} className={`ft-tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      <div className="ft-body">
        {error && <div className="ft-error-banner">{error}</div>}
        {tab === "dashboard" && <Dashboard data={data} />}
        {tab === "add" && <AddEntry data={data} onAdd={addTransaction} />}
        {tab === "goals" && <Goals data={data} onSetTarget={setTarget} />}
        {tab === "learning" && <Learning data={data} />}
        {tab === "history" && <History data={data} onDelete={deleteTransaction} />}
      </div>

      <div className="ft-footer-reset">
        <button onClick={resetAll}>Clear all data</button>
      </div>
    </div>
  );
}
