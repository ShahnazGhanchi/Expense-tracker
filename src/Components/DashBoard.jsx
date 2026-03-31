import React, { useState, useEffect, useRef } from 'react';
import { auth, db } from '../firebaseConfig.js';
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { LogOut, PlusCircle, Trash2, ArrowUpCircle, ArrowDownCircle, Wallet, History, LayoutDashboard } from 'lucide-react';
import gsap from 'gsap';
// import { div } from 'framer-motion/client';

const Dashboard = ({ user }) => {
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({ title: '', amount: '', type: 'expense' });
  const dashboardRef = useRef(null);

  // 1. GSAP Animation for Entrance
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".animate-card", {
        opacity: 0,
        y: 40,
        stagger: 0.15,
        duration: 1,
        ease: "power4.out"
      });
    }, dashboardRef);
    return () => ctx.revert();
  }, []);

  // 2. Firestore Real-time Listener
  useEffect(() => {
  if (!user?.uid) return; //check user

  const q = query(
    collection(db, "transactions"), 
    where("uid", "==", user.uid)
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => {
      const firebaseData = doc.data();
      return {
        ...firebaseData,
        id: doc.id,
       
        date: firebaseData.date || { seconds: Date.now() / 1000 } 
      };
    });
    setTransactions(data);
  }, (error) => {
    console.error("Firestore Error:", error); // Error check karne ke liye
  });

  return () => unsubscribe();
}, [user.uid]);
  // 3. Totals Calculation
  const totals = transactions.reduce((acc, curr) => {
    if (curr.type === 'income') acc.income += curr.amount;
    else acc.expense += curr.amount;
    return acc;
  }, { income: 0, expense: 0 });

  const balance = totals.income - totals.expense;

  const handleAdd = async (e) => {
    e.preventDefault();
    console.log("Adding transaction for UID:", user.uid);
    if (!form.amount || !form.title) return;
    try{
    await addDoc(collection(db, "transactions"), {
      ...form,
      amount: parseFloat(form.amount),
      uid: user.uid,
      date: serverTimestamp()
    });
    setForm({ title: '', amount: '', type: 'expense' });
  }catch (error) {
    console.error("Error saving:", error);
  }
};

  return (
   <div ref={dashboardRef} className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
  {/* Navbar */}
  <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-slate-200 px-4 sm:px-6 py-4">
    <div className="max-w-6xl mx-auto flex justify-between items-center">
      <div className="flex items-center gap-2 font-bold text-xl text-emerald-400">
        <LayoutDashboard size={28} />
        <div className="flex flex-col">
          <span className="font-bold text-lg sm:text-2xl leading-none">Wallet Flow</span>
          <p className="text-[10px] sm:text-xs font-semibold text-black mt-1 uppercase tracking-tighter">
            "Smooth finances, smarter savings."
          </p>
        </div>
      </div>
      <button
        onClick={() => auth.signOut()}
        className="flex items-center gap-2 text-emerald-400 hover:text-red-500 transition-colors font-medium text-sm sm:text-base"
      >
        <LogOut size={20} /> <span className="hidden sm:inline">Logout</span>
      </button>
    </div>
  </nav>

  <main className="max-w-6xl mx-auto p-4 sm:p-6 space-y-8">
    {/* Summary Cards Section */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="animate-card p-6 sm:p-8 rounded-[2rem] bg-emerald-400 text-emerald-950 shadow-2xl shadow-emerald-200/50">
        <div className="flex justify-between items-start mb-4">
          <p className="text-emerald-900/60 font-medium uppercase tracking-wider text-xs">Total Balance</p>
          <Wallet className="opacity-40" size={24} />
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">${balance.toLocaleString()}</h2>
        <div className="mt-4 text-[10px] bg-white/10 w-fit px-3 py-1 rounded-full border border-white/20">
          Personal Vault 🔒
        </div>
      </div>

      <div className="animate-card bg-white p-6 sm:p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
          <p className="text-emerald-400 font-medium uppercase tracking-wider text-xs">Total Income</p>
          <ArrowUpCircle className="text-emerald-500" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-emerald-400 tracking-tight">${totals.income.toLocaleString()}</h2>
      </div>

      <div className="animate-card bg-white p-6 sm:p-8 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
          <p className="text-emerald-400 font-medium uppercase tracking-wider text-xs">Total Expenses</p>
          <ArrowDownCircle className="text-emerald-400" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-emerald-400 tracking-tight">${totals.expense.toLocaleString()}</h2>
      </div>
    </div>

    {/* Main Grid: Form + History */}
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
      
      {/* 1. Add Transaction Form */}
      <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-[2rem] shadow-sm border border-slate-100 h-fit lg:sticky lg:top-24">
        <h3 className="text-emerald-400 font-bold mb-6 flex items-center gap-2">
          <PlusCircle size={20} /> Add New Entry
        </h3>
        <form onSubmit={handleAdd} className="space-y-5">
          <div>
            <label className="text-[10px] font-bold text-emerald-400 uppercase mb-2 block tracking-widest">Transaction Title</label>
            <input
              className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-400 transition-all border border-transparent"
              placeholder="e.g. Monthly Salary"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold text-emerald-400 uppercase mb-2 block tracking-widest">Amount</label>
              <input
                type="number"
                className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-400 font-mono"
                placeholder="0.00"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-emerald-400 uppercase mb-2 block tracking-widest">Type</label>
              <select
                className="w-full p-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer text-sm"
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value })}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
          </div>
          <button className="w-full bg-emerald-400 text-black p-4 rounded-2xl font-bold transition-all shadow-lg active:scale-95 hover:scale-[1.02] focus:ring-2 focus:ring-emerald-300 outline-none">
          Save Transaction
           </button>
        </form>
      </div>

      {/* 2. History List */}
      <div className="lg:col-span-3">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-emerald-400 font-bold flex items-center gap-2">
            <History  size={20} /> History
          </h3>
          <span className="text-[10px] font-bold text-emerald-400 bg-slate-100 px-3 py-1 rounded-full">
            {transactions.length} Records
          </span>
        </div>

        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          {transactions.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200">
              <p className="text-slate-400 text-sm">No transactions found. Start tracking! 🚀</p>
            </div>
          ) : (
            transactions.sort((a, b) => b.date - a.date).map((t) => (
              <div key={t.id} className="group flex justify-between items-center bg-white p-4 sm:p-5 rounded-2xl border border-slate-100 hover:border-emerald-200 hover:shadow-xl transition-all">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {t.type === 'income' ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 capitalize text-sm sm:text-base">{t.title}</p>
                    <p className="text-[10px] text-slate-400">Recent Entry</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 sm:gap-6">
                  <span className={`text-base sm:text-lg font-bold ${t.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toLocaleString()}
                  </span>
                  <button
                    onClick={() => deleteDoc(doc(db, "transactions", t.id))}
                    className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
       {/* main grid close */}
      </div>      
  </main>
</div>
); 
};
export default Dashboard;