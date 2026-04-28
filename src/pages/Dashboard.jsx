import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import "./Dashboard.css";

const CATEGORY_META = {
  food:     { label: "Food",     icon: "🍽️", color: "#e8a030" },
  travel:   { label: "Travel",   icon: "✈️", color: "#60a5fa" },
  shopping: { label: "Shopping", icon: "🛍️", color: "#a78bfa" },
  bills:    { label: "Bills",    icon: "⚡", color: "#34d399" },
  health:   { label: "Health",   icon: "💊", color: "#f87171" },
  other:    { label: "Other",    icon: "📦", color: "#94a3b8" },
};

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const getSummary = async () => {
      try {
        setIsLoading(true);
        const res = await API.get("/expenses/summary/");
        setSummary(res.data);
        setError(null);
      } catch (error) {
        console.error("Failed to fetch summary:", error);
        setError("Unable to load dashboard data. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    getSummary();
  }, []);

  const formatCurrency = (amount) =>
    Number(amount).toLocaleString("en-IN", { maximumFractionDigits: 0 });

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  // Compute max category value for bar scaling
  const categoryEntries = summary
    ? Object.entries(summary.category_totals || {}).filter(([, v]) => v > 0)
    : [];
  const maxCat = categoryEntries.length
    ? Math.max(...categoryEntries.map(([, v]) => v))
    : 1;

  return (
    <div className="dashboard-container">
      <Navbar />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <div>
            <h1>Expense Summary</h1>
            <p>Overview of your financial records.</p>
          </div>
        </header>

        {isLoading && (
          <div className="loading-state">
            <div className="loading-spinner" />
            Loading your data...
          </div>
        )}
        {error && <div className="error-state">{error}</div>}

        {summary && !isLoading && (
          <>
            {/* METRIC CARDS */}
            <section className="metric-grid">
              <article className="metric-card">
                <span className="metric-label">Today</span>
                <span className="metric-value">₹{formatCurrency(summary.daily_total)}</span>
              </article>
              <article className="metric-card">
                <span className="metric-label">This Month</span>
                <span className="metric-value">₹{formatCurrency(summary.monthly_total)}</span>
              </article>
              <article className="metric-card">
                <span className="metric-label">This Year</span>
                <span className="metric-value">₹{formatCurrency(summary.yearly_total)}</span>
              </article>
              <article className="metric-card metric-card--highlight">
                <span className="metric-label">Overall</span>
                <span className="metric-value">₹{formatCurrency(summary.overall_total)}</span>
              </article>
            </section>

            {/* RECORDS STRIP */}
            <div className="records-strip">
              <span className="records-label">Total Records</span>
              <span className="records-value">{summary.total_count}</span>
            </div>

            {/* BOTTOM GRID */}
            <div className="bottom-grid">

              {/* CATEGORY BREAKDOWN */}
              <div className="card">
                <h2 className="card-title">By Category</h2>
                {categoryEntries.length === 0 ? (
                  <p className="empty-state">No expenses recorded yet.</p>
                ) : (
                  <div className="cat-list">
                    {categoryEntries
                      .sort(([, a], [, b]) => b - a)
                      .map(([key, value]) => {
                        const meta = CATEGORY_META[key] || CATEGORY_META.other;
                        const pct = maxCat > 0 ? (value / maxCat) * 100 : 0;
                        return (
                          <div className="cat-row" key={key}>
                            <span className="cat-icon">{meta.icon}</span>
                            <span className="cat-name">{meta.label}</span>
                            <div className="cat-bar-wrap">
                              <div
                                className="cat-bar-fill"
                                style={{ width: `${pct}%`, background: meta.color }}
                              />
                            </div>
                            <span className="cat-amount">₹{formatCurrency(value)}</span>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* RECENT TRANSACTIONS */}
              <div className="card">
                <h2 className="card-title">Recent Transactions</h2>
                {!summary.recent_expenses || summary.recent_expenses.length === 0 ? (
                  <p className="empty-state">No transactions yet.</p>
                ) : (
                  <div className="txn-list">
                    {summary.recent_expenses.map((exp) => {
                      const meta = CATEGORY_META[exp.category] || CATEGORY_META.other;
                      return (
                        <div className="txn-row" key={exp.id}>
                          <div className="txn-icon" style={{ background: `${meta.color}18` }}>
                            {meta.icon}
                          </div>
                          <div className="txn-info">
                            <span className="txn-name">{exp.title || exp.description || meta.label}</span>
                            <span className="txn-cat">{meta.label}</span>
                          </div>
                          <div className="txn-right">
                            <span className="txn-amount">-₹{formatCurrency(exp.amount)}</span>
                            <span className="txn-date">{formatDate(exp.date)}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default Dashboard;