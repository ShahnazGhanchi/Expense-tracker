import React from 'react';
import Auth from "./Components/Auth"; 
import DashBoard from './Components/DashBoard';

import { useAuth } from "./hooks/UseAuth"; 
import './App.css';
import './index.css';
function App() {
  const { user, loading } = useAuth();
  console.log("Current Auth State:", { user, loading });

  if (loading) {
    return <div className="loading-screen">Ninja is loading... 🥷</div>;
  }

  return (
    <div className="App App bg-zinc-950 p-10 text-white font-bold">
      {user ? <DashBoard user={user} /> : <Auth />}
    </div>
  );
}

export default App;