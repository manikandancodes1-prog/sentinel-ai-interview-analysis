import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';

function App() {
  const [isStarted, setIsStarted] = useState(false);

  return (
    <div className="bg-[#050505] min-h-screen font-sans selection:bg-neonBlue/30">
      {!isStarted ? (
        <LandingPage onStart={() => setIsStarted(true)} />
      ) : (
        <Dashboard />
      )}
    </div>
  );
}

export default App;