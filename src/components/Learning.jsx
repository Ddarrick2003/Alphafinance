import React from "react";
import { Gauge } from "lucide-react";
import { ALL_CATEGORIES, categoryConfidence } from "../lib/finance";

function ConfidenceGauge({ value, size = 40 }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - value);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--line)" strokeWidth="4" />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--brass)" strokeWidth="4"
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" fontSize="10" fill="var(--ink)" fontFamily="var(--font-mono)">
        {Math.round(value * 100)}
      </text>
    </svg>
  );
}

export default function Learning({ data }) {
  const docCounts = ALL_CATEGORIES.map((c) => ({
    cat: c,
    count: data.classifier.docs[c]?.docCount || 0,
    conf: categoryConfidence(data.classifier, c),
  })).filter((c) => c.count > 0).sort((a, b) => b.count - a.count);

  const totalDocs = Object.values(data.classifier.docs).reduce((s, d) => s + d.docCount, 0);

  return (
    <div>
      <div className="ft-section-title"><Gauge size={15} /> How well the model knows you</div>
      <div className="ft-card">
        <p style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 14, lineHeight: 1.6 }}>
          Every entry you log trains the categorizer a little more. It's built entirely from your own
          {" "}{totalDocs} logged {totalDocs === 1 ? "entry" : "entries"} — no outside data. The dial fills up
          as it sees more examples for a category, roughly full after 8 entries.
        </p>
        {docCounts.length === 0 ? (
          <div className="ft-empty">Log a few entries and this will fill in.</div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {docCounts.map(({ cat, count, conf }) => (
              <div key={cat} className="ft-gauge-wrap">
                <ConfidenceGauge value={conf} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{cat}</div>
                  <div className="ft-row-meta">{count} trained example{count === 1 ? "" : "s"}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
