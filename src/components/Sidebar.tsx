'use client';

import React from 'react';
import {
  Clock,
  FileBarChart2,
  Settings,
  MessageSquareQuote,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Sun,
  Moon
} from 'lucide-react';
import { PageView, UserProfile } from '../types';
import BrandLogo from './BrandLogo';
import packageJson from '../../package.json';
import { motion, AnimatePresence } from 'motion/react';

interface SidebarProps {
  currentView: PageView;
  onViewChange: (view: PageView) => void;
  theme: 'light' | 'dark';
  onThemeToggle: () => void;
  logoStyle: 'classic' | 'minimalist' | 'hourglass';
  onLogoStyleChange: (style: 'classic' | 'minimalist' | 'hourglass') => void;
  projectName: string;
  user: UserProfile;
  onLogout: () => void;
}

export default function Sidebar({ 
  currentView, 
  onViewChange, 
  theme, 
  onThemeToggle,
  logoStyle,
  onLogoStyleChange,
  projectName,
  user,
  onLogout
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(true);

  const navItems = [
    { id: 'calendar' as PageView, label: 'Calendar', icon: Clock },
    { id: 'reports' as PageView, label: 'Reports', icon: FileBarChart2 },
    { id: 'settings' as PageView, label: 'Settings', icon: Settings },
    { id: 'feedback' as PageView, label: 'Feedback', icon: MessageSquareQuote },
  ];

  const cycleLogo = () => {
    const sequence: ('classic' | 'minimalist' | 'hourglass')[] = ['classic', 'minimalist', 'hourglass'];
    const nextIdx = (sequence.indexOf(logoStyle) + 1) % sequence.length;
    onLogoStyleChange(sequence[nextIdx]);
  };

  return (
    <>
      {/* ========== MOBILE BOTTOM NAV BAR (< md) ========== */}
      <nav 
        id="mobile-bottom-nav"
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-canvas/90 backdrop-blur-2xl border-t border-border-soft/60 pb-safe"
      >
        <div className="flex items-center justify-around h-16 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-${item.id}`}
                onClick={() => onViewChange(item.id)}
                className={`flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-2xl min-w-[56px] transition-all duration-200 cursor-pointer
                  ${isActive
                    ? 'text-accent-text'
                    : 'text-muted active:text-body/80'
                  }`}
              >
                <div className="relative">
                  <Icon className={`h-5 w-5 transition-transform duration-200 ${isActive ? 'stroke-[2.25px] scale-110' : 'stroke-[1.75px]'}`} />
                  {isActive && (
                    <motion.span 
                      layoutId="mobileNavActiveDot"
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-accent" 
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </div>
                <span className={`text-[10px] font-semibold tracking-wide transition-all duration-200 ${isActive ? 'text-accent-text' : ''}`}>
                  {item.label}
                </span>
              </button>
            );
          })}

          {/* User avatar button for logout */}
          <button
            onClick={onLogout}
            className="flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-2xl min-w-[56px] cursor-pointer text-muted active:text-danger transition-all duration-200"
            title="Sign out"
          >
            <img 
              src={user.picture} 
              alt={user.name} 
              className="h-5 w-5 rounded-full border border-accent/20"
              referrerPolicy="no-referrer"
            />
            <span className="text-[10px] font-semibold tracking-wide">Sign Out</span>
          </button>
        </div>
      </nav>

      {/* ========== DESKTOP SIDEBAR (≥ md) ========== */}
      <aside 
        id="sidebar-nav" 
        className={`hidden md:flex ${isCollapsed ? 'w-20' : 'w-64'} border-r flex-col justify-between shrink-0 transition-all duration-300 ease-in-out z-20 relative h-screen
          bg-canvas/40 backdrop-blur-3xl border-border-soft/50`}
      >
        {/* Floating Collapse/Expand trigger button exactly on the dividing border line */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute top-1/2 -right-3 -translate-y-1/2 w-6 h-6 rounded-full border border-border-soft bg-surface-2 hover:bg-surface-3 text-body hover:text-heading flex items-center justify-center shadow-md shadow-black/80 light:shadow-black/15 transition-all hover:scale-110 duration-200 z-50 cursor-pointer"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
        </button>

        <div className="flex flex-col">
          {/* Header area with collapsible toggle */}
          <div className="border-b border-border-soft/50 p-5 flex items-center">
            <div 
              onClick={cycleLogo}
              title="Click to cycle logo style!"
              className="flex items-center gap-3 cursor-pointer select-none w-full min-w-0"
            >
              {logoStyle === 'classic' && (
                <>
                  <div className="h-10 w-10 rounded-xl bg-surface-2 border border-border/55 flex items-center justify-center p-1 shadow-md shadow-black/30 shrink-0 transition-transform duration-200 hover:scale-105 overflow-hidden">
                    <BrandLogo size={22} className="brightness-125 select-none pointer-events-none" />
                  </div>
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ opacity: 0, width: 0, x: -10 }}
                        animate={{ opacity: 1, width: 'auto', x: 0 }}
                        exit={{ opacity: 0, width: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="min-w-0 flex-1 ml-1 overflow-hidden"
                      >
                        <h1 className="font-sans font-semibold text-base leading-none tracking-tight text-heading whitespace-nowrap">
                          Tyme
                        </h1>
                        <p className="text-[9px] font-mono text-muted tracking-wider uppercase mt-1 truncate max-w-[120px]" title={projectName}>
                          {projectName || 'Espresso'}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}

              {logoStyle === 'minimalist' && (
                <>
                  <div className="h-10 w-10 flex items-center justify-center shrink-0 transition-transform duration-200 hover:scale-105">
                    <BrandLogo size={24} showBackground={false} className="brightness-110 select-none pointer-events-none" />
                  </div>
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ opacity: 0, width: 0, x: -10 }}
                        animate={{ opacity: 1, width: 'auto', x: 0 }}
                        exit={{ opacity: 0, width: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="min-w-0 flex-1 ml-1 overflow-hidden"
                      >
                        <h1 className="font-sans font-semibold text-[10px] leading-none tracking-[0.2em] uppercase text-body whitespace-nowrap">
                          T y m e
                        </h1>
                        <p className="text-[8px] font-mono text-muted tracking-widest uppercase mt-1 truncate max-w-[120px]" title={projectName}>
                          {projectName || 'Swiss'}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}

              {logoStyle === 'hourglass' && (
                <>
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-surface-3 via-surface-2 to-canvas border border-accent/20 flex items-center justify-center p-1 shadow shadow-accent/10 shrink-0 transition-transform duration-200 hover:scale-105 overflow-hidden">
                    <BrandLogo size={22} className="brightness-125 select-none pointer-events-none" />
                  </div>
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.div
                        initial={{ opacity: 0, width: 0, x: -10 }}
                        animate={{ opacity: 1, width: 'auto', x: 0 }}
                        exit={{ opacity: 0, width: 0, x: -10 }}
                        transition={{ duration: 0.2 }}
                        className="min-w-0 flex-1 ml-1 overflow-hidden"
                      >
                        <h1 className="font-sans font-bold text-base leading-none tracking-tight text-heading flex items-center gap-1 whitespace-nowrap">
                          tyme<span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse"></span>
                        </h1>
                        <p className="text-[8px] font-mono text-muted tracking-widest uppercase mt-1 truncate max-w-[120px]" title={projectName}>
                          {projectName || 'Clock'}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </div>
   
          {/* Navigation list */}
          <nav className="p-3 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`sidebar-link-${item.id}`}
                  onClick={() => onViewChange(item.id)}
                  className={`w-full flex items-center rounded-xl font-medium text-sm transition-all duration-300 cursor-pointer text-left border relative
                    ${isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'}
                    ${isActive
                      ? 'text-body border-border-strong/60 shadow-lg shadow-black/10'
                      : 'border-transparent text-body/70 hover:text-heading hover:bg-heading/5 hover:backdrop-blur-sm'
                    }`}
                  title={isCollapsed ? item.label : undefined}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavBackground"
                      className="absolute inset-0 bg-surface-3/60 rounded-xl -z-10"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon className={`h-4.5 w-4.5 shrink-0 transition-transform duration-200 relative z-10 ${isActive ? 'stroke-[2.25px] text-accent-text' : 'stroke-[1.75px]'}`} />
                  <AnimatePresence>
                    {!isCollapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0, x: -5 }}
                        animate={{ opacity: 1, width: 'auto', x: 0 }}
                        exit={{ opacity: 0, width: 0, x: -5 }}
                        transition={{ duration: 0.15 }}
                        className="truncate whitespace-nowrap flex-1 ml-1 relative z-10 overflow-hidden"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </nav>
        </div>
   
        {/* Footer Details - User Name, Sync info & Logout Button */}
        <div className="p-4 border-t border-border-soft/50 space-y-4 overflow-hidden">
          <div className="flex items-center justify-between bg-surface-1/30 border border-border-soft/30 p-2 rounded-xl min-w-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <img 
                src={user.picture} 
                alt={user.name} 
                className="h-8 w-8 rounded-full border border-accent/20 shrink-0 cursor-help"
                title={`${user.name} (${user.email})`}
                referrerPolicy="no-referrer"
              />
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.div
                    initial={{ opacity: 0, width: 0, x: -10 }}
                    animate={{ opacity: 1, width: 'auto', x: 0 }}
                    exit={{ opacity: 0, width: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                    className="min-w-0 flex-1 ml-1 overflow-hidden"
                  >
                    <p className="text-xs font-bold text-heading truncate max-w-[100px]" title={user.name}>
                      {user.name}
                    </p>
                    <p className="text-[9px] font-mono text-subtle truncate max-w-[100px]" title={user.email}>
                      {user.email}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            
            <AnimatePresence>
              {!isCollapsed && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  onClick={onLogout}
                  className="p-1.5 rounded-lg border border-transparent hover:border-red-500/20 text-muted hover:text-danger hover:bg-red-500/10 transition-all cursor-pointer shrink-0 ml-1 hover:scale-105 duration-100"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {isCollapsed && (
            <div className="flex justify-center transition-all duration-300">
              <button
                onClick={onLogout}
                className="p-2 rounded-xl border border-border-soft/60 hover:border-red-500/20 bg-surface-2 hover:bg-red-500/10 text-muted hover:text-danger transition-all duration-200 cursor-pointer hover:scale-105 shadow-md"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Theme toggle — Espresso (dark) ⇄ Latte (light) */}
          <button
            onClick={onThemeToggle}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`w-full flex items-center rounded-xl border border-border-soft/60 bg-surface-1/40 hover:bg-surface-3/60 text-body/70 hover:text-heading transition-all duration-200 cursor-pointer min-h-[44px]
              ${isCollapsed ? 'justify-center p-3' : 'gap-2.5 px-4 py-2.5'}`}
          >
            {theme === 'dark'
              ? <Moon className="h-4 w-4 shrink-0 text-accent-text" />
              : <Sun className="h-4 w-4 shrink-0 text-accent-text" />}
            {!isCollapsed && (
              <span className="text-[10px] font-mono uppercase tracking-widest flex-1 text-left overflow-hidden whitespace-nowrap">
                {theme === 'dark' ? 'Espresso' : 'Latte'}
              </span>
            )}
          </button>

          <div className={`flex justify-between items-center px-1 transition-all duration-300 ${isCollapsed ? 'justify-center' : ''}`}>
            <span className="text-[10px] font-mono text-subtle">
              v{packageJson.version}
            </span>
            <span className={`text-[10px] font-mono text-subtle uppercase tracking-widest transition-all duration-300 ${isCollapsed ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}>
              {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
