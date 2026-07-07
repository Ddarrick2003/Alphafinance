import React from "react";
import { Target } from "lucide-react";
import { GROUPS, ALL_CATEGORIES, CATEGORY_INDEX, fmt } from "../lib/finance";

export default function Goals({ data, onSetTarget }) {
  const currentByCarrying = {};
  data.transactions.forEach((t) => {
    if (["savings", "sinking"].includes(t.type)) currentByCarrying[t.category] = (currentByCarrying[t.category] || 0) + t.amount;
  });

  const groupsToShow = ["savingsLong", "savingsMid", "savingsShort", "sinking"];

  return (
    <div>
      {groupsToShow.map((gk) => {
        const g = GROUPS[gk];
        return (
          <div key={gk}>
            <div className="ft-section-title"><Target size={15} /> {g.label}</div>
            <div className="ft-card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {g.categories.map((cat) => {
                const current = currentByCarrying[cat] || 0;
                const target = data.targets[cat] || 0;
                const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
                return (
                  <div key={cat}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{cat}</span>
                      <span className="ft-row-meta">{fmt(current)}{target > 0 ? ` / ${fmt(target)}` : ""}</span>
                    </div>
                    <div className="ft-progress-track">
                      <div className="ft-progress-fill" style={{ width: `${target > 0 ? pct : 0}%`, background: "var(--teal)" }} />
                    </div>
                    <div style={{ marginTop: 6, display: "flex", gap: 6, alignItems: "center" }}>
                      <span className="ft-row-meta">Target:</span>
                      <input
                        className="ft-input" type="number" min="0" style={{ maxWidth: 140, padding: "5px 8px", fontSize: 12 }}
                        placeholder="Set a goal"
                        defaultValue={target || ""}
                        onBlur={(e) => onSetTarget(cat, parseFloat(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
