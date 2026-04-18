import React from 'react';
import { 
  Plus, 
  Layers, 
  BrainCircuit, 
  ShieldAlert, 
  Activity, 
  TrendingUp, 
  Clock, 
  Zap, 
  ArrowRight,
  ShieldCheck,
  Cpu,
  Globe
} from 'lucide-react';
import { motion } from 'motion/react';

interface LandingPageProps {
  onLogin: () => void;
}

export function LandingPage({ onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-slate-950 w-8 h-8 rounded-lg flex items-center justify-center">
              <Layers className="text-white w-5 h-5" />
            </div>
            <span className="font-display font-extrabold text-xl tracking-tight">OmniReserve</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#problem" className="text-sm font-bold text-slate-500 hover:text-slate-950 transition-colors uppercase tracking-widest text-[10px]">The Challenge</a>
            <a href="#solution" className="text-sm font-bold text-slate-500 hover:text-slate-950 transition-colors uppercase tracking-widest text-[10px]">The Solution</a>
            <a href="#features" className="text-sm font-bold text-slate-500 hover:text-slate-950 transition-colors uppercase tracking-widest text-[10px]">Features</a>
            <button 
              onClick={onLogin}
              className="px-5 py-2 bg-slate-950 text-white rounded-full text-xs font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-950/20"
            >
              Access Platform
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="z-10"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 mb-6 font-display">
              <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">Optimized Allocation Engine</span>
            </div>
            <h1 className="text-8xl font-display font-extrabold text-slate-950 leading-[0.85] mb-8 tracking-tighter">
              Dynamic <br /> 
              <span className="text-blue-600 italic">Resource</span> <br /> 
              Intelligence.
            </h1>
            <p className="text-xl text-slate-500 max-w-lg leading-relaxed mb-10 font-medium">
              Eliminate inefficiency in high-stakes environments. OmniReserve uses weighted priority scoring and AI conflict resolution to allocate resources when seconds matter.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={onLogin}
                className="px-8 py-4 bg-slate-950 text-white rounded-2xl font-bold flex items-center justify-center gap-3 group hover:bg-slate-800 transition-all shadow-xl shadow-slate-950/20"
              >
                Log In to Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <a href="#problem" className="px-8 py-4 border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all text-center">
                Explore The Problems
              </a>
            </div>

            <div className="mt-12 flex items-center gap-8 grayscale opacity-50">
              <div className="flex items-center gap-2"><Globe className="w-5 h-5" /><span className="text-xs font-bold uppercase tracking-widest">Global Access</span></div>
              <div className="flex items-center gap-2"><Cpu className="w-5 h-5" /><span className="text-xs font-bold uppercase tracking-widest">Distributed IO</span></div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <div className="relative aspect-square rounded-[48px] bg-slate-950 overflow-hidden shadow-3xl border border-slate-800 p-10 group">
                {/* Decorative Dashboard Elements - High Density */}
                <div className="flex flex-col h-full gap-6 opacity-60 group-hover:opacity-100 transition-opacity duration-700">
                   <div className="h-14 w-full bg-slate-900 border border-slate-800 rounded-2xl flex items-center px-6 justify-between shrink-0">
                      <div className="flex gap-2">
                         <div className="w-3 h-3 rounded-full bg-red-500/40" />
                         <div className="w-3 h-3 rounded-full bg-amber-500/40" />
                         <div className="w-3 h-3 rounded-full bg-emerald-500/40" />
                      </div>
                      <div className="h-4 w-32 bg-slate-800 rounded-full" />
                   </div>
                   
                   <div className="flex-1 grid grid-cols-2 gap-6">
                      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden">
                         <div className="h-4 w-12 bg-blue-600/20 rounded mb-6" />
                         <div className="space-y-3">
                            {[1,2,3,4].map(i => <div key={i} className="h-2 w-full bg-slate-800 rounded-full" />)}
                         </div>
                         <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-blue-600/10 to-transparent" />
                      </div>
                      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col justify-between">
                         <div className="flex justify-between">
                            <div className="h-8 w-8 bg-blue-600/20 rounded-xl" />
                            <div className="h-4 w-8 bg-emerald-500/20 rounded-full" />
                         </div>
                         <div className="h-12 w-full bg-slate-800/50 rounded-2xl border border-slate-800 border-dashed" />
                      </div>
                      <div className="col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-6 relative">
                         <div className="flex gap-1 items-end h-full">
                            {[30, 60, 45, 90, 70, 85, 40, 55, 75, 50].map((h, i) => (
                               <div key={i} className="flex-1 bg-slate-800/50 rounded-t-md relative">
                                  <div className="absolute bottom-0 left-0 w-full bg-blue-500/80 rounded-t-md" style={{ height: `${h}%` }} />
                               </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>
                
                {/* Floating Elements for Depth */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-600 blur-[140px] opacity-20 pointer-events-none" />
                
                <motion.div 
                  animate={{ y: [0, -12, 0], rotate: [0, 2, 0] }} 
                  transition={{ repeat: Infinity, duration: 5 }}
                  className="absolute -top-6 -right-6 w-44 h-44 bg-white shadow-3xl rounded-[32px] p-6 border border-slate-100 flex flex-col justify-between z-20"
                >
                  <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center">
                    <Zap className="text-blue-600 w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Efficiency Node</p>
                    <p className="text-2xl font-black text-slate-950 tracking-tighter">98.4%</p>
                  </div>
                </motion.div>
             </div>
          </motion.div>
        </div>
      </section>

      {/* Problem Context */}
      <section id="problem" className="py-32 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto text-center mb-20">
          <h2 className="text-xs font-bold text-blue-600 uppercase tracking-[0.3em] mb-4">The Challenge</h2>
          <h3 className="text-5xl font-display font-extrabold text-slate-950 mb-6 tracking-tight">Standard Systems are Broken.</h3>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto font-medium leading-relaxed">
            First-come-first-serve is a dangerous logic in critical infrastructure. We solve the four core failures of static allocation.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <ProblemCard 
            title="Static Logic"
            desc="Traditional calendars don't react to real-time status changes."
            icon={Clock}
          />
          <ProblemCard 
            title="Zero Prioritization"
            desc="Minor tasks should not block life-saving emergency resources."
            icon={ShieldAlert}
          />
          <ProblemCard 
            title="Conflict Blindness"
            desc="Overlaps are detected too late, causing operational chaos."
            icon={TrendingUp}
          />
          <ProblemCard 
            title="Data Waste"
            desc="Systems collect data points but never use them for optimization."
            icon={Activity}
          />
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-32 px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-[10px] font-black text-blue-600 uppercase tracking-[0.4em]">The Engine Pillars</h2>
            <h3 className="text-5xl font-display font-extrabold text-slate-950 tracking-tight">Systemic Intelligence.</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 md:grid-rows-2 gap-6 h-[800px] md:h-[600px]">
             {/* Feature 1: Large Bento */}
             <div className="md:col-span-2 md:row-span-1 bg-slate-950 rounded-[32px] p-8 relative overflow-hidden group">
                <div className="relative z-10">
                   <Zap className="text-blue-400 w-10 h-10 mb-6" />
                   <h4 className="text-3xl font-display font-bold text-white mb-4">WPS-v4 Allocation</h4>
                   <p className="text-slate-400 max-w-md font-medium leading-relaxed">
                      Our Weighted Priority Scoring engine evaluates urgency, role importance, and displacement history in real-time to make the most efficient decision.
                   </p>
                </div>
                <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:opacity-40 transition-opacity">
                   <Activity className="text-blue-500 w-32 h-32" />
                </div>
             </div>

             {/* Feature 2: Small Bento */}
             <div className="bg-blue-600 rounded-[32px] p-8 text-white relative overflow-hidden flex flex-col justify-end group">
                <BrainCircuit className="absolute top-8 left-8 w-12 h-12 text-blue-200 opacity-50 group-hover:rotate-12 transition-transform" />
                <h4 className="text-2xl font-display font-bold mb-2">OmniPulse AI</h4>
                <p className="text-blue-100 text-sm font-medium">Native LLM integration for tactical rescheduling suggestions.</p>
             </div>

             {/* Feature 3: Small Bento */}
             <div className="bg-slate-50 border border-slate-100 rounded-[32px] p-8 flex flex-col justify-between group hover:bg-white transition-all hover:shadow-xl">
                <Globe className="text-emerald-500 w-10 h-10" />
                <div>
                   <h4 className="text-2xl font-display font-bold mb-2">Global Scale</h4>
                   <p className="text-slate-500 text-sm font-medium leading-relaxed">Instantly manage resources across multiple locations in a single interface.</p>
                </div>
             </div>

             {/* Feature 4: Large Bento */}
             <div className="md:col-span-2 bg-slate-100 rounded-[32px] p-8 flex flex-col md:flex-row gap-8 items-center group overflow-hidden">
                <div className="flex-1">
                   <h4 className="text-3xl font-display font-bold text-slate-950 mb-4 tracking-tight">Real-time Telemetry</h4>
                   <p className="text-slate-500 font-medium leading-relaxed">
                      Every allocation is broadcasted across the control plane with sub-20ms latency. Instant feedback for all participants.
                   </p>
                </div>
                <div className="w-full md:w-1/2 flex gap-2">
                   {[1,2,3,4].map(i => (
                     <div key={i} className="flex-1 bg-white rounded-2xl h-32 border border-slate-200 flex flex-col items-center justify-center gap-2 group-hover:translate-y-[-10px] transition-transform" style={{ transitionDelay: `${i*100}ms` }}>
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <div className="h-2 w-8 bg-slate-100 rounded" />
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Footer / CTA */}
      <section className="py-20 px-6 bg-slate-950 text-white text-center">
        <div className="max-w-3xl mx-auto">
          <Layers className="w-12 h-12 text-blue-500 mx-auto mb-8" />
          <h3 className="text-4xl font-display font-bold mb-6">Ready to Optimize Your Infrastructure?</h3>
          <p className="text-slate-400 text-lg mb-12">
            Join the elite healthcare and research institutions using OmniReserve to manage complex resource environments.
          </p>
          <button 
            onClick={onLogin}
            className="px-10 py-5 bg-blue-600 rounded-2xl font-bold text-xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/20 active:scale-95"
          >
            Deploy OmniReserve Now
          </button>
          
          <div className="mt-20 pt-10 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-6 px-6">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest text-left">© 2026 OmniReserve Systems Inc.</p>
            <div className="flex gap-8 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              <a href="#" className="hover:text-white transition-colors">Documentation</a>
              <a href="#" className="hover:text-white transition-colors">Support</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ProblemCard({ title, desc, icon: Icon }: any) {
  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-xl font-bold text-slate-950 mb-3">{title}</h4>
      <p className="text-sm text-slate-500 leading-relaxed font-medium">{desc}</p>
    </div>
  );
}

function SolutionFeature({ title, desc, icon: Icon }: any) {
  return (
    <div className="flex gap-6">
      <div className="w-14 h-14 rounded-2xl bg-slate-950 text-blue-400 flex items-center justify-center shrink-0 shadow-lg">
        <Icon className="w-7 h-7" />
      </div>
      <div>
        <h4 className="text-xl font-bold text-slate-950 mb-2">{title}</h4>
        <p className="text-slate-500 font-medium leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}
