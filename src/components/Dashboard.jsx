import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, LineChart, Line, CartesianGrid,
} from "recharts";
import { Wallet, TrendingDown, PiggyBank, Target, TrendingUp, Coins, Sparkles, AlertTriangle, CheckCircle2 } from "lucide-react";
import { monthKey, todayStr, monthLabel, fmt, fmtShort, detectAnomalies } from "../lib/finance";

function StatCard({ label, value, icon: Icon, tint }) {
  return (
    <div className="ft-card">
      <div className="ft-stat-label" style={{ color: tint }}>
        <Icon size={13} /> {label}
      </div>
      <div className="ft-stat-value">{fmt(value)}</div>
    </div>
  );
}

export default function Dashboard({ data }) {
  const currentMonth = monthKey(todayStr());
  const monthTx = data.transactions.filter((t) => monthKey(t.date) === currentMonth);

  const totals = { income: 0, expense: 0, savings: 0, sinking: 0 };
  monthTx.forEach((t) => { totals[t.type] += t.amount; });
  const net = totals.income - totals.expense - totals.savings - totals.sinking;

  const catTotals = {};
  monthTx.filter((t) => t.type !== "income").forEach((t) => {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  });
  const barData = Object.entries(catTotals).sort((a, b) => b[1] - a[1]).slice(0, 8)
    .map(([category, amount]) => ({ category, amount }));

  const months = [...new Set(data.transactions.map((t) => monthKey(t.date)))].sort().slice(-6);
  const trendData = months.map((mk) => {
    const tx = data.transactions.filter((t) => monthKey(t.date) === mk);
    const inc = tx.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
    const out = tx.filter((t) => t.type !== "income").reduce((s, t) => s + t.amount, 0);
    return { month: monthLabel(mk), Income: inc, Outflow: out };
  });

  const insights = detectAnomalies(data.transactions, currentMonth).slice(0, 4);

  return (
    <div>
      <div className="ft-grid ft-grid-4">
        <StatCard label="Income (this month)" value={totals.income} icon={Wallet} tint="var(--brass)" />
        <StatCard label="Expenses" value={totals.expense} icon={TrendingDown} tint="var(--copper)" />
        <StatCard label="Savings" value={totals.savings} icon={PiggyBank} tint="var(--teal)" />
        <StatCard label="Sinking Funds" value={totals.sinking} icon={Target} tint="var(--brass-dim)" />
      </div>

      <div className="ft-card" style={{ marginTop: 12 }}>
        <div className="ft-stat-label">Net this month</div>
        <div className="ft-stat-value" style={{ color: net >= 0 ? "var(--teal)" : "var(--copper)" }}>
          {net >= 0 ? "+" : ""}{fmt(net)}
        </div>
      </div>

      <div className="ft-section-title"><Coins size={15} /> Where it went this month</div>
      <div className="ft-card">
        {barData.length === 0 ? (
          <div className="ft-empty">No entries logged for {monthLabel(currentMonth)} yet.</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
              <XAxis dataKey="category" tick={{ fill: "var(--muted)", fontSize: 10 }} axisLine={{ stroke: "var(--line)" }} tickLine={false} interval={0} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fill: "var(--muted)", fontSize: 10 }} tickFormatter={fmtShort} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8, fontSize: 12 }} formatter={(v) => fmt(v)} />
              <Bar dataKey="amount" fill="var(--copper)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {trendData.length > 1 && (
        <>
          <div className="ft-section-title"><TrendingUp size={15} /> Trend, last {trendData.length} months</div>
          <div className="ft-card">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: "var(--muted)", fontSize: 10 }} axisLine={{ stroke: "var(--line)" }} tickLine={false} />
                <YAxis tick={{ fill: "var(--muted)", fontSize: 10 }} tickFormatter={fmtShort} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 8, fontSize: 12 }} formatter={(v) => fmt(v)} />
                <Line type="monotone" dataKey="Income" stroke="var(--brass)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="Outflow" stroke="var(--copper)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}

      <div className="ft-section-title"><Sparkles size={15} /> What the tracker has noticed</div>
      <div className="ft-card" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {insights.length === 0 ? (
          <div className="ft-empty">Log a couple more months and I'll start flagging unusual spending here.</div>
        ) : insights.map((ins, i) => (
          <div className="ft-insight" key={i}>
            {ins.type === "high" ? <AlertTriangle size={15} color="var(--copper)" style={{ flexShrink: 0, marginTop: 1 }} /> : <CheckCircle2 size={15} color="var(--teal)" style={{ flexShrink: 0, marginTop: 1 }} />}
            <span>
              <strong>{ins.cat}</strong> is {ins.type === "high" ? "running higher" : "running lower"} than usual this month —
              {" "}{fmt(ins.current)} vs. your average of {fmt(ins.mean)}.
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
