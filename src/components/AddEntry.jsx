import React, { useState, useEffect, useMemo } from "react";
import { Plus, Sparkles } from "lucide-react";
import { ALL_CATEGORIES, CATEGORY_INDEX, TYPE_META, todayStr, predictCategory } from "../lib/finance";

export default function AddEntry({ data, onAdd }) {
  const [type, setType] = useState("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(todayStr());
  const [suggestion, setSuggestion] = useState(null);
  const [manualOverride, setManualOverride] = useState(false);

  const categoriesForType = useMemo(
    () => ALL_CATEGORIES.filter((c) => CATEGORY_INDEX[c].type === type),
    [type]
  );

  useEffect(() => {
    if (!categoriesForType.includes(category)) setCategory(categoriesForType[0]);
    // eslint-disable-next-line
  }, [type]);

  useEffect(() => {
    if (description.trim().length < 3 || manualOverride) { setSuggestion(null); return; }
    const pred = predictCategory(data.classifier, description);
    if (pred && CATEGORY_INDEX[pred.cat]?.type === type && pred.cat !== category) {
      setSuggestion(pred.cat);
    } else {
      setSuggestion(null);
    }
  }, [description, type]); // eslint-disable-line

  const submit = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !description.trim()) return;
    onAdd({ type, amount: amt, category, description: description.trim(), date });
    setAmount(""); setDescription(""); setSuggestion(null); setManualOverride(false);
  };

  const typeOrder = ["income", "expense", "savings", "sinking"];

  return (
    <div>
      <div className="ft-section-title"><Plus size={15} /> Log a new entry</div>
      <div className="ft-card">
        <div className="ft-type-toggle">
          {typeOrder.map((t) => {
            const meta = TYPE_META[t];
            const Icon = meta.icon;
            return (
              <button
                key={t} className={`ft-type-btn ${type === t ? "active" : ""}`}
                style={type === t ? { background: meta.color } : {}}
                onClick={() => setType(t)}
              >
                <Icon size={13} /> {meta.label}
              </button>
            );
          })}
        </div>

        <div className="ft-grid ft-grid-2">
          <div className="ft-field">
            <label className="ft-label">Amount (KSh)</label>
            <input className="ft-input" type="number" min="0" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div className="ft-field">
            <label className="ft-label">Date</label>
            <input className="ft-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>

        <div className="ft-field">
          <label className="ft-label">Description</label>
          <input className="ft-input" placeholder="e.g. Naivas groceries, KPLC bill, Uber to town" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        {suggestion && (
          <div className="ft-suggestion" onClick={() => { setCategory(suggestion); setManualOverride(true); }}>
            <Sparkles size={13} color="var(--brass)" />
            Based on your past entries, this looks like <strong>{suggestion}</strong>. Tap to use it.
          </div>
        )}

        <div className="ft-field">
          <label className="ft-label">Category</label>
          <select className="ft-select" value={category} onChange={(e) => { setCategory(e.target.value); setManualOverride(true); }}>
            {categoriesForType.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <button className="ft-btn" onClick={submit}><Plus size={14} /> Add entry</button>
      </div>
    </div>
  );
}
