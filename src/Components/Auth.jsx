import React, { useState } from 'react';
import { auth } from '../firebaseConfig';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from 'firebase/auth';
import { LogIn, UserPlus, ShieldCheck } from 'lucide-react';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message.replace('Firebase:', ''));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] p-4">
  {/* Glassmorphic Card */}
  <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-2xl">
    
    {/* Icon & Header */}
    <div className="flex flex-col items-center mb-8">
      <div className="bg-emerald-500/20 p-4 rounded-2xl mb-4 border border-emerald-500/30">
        <ShieldCheck size={48} className="text-emerald-400" />
      </div>
      <h1 className="text-3xl font-bold text-white tracking-tight">
       WALLET <span className="text-emerald-400">FLOW</span>
      </h1>
      <p className="text-gray-400 mt-2 text-sm text-center">
        {isLogin ? "Welcome back! Please enter your details." : "Join us to manage your expenses."}
      </p>
    </div>

    {/* Form */}
    <form onSubmit={handleAuth} className="space-y-4">
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-400 ml-1 uppercase tracking-wider">Email Address</label>
        <input 
          type="email" 
          placeholder="abc@expense.com" 
          className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all placeholder:text-gray-600"
          onChange={(e) => setEmail(e.target.value)} 
          required 
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-gray-400 ml-1 uppercase tracking-wider">Password</label>
        <input 
          type="password" 
          placeholder="••••••••" 
          className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all placeholder:text-gray-600"
          onChange={(e) => setPassword(e.target.value)} 
          required 
        />
      </div>

      <button type="submit" className="w-full flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white p-4 rounded-2xl font-bold transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98] mt-4">
        {isLogin ? <LogIn size={20} /> : <UserPlus size={20} />}
        {isLogin ? 'Login Now' : 'Create Account'}
      </button>
    </form>

    {/* Error Message */}
    {error && (
      <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
        <p className="text-red-400 text-sm text-center font-medium">{error}</p>
      </div>
    )}

    {/* Toggle Link */}
    <p 
      className="mt-8 text-center text-gray-400 text-sm cursor-pointer hover:text-white transition-colors"
      onClick={() => setIsLogin(!isLogin)}
    >
      {isLogin ? (
        <span>New here? <span className="text-emerald-400 font-semibold underline decoration-emerald-400/30 underline-offset-4">Create an account</span></span>
      ) : (
        <span>Already have an account? <span className="text-emerald-400 font-semibold underline decoration-emerald-400/30 underline-offset-4">Login</span></span>
      )}
    </p>
  </div>
</div>
  )}

export default Auth;