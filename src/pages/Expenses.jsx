import { useEffect, useState, useCallback } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import "./Expenses.css";

function Expenses() {
    const [expenses, setExpenses] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);

    // 1. NEW: Filter State
    const [filters, setFilters] = useState({
        category: "",
        date: ""
    });

    const [form, setForm] = useState({
        title: "",
        amount: "",
        category: "",
        note: "",
    });

    // 2. UPDATED: Fetch function now uses query parameters
    const getExpenses = useCallback(async () => {
        try {
            setIsFetching(true);
            
            // Build the query string based on active filters
            const params = new URLSearchParams();
            if (filters.category) params.append("category", filters.category);
            if (filters.date) params.append("date", filters.date);
            
            const queryString = params.toString() ? `?${params.toString()}` : "";

            const res = await API.get(`/expenses/${queryString}`);
            setExpenses(res.data);
        } catch (error) {
            console.error("Failed to fetch expenses:", error);
        } finally {
            setIsFetching(false);
        }
    }, [filters]); // Re-run when filters change

    // 3. UPDATED: useEffect now triggers whenever filters change
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        getExpenses();
    }, [getExpenses]);

    // Form Handlers
    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    
    const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
    
    const clearFilters = () => setFilters({ category: "", date: "" });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (editingId) {
                await API.put(`/expenses/${editingId}/`, form);
                setEditingId(null);
            } else {
                await API.post("/expenses/", form);
            }
            setForm({ title: "", amount: "", category: "", note: "" });
            await getExpenses();
        } catch (error) {
            alert("An error occurred while saving the expense.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (expense) => {
        setEditingId(expense.id);
        setForm({
            title: expense.title,
            amount: expense.amount,
            category: expense.category,
            note: expense.note || "",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this expense?")) return;
        try {
            await API.delete(`/expenses/${id}/`);
            await getExpenses();
        } catch (error) {
            alert("Failed to delete expense.");
            console.error(error);
        }
    };

    const formatCurrency = (amount) => Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 });

    return (
        <div className="expenses-container">
            <Navbar />

            <main className="expenses-content">
                <header className="expenses-header mobile-only">
                    <h1>Manage Expenses</h1>
                </header>

                <div className="expenses-layout">
                    {/* Left Column: Data Entry Form */}
                    <aside className="expense-form-section">
                        <div className="expense-form-card">
                            <h2>{editingId ? "Edit Expense" : "Add New Expense"}</h2>
                            
                            <form onSubmit={handleSubmit} className="expense-form">
                                {/* ... (Keep your existing form inputs here) ... */}
                                <div className="input-group">
                                    <label htmlFor="title">Title</label>
                                    <input id="title" name="title" type="text" placeholder="e.g., Team Lunch" value={form.title} onChange={handleChange} required />
                                </div>

                                <div className="input-group">
                                    <label htmlFor="amount">Amount (₹)</label>
                                    <input id="amount" name="amount" type="number" step="0.01" placeholder="0.00" value={form.amount} onChange={handleChange} required />
                                </div>

                                <div className="input-group">
                                    <label htmlFor="category">Category</label>
                                    <select id="category" name="category" value={form.category} onChange={handleChange} required>
                                        <option value="" disabled>Select a category</option>
                                        <option value="food">Food</option>
                                        <option value="travel">Travel</option>
                                        <option value="shopping">Shopping</option>
                                        <option value="bills">Bills</option>
                                        <option value="health">Health</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div className="input-group">
                                    <label htmlFor="note">Notes (Optional)</label>
                                    <textarea id="note" name="note" placeholder="Additional details..." value={form.note} onChange={handleChange} rows="2"></textarea>
                                </div>

                                <button type="submit" className="submit-btn" disabled={isLoading}>
                                    {isLoading ? "Saving..." : (editingId ? "Update Expense" : "Add Expense")}
                                </button>
                                
                                {editingId && (
                                    <button type="button" className="cancel-btn" onClick={() => { setEditingId(null); setForm({ title: "", amount: "", category: "", note: "" }); }}>Cancel Edit</button>
                                )}
                            </form>
                        </div>
                    </aside>

                    {/* Right Column: Expense List & Filters */}
                    <section className="expense-list-section">
                        <div className="list-header-row">
                            <h2 className="desktop-only">Transaction History</h2>
                            
                            {/* 4. NEW: Filter Bar UI */}
                            <div className="filter-bar">
                                <select 
                                    name="category" 
                                    value={filters.category} 
                                    onChange={handleFilterChange}
                                    className="filter-input"
                                >
                                    <option value="">All Categories</option>
                                    <option value="food">Food</option>
                                    <option value="travel">Travel</option>
                                    <option value="shopping">Shopping</option>
                                    <option value="bills">Bills</option>
                                    <option value="health">Health</option>
                                    <option value="other">Other</option>
                                </select>
                                
                                <input 
                                    type="date" 
                                    name="date" 
                                    value={filters.date} 
                                    onChange={handleFilterChange}
                                    className="filter-input"
                                />

                                {(filters.category || filters.date) && (
                                    <button onClick={clearFilters} className="clear-filter-btn">
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>
                        
                        {/* List rendering (Unchanged) */}
                        {isFetching ? (
                            <div className="loading-state">Loading expenses...</div>
                        ) : expenses.length === 0 ? (
                            <div className="empty-state">
                                {filters.category || filters.date 
                                    ? "No expenses match these filters." 
                                    : "No expenses recorded yet."}
                            </div>
                        ) : (
                            <div className="expense-list">
                                {expenses.map((expense) => (
                                    <article key={expense.id} className="expense-card">
                                        <div className="expense-details">
                                            <div className="expense-header-row">
                                                <h3 className="expense-title">{expense.title}</h3>
                                                <span className="expense-amount">₹{formatCurrency(expense.amount)}</span>
                                            </div>
                                            <div className="expense-meta">
                                                <span className="expense-category">{expense.category}</span>
                                                <span className="expense-date">{expense.date}</span>
                                            </div>
                                            {expense.note && <p className="expense-note">{expense.note}</p>}
                                        </div>
                                        <div className="expense-actions">
                                            <button className="action-btn edit-btn" onClick={() => handleEdit(expense)}>Edit</button>
                                            <button className="action-btn delete-btn" onClick={() => handleDelete(expense.id)}>Delete</button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}

export default Expenses;