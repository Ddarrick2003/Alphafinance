import React, { useState } from "react";
import { BookOpen, Trash2 } from "lucide-react";
import { TYPE_META, fmt } from "../lib/finance";

export default function History({ data, onDelete }) {
  const [filter, setFilter] = useState("all");
  const sorted = [...data.transactions].sort((a, b) => b.date.localeCompare(a.date));
  const filtered = filter === "all" ? sorted : sorted.filter((t) => t.type === filter);

  return (
    <div>
      <div className="ft-section-title"><BookOpen size={15} /> Full ledger</div>
      <div className="ft-type-toggle">
        {["all", "income", "expense", "savings", "sinking"].map((f) => (
          <button key={f} className={`ft-type-btn ${filter === f ? "active" : ""}`} style={filter === f ? { background: "var(--brass)" } : {}} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : TYPE_META[f].label}
          </button>
        ))}
      </div>
      <div className="ft-card">
        {filtered.length === 0 ? (
          <div className="ft-empty">Nothing here yet.</div>
        ) : filtered.map((t) => (
          <div className="ft-row" key={t.id}>
            <div>
              <div className="ft-row-desc">{t.description}</div>
              <div className="ft-row-meta">{t.date} · {t.category}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="ft-row-amount" style={{ color: TYPE_META[t.type].color }}>
                {t.type === "income" ? "+" : "−"}{fmt(t.amount)}
              </span>
              <button className="ft-del" onClick={() => onDelete(t.id)}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
