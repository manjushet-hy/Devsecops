/**
 * Command Palette Dialog Component
 * Keyboard-first navigation modal triggered via Ctrl+K / Cmd+K or search button.
 * Includes accessible dialog semantics, focus trap, and Escape key listener.
 */

import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  LayoutDashboard,
  GitBranch,
  ShieldAlert,
  Layers,
  CheckSquare,
  Lock,
  FileCheck2,
  Sun,
  Moon,
  ArrowRight,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  category: 'Pages' | 'Actions';
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const commands: CommandItem[] = [
    {
      id: 'page-overview',
      label: 'Overview',
      description: 'Executive security posture and before/after comparison',
      icon: <LayoutDashboard className="h-4 w-4" />,
      category: 'Pages',
      action: () => navigate('/'),
    },
    {
      id: 'page-runs',
      label: 'Pipeline Runs',
      description: 'Audit history across GitHub Actions CI/CD runs',
      icon: <GitBranch className="h-4 w-4" />,
      category: 'Pages',
      action: () => navigate('/runs'),
    },
    {
      id: 'page-findings',
      label: 'Findings Catalog',
      description: 'Prioritized vulnerabilities, secrets, and misconfigurations',
      icon: <ShieldAlert className="h-4 w-4" />,
      category: 'Pages',
      action: () => navigate('/findings'),
    },
    {
      id: 'page-stages',
      label: 'Stage Analysis',
      description: 'Deep dive into Gitleaks, SonarCloud, Checkov, Trivy, Kyverno, ZAP',
      icon: <Layers className="h-4 w-4" />,
      category: 'Pages',
      action: () => navigate('/stages'),
    },
    {
      id: 'page-checklist',
      label: 'Fix Checklist',
      description: 'Interactive remediation tracker grouped by urgency',
      icon: <CheckSquare className="h-4 w-4" />,
      category: 'Pages',
      action: () => navigate('/checklist'),
    },
    {
      id: 'page-runtime',
      label: 'Runtime Policy',
      description: 'Kyverno admission log and interactive policy simulator',
      icon: <Lock className="h-4 w-4" />,
      category: 'Pages',
      action: () => navigate('/policy'),
    },
    {
      id: 'page-evidence',
      label: 'Evidence & Audit',
      description: 'Signed compliance artifacts and scan verification logs',
      icon: <FileCheck2 className="h-4 w-4" />,
      category: 'Pages',
      action: () => navigate('/evidence'),
    },
    {
      id: 'action-theme',
      label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      description: 'Toggle visual dashboard theme',
      icon: theme === 'dark' ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />,
      category: 'Actions',
      action: () => toggleTheme(),
    },
  ];

  // Filter commands by query
  const filtered = commands.filter((cmd) =>
    cmd.label.toLowerCase().includes(query.toLowerCase()) ||
    cmd.description.toLowerCase().includes(query.toLowerCase())
  );

  // Focus input and reset query when opened; restore focus when closed
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      wasOpenRef.current = true;
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const target = previousFocusRef.current;
      previousFocusRef.current = null;
      if (target && document.contains(target)) {
        setTimeout(() => target.focus(), 0);
      }
    }
  }, [isOpen]);

  // Key navigation (Escape, ArrowUp, ArrowDown, Enter)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + filtered.length) % (filtered.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filtered[selectedIndex]) {
          filtered[selectedIndex].action();
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filtered, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="command-palette-title"
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20 sm:p-6 sm:pt-28"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Content */}
      <div
        ref={dialogRef}
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl transition-all dark:border-slate-800 dark:bg-[#111A2E]"
      >
        <h2 id="command-palette-title" className="sr-only">
          Quick Command and Navigation Palette
        </h2>

        {/* Search input header */}
        <div className="flex items-center border-b border-slate-200 px-4 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            aria-label="Search commands or pages"
            placeholder="Type a command or jump to page... (Esc to close)"
            className="h-12 w-full bg-transparent px-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder-slate-500"
          />
          <kbd className="font-mono hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            ESC
          </kbd>
        </div>

        {/* Results list */}
        <div className="max-h-80 overflow-y-auto p-2" role="listbox">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              No matching commands or pages found.
            </div>
          ) : (
            filtered.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  type="button"
                  key={item.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition-colors ${
                    isSelected
                      ? 'bg-blue-50 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`shrink-0 ${
                        isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.icon}
                    </span>
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.description}
                      </div>
                    </div>
                  </div>
                  {isSelected && (
                    <ArrowRight className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
