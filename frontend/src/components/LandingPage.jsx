import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Brain, Activity, ArrowRight } from 'lucide-react';

const LandingPage = ({ onStart }) => {
  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-neonBlue/10 rounded-full blur-[100px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-neonPurple/10 rounded-full blur-[100px]"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="z-10 text-center"
      >
        <div className="flex justify-center mb-6">
          <div className="p-3 bg-white/5 rounded-2xl border border-white/10 shadow-2xl">
            <Shield size={40} className="text-neonBlue" />
          </div>
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter">
          SENTINEL<span className="bg-gradient-to-r from-neonBlue to-neonPurple bg-clip-text text-transparent">AI</span>
        </h1>
        
        <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Next-generation AI interview platform. It analyzes your emotions, voice, and responses in real-time to provide accurate results.
        </p>

        <button 
          onClick={onStart}
          className="group relative px-10 py-4 bg-white text-black font-bold rounded-2xl hover:scale-105 transition-all flex items-center gap-3 mx-auto"
        >
          Start AI Session <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </motion.div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 w-full max-w-5xl z-10">
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
          <Brain className="text-neonBlue mb-3" />
          <h3 className="font-bold text-lg">Face Analytics</h3>
          <p className="text-sm text-gray-500">Detects 7 core emotions with 98% accuracy.</p>
        </div>
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
          <Activity className="text-neonPurple mb-3" />
          <h3 className="font-bold text-lg">Stress Detection</h3>
          <p className="text-sm text-gray-500">Monitors micro-expressions and vocal tremors.</p>
        </div>
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-md">
          <Shield className="text-green-400 mb-3" />
          <h3 className="font-bold text-lg">Secure & Private</h3>
          <p className="text-sm text-gray-500">Enterprise-grade encryption for all sessions.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;