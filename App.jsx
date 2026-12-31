import { useMemo, useState } from "react";
import {
  Wallet, Plus, Trash2, Pencil, X, TrendingDown, CalendarDays,
  Utensils, Car, ShoppingBag, Receipt, GraduationCap, Film, MoreHorizontal,
  Search, Download, IndianRupee, ArrowDownRight
} from "lucide-react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip
} from "recharts";

const STORAGE_KEY = "daily-expense-tracker-v1";
const categories = [
  { name: "Food", icon: Utensils, color: "#e99b65" },
  { name: "Travel", icon: Car, color: "#7198d5" },
  { name: "Shopping", icon: ShoppingBag, color: "#b18bd5" },
  { name: "Bills", icon: Receipt, color: "#6fb8a2" },
  { name: "Education", icon: GraduationCap, color: "#d4ad58" },
  { name: "Entertainment", icon: Film, color: "#d47f9c" },
  { name: "Other", icon: MoreHorizontal, color: "#9299a6" }
];
const money = (n) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2
}).format(Number(n) || 0);
const today = () => new Date().toISOString().slice(0, 10);
const monthKey = (d) => d.slice(0, 7);
const readExpenses = () => {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch { return []; }
};

export default function App() {
  const [expenses, setExpenses] = useState(readExpenses);
  const [budget, setBudget] = useState(() => Number(localStorage.getItem("daily-expense-budget") || 15000));
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filter, setFilter] = useState("month");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ title: "", amount: "", category: "Food", date: today(), note: "" });

  const saveExpenses = (next) => {
    setExpenses(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };
  const currentMonth = today().slice(0, 7);
  const monthExpenses = useMemo(() => expenses.filter(e => monthKey(e.date) === currentMonth), [expenses, currentMonth]);
  const todayExpenses = useMemo(() => expenses.filter(e => e.date === today()), [expenses]);
  const monthTotal = monthExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const todayTotal = todayExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const remaining = Math.max(0, budget - monthTotal);
  const filtered = useMemo(() => {
    let list = filter === "today" ? todayExpenses : filter === "month" ? monthExpenses : expenses;
    const q = search.trim().toLowerCase();
    if (q) list = list.filter(e => `${e.title} ${e.category} ${e.note}`.toLowerCase().includes(q));
    return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  }, [expenses, filter, search, monthExpenses, todayExpenses]);
  const chartData = categories.map(c => ({
    name: c.name, value: monthExpenses.filter(e => e.category === c.name).reduce((s, e) => s + Number(e.amount), 0),
    color: c.color
  })).filter(x => x.value > 0);
  const percent = budget > 0 ? Math.min(100, monthTotal / budget * 100) : 0;

  const openAdd = () => {
    setEditing(null);
    setForm({ title: "", amount: "", category: "Food", date: today(), note: "" });
    setShowForm(true);
  };
  const openEdit = (expense) => {
    setEditing(expense.id);
    setForm({ title: expense.title, amount: String(expense.amount), category: expense.category, date: expense.date, note: expense.note || "" });
    setShowForm(true);
  };
  const submit = (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.title.trim() || !Number.isFinite(amount) || amount <= 0 || !form.date) return;
    if (editing) {
      saveExpenses(expenses.map(e => e.id === editing ? { ...e, ...form, amount } : e));
    } else {
      saveExpenses([...expenses, { ...form, amount, id: crypto.randomUUID(), createdAt: Date.now() }]);
    }
    setShowForm(false);
  };
  const remove = (id) => {
    if (window.confirm("Delete this expense?")) saveExpenses(expenses.filter(e => e.id !== id));
  };
  const updateBudget = () => {
    const value = window.prompt("Set your monthly budget (₹):", String(budget));
    if (value === null) return;
    const n = Number(value);
    if (Number.isFinite(n) && n >= 0) {
      setBudget(n);
      localStorage.setItem("daily-expense-budget", String(n));
    } else window.alert("Please enter a valid amount.");
  };
  const exportCSV = () => {
    const rows = [["Date", "Title", "Category", "Amount", "Note"], ...expenses.map(e => [e.date, e.title, e.category, e.amount, e.note || ""])];
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "my-expenses.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Wallet size={20}/></span><span>penny<span className="brand-light">wise</span></span></a>
      <div className="top-actions"><span className="today-label"><CalendarDays size={15}/>{new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span><button className="primary small" onClick={openAdd}><Plus size={17}/> Add expense</button></div>
    </header>

    <main>
      <section className="welcome">
        <div><p className="eyebrow">YOUR MONEY, IN FOCUS</p><h1>Good spending starts<br className="mobile-break"/> with <span>awareness.</span></h1><p className="subtext">A clear picture of where your money goes, one day at a time.</p></div>
      </section>

      <section className="summary-grid">
        <article className="stat-card main-stat"><div className="stat-top"><span>This month's spending</span><span className="stat-icon"><TrendingDown size={18}/></span></div><strong>{money(monthTotal)}</strong><small>{monthExpenses.length} transaction{monthExpenses.length === 1 ? "" : "s"} this month</small></article>
        <article className="stat-card"><div className="stat-top"><span>Spent today</span><span className="stat-icon peach"><ArrowDownRight size={18}/></span></div><strong>{money(todayTotal)}</strong><small>{todayExpenses.length} transaction{todayExpenses.length === 1 ? "" : "s"} today</small></article>
        <article className="stat-card"><div className="stat-top"><span>Budget remaining</span><button className="text-button" onClick={updateBudget}>Edit budget</button></div><strong>{money(remaining)}</strong><div className="progress"><span style={{ width: `${percent}%` }}/></div><small>{money(monthTotal)} of {money(budget)} monthly budget</small></article>
      </section>

      <section className="content-grid">
        <article className="panel transactions-panel">
          <div className="panel-heading"><div><p className="eyebrow">YOUR ACTIVITY</p><h2>Expenses</h2></div><button className="icon-button" title="Export CSV" onClick={exportCSV}><Download size={18}/></button></div>
          <div className="filters"><div className="tabs"><button className={filter === "today" ? "active" : ""} onClick={() => setFilter("today")}>Today</button><button className={filter === "month" ? "active" : ""} onClick={() => setFilter("month")}>This month</button><button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>All</button></div><label className="search"><Search size={16}/><input placeholder="Search expenses" value={search} onChange={e => setSearch(e.target.value)}/></label></div>
          <div className="expense-list">
            {filtered.length === 0 ? <div className="empty"><span className="empty-icon"><Wallet size={23}/></span><b>No expenses found</b><p>Add your first expense to get started.</p><button className="primary" onClick={openAdd}><Plus size={16}/> Add expense</button></div> :
              filtered.map(e => {
                const cat = categories.find(c => c.name === e.category) || categories[6]; const Icon = cat.icon;
                return <div className="expense-row" key={e.id}><span className="category-icon" style={{ background: `${cat.color}20`, color: cat.color }}><Icon size={19}/></span><div className="expense-info"><b>{e.title}</b><span>{e.category} · {new Date(`${e.date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>{e.note && <small>{e.note}</small>}</div><strong className="expense-amount">−{money(e.amount)}</strong><div className="row-actions"><button title="Edit" onClick={() => openEdit(e)}><Pencil size={15}/></button><button title="Delete" onClick={() => remove(e.id)}><Trash2 size={15}/></button></div></div>;
              })}
          </div>
        </article>

        <aside className="panel insights-panel"><div className="panel-heading"><div><p className="eyebrow">AT A GLANCE</p><h2>Spending mix</h2></div></div>
          {chartData.length ? <><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={chartData} dataKey="value" nameKey="name" innerRadius={57} outerRadius={83} paddingAngle={3} stroke="none">{chartData.map((entry, i) => <Cell key={i} fill={entry.color}/>)}</Pie><Tooltip formatter={v => money(v)} /></PieChart></ResponsiveContainer><div className="chart-center"><b>{money(monthTotal)}</b><span>This month</span></div></div><div className="legend">{chartData.sort((a,b) => b.value-a.value).map(item => <div className="legend-row" key={item.name}><span><i style={{ background: item.color }}/>{item.name}</span><b>{money(item.value)}</b></div>)}</div></> : <div className="chart-empty"><span><TrendingDown size={22}/></span><b>Your spending mix will appear here</b><p>Add expenses to see category-wise insights.</p></div>}
          <div className="tip"><span>✦</span><p><b>A small habit, a big difference.</b><br/>Record each purchase while it's fresh. Your future self will thank you.</p></div>
        </aside>
      </section>
      <footer>Made for mindful spending <span>·</span> Your data stays in this browser</footer>
    </main>

    {showForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}><section className="modal"><div className="modal-head"><div><p className="eyebrow">{editing ? "UPDATE TRANSACTION" : "NEW TRANSACTION"}</p><h2>{editing ? "Edit expense" : "Add an expense"}</h2></div><button className="icon-button" onClick={() => setShowForm(false)}><X size={19}/></button></div><form onSubmit={submit}><label>What did you spend on?<input autoFocus required maxLength="70" placeholder="e.g. Lunch with friends" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}/></label><div className="form-two"><label>Amount (₹)<input required type="number" min="0.01" step="0.01" inputMode="decimal" placeholder="0.00" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/></label><label>Date<input required type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/></label></div><label>Category<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.map(c => <option key={c.name}>{c.name}</option>)}</select></label><label>Note <span className="optional">(optional)</span><input maxLength="120" placeholder="Add a little detail" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })}/></label><button className="primary submit" type="submit">{editing ? "Save changes" : "Save expense"}</button></form></section></div>}
  </div>;
}