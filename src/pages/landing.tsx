import { Link } from 'wouter';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  MessageCircle, Sparkles, ChevronRight, Check, Activity, Layers, Play
} from 'lucide-react';
import { SiTelegram } from 'react-icons/si';
import AnimatedGradientBackground from '@/components/ui/animated-gradient-background';
import { HeroScene } from '@/components/3d/hero-scene';

const gradientColors = [
  '#F8FAFC',
  '#EFF6FF',
  '#DBEAFE',
  '#BFDBFE',
  '#93C5FD',
  '#60A5FA',
  '#3B82F6',
];
const gradientStops = [15, 30, 45, 60, 75, 90, 100];

export function LandingPage() {
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -100]);

  return (
    <div className="min-h-[100dvh] bg-white text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-hidden relative">
      <AnimatedGradientBackground 
        gradientColors={gradientColors}
        gradientStops={gradientStops}
        startingGap={100}
        Breathing={true}
        animationSpeed={0.015}
        breathingRange={3}
        containerClassName="fixed inset-0 opacity-40 z-0 pointer-events-none"
      />
      
      <header className="fixed top-0 inset-x-0 z-50 bg-white/70 backdrop-blur-xl border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group" data-testid="link-logo">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-105 transition-transform duration-300">
              <MessageCircle size={18} strokeWidth={2.5} />
            </div>
            <span className="font-extrabold text-xl tracking-tight">relay<span className="text-blue-600">.</span></span>
          </Link>
          <nav className="flex items-center gap-6">
            <Link href="/inbox" className="hidden sm:block text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors" data-testid="link-nav-inbox">
              Open Inbox
            </Link>
            <Link href="/inbox" className="text-sm font-bold bg-slate-900 text-white px-5 py-2.5 rounded-full hover:bg-blue-600 transition-colors shadow-md hover:shadow-blue-500/25 flex items-center gap-2" data-testid="link-nav-cta">
              <SiTelegram size={14} /> Connect Bot
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 pt-32 pb-24">
        {/* Hero Section */}
        <section className="relative max-w-7xl mx-auto px-6 py-20 md:py-32 flex flex-col items-center text-center">
          <HeroScene />
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative z-10 max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50/80 backdrop-blur-sm text-blue-700 font-semibold text-sm mb-8 border border-blue-100 shadow-sm">
              <Sparkles size={16} className="text-blue-500" />
              <span>Support infrastructure for the modern creator</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold tracking-tighter mb-8 leading-[1.05]">
              Support that feels <br className="hidden md:block" />
              like <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-300">light.</span>
            </h1>
            
            <p className="text-lg md:text-xl text-slate-500 mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
              Fast, weightless plumbing that just works. Connect your Telegram bot in two minutes and answer your community from a beautifully focused inbox. No helpdesk bloat.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/inbox" className="w-full sm:w-auto text-base font-bold bg-blue-600 text-white px-8 py-4 rounded-full hover:bg-blue-500 transition-all shadow-xl shadow-blue-500/30 flex items-center justify-center gap-2 group" data-testid="link-hero-cta">
                Plug in for free
                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <a href="#pricing" className="w-full sm:w-auto text-base font-bold bg-white/80 backdrop-blur-sm text-slate-700 px-8 py-4 rounded-full border border-slate-200 hover:bg-slate-50 transition-all flex items-center justify-center" data-testid="link-hero-pricing">
                See premium features
              </a>
            </div>
          </motion.div>
        </section>

        {/* Features Section */}
        <section className="relative z-10 py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              {[
                { title: 'Zero Setup', desc: 'Paste your Bot API token and you are instantly live. No domains, no webhooks, no friction.', icon: Play },
                { title: 'Always in Sync', desc: 'Every Telegram message drops into your inbox in real-time. Keep the conversation moving.', icon: Activity },
                { title: 'Rich Threading', desc: 'Keep track of every user history in a beautifully focused UI, so no context is ever lost.', icon: Layers }
              ].map((feature, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.5, delay: idx * 0.15 }}
                  className="p-8 rounded-3xl bg-white/60 backdrop-blur-md border border-slate-200/60 shadow-xl shadow-blue-900/5 hover:bg-white transition-colors"
                >
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 flex items-center justify-center rounded-2xl mb-6">
                    <feature.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="relative z-10 py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6">Start for free. Stay for power.</h2>
              <p className="text-lg text-slate-500 font-medium leading-relaxed">The core relay is always free. When you're ready to completely brand the experience, upgrade to premium.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="rounded-3xl border border-slate-200 bg-white/80 backdrop-blur-md p-8 md:p-10 shadow-sm"
              >
                <h3 className="text-2xl font-bold mb-2">Core Relay</h3>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-5xl font-extrabold text-slate-900">$0</span>
                  <span className="text-slate-500 font-medium">/ forever</span>
                </div>
                <ul className="space-y-5 mb-10 text-sm md:text-base font-medium text-slate-700">
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> Unlimited incoming messages</li>
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> 1 connected Telegram bot</li>
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> Real-time instant sync</li>
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> Web operator console</li>
                </ul>
                <Link href="/inbox" className="block w-full py-4 rounded-full border-2 border-slate-200 bg-transparent text-center font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors" data-testid="link-free-tier">
                  Open Free Inbox
                </Link>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                className="rounded-3xl border border-blue-200 bg-white p-8 md:p-10 shadow-2xl shadow-blue-500/15 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6">
                  <div className="bg-blue-100 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                    <Sparkles size={12} /> Premium
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-2 text-blue-900">Brand Experience</h3>
                <div className="flex items-baseline gap-1 mb-8">
                  <span className="text-5xl font-extrabold text-blue-600">$12</span>
                  <span className="text-slate-500 font-medium">/ month</span>
                </div>
                <ul className="space-y-5 mb-10 text-sm md:text-base font-medium text-slate-700">
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> Custom animated welcome flows</li>
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> Rich media support (GIFs, Video)</li>
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> White-label bot identity</li>
                  <li className="flex items-center gap-3"><Check size={20} className="text-blue-500" /> Multiple bot connections</li>
                </ul>
                <Link href="/inbox" className="block w-full py-4 rounded-full bg-blue-600 text-center font-bold text-white hover:bg-blue-500 transition-colors shadow-lg shadow-blue-500/25" data-testid="link-premium-tier">
                  Unlock Premium
                </Link>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-slate-200/60 bg-white/50 backdrop-blur-md py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm font-medium text-slate-500">
          <div className="flex items-center gap-2">
            <MessageCircle size={16} className="text-slate-400" />
            <span>© {new Date().getFullYear()} Relay Support Network.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
