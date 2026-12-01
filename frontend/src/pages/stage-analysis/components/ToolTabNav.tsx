/**
 * ToolTabNav Component (Milestone M5)
 * Horizontal tab navigation bar for the 7 security pipeline tools:
 * Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, and OWASP ZAP.
 * Fully keyboard accessible (role="tablist", ArrowLeft/Right, Home/End).
 */

import React, { useRef } from 'react';
import {
  Key,
  FileCode,
  Layers,
  Package,
  ShieldCheck,
  ShieldAlert,
  Globe,
} from 'lucide-react';
import { ToolAnalysis } from '../../../types/models';

export interface ToolTabNavProps {
  tools: ToolAnalysis[];
  activeTool: string;
  onSelectTool: (toolName: string) => void;
}

const getToolIcon = (toolName: string) => {
  switch (toolName.toLowerCase()) {
    case 'gitleaks':
      return Key;
    case 'sonarcloud':
      return FileCode;
    case 'checkov':
      return Layers;
    case 'trivy':
      return Package;
    case 'cosign':
      return ShieldCheck;
    case 'kyverno':
      return ShieldAlert;
    case 'owasp zap':
    case 'zap':
      return Globe;
    default:
      return ShieldCheck;
  }
};

export const ToolTabNav: React.FC<ToolTabNavProps> = ({
  tools,
  activeTool,
  onSelectTool,
}) => {
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    let targetIndex = -1;
    if (e.key === 'ArrowRight') {
      targetIndex = (index + 1) % tools.length;
    } else if (e.key === 'ArrowLeft') {
      targetIndex = (index - 1 + tools.length) % tools.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = tools.length - 1;
    }

    if (targetIndex >= 0) {
      e.preventDefault();
      const nextTool = tools[targetIndex];
      if (nextTool) {
        onSelectTool(nextTool.tool);
        tabRefs.current[targetIndex]?.focus();
      }
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Security Pipeline Tools"
      tabIndex={0}
      className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800"
    >
      {tools.map((item, index) => {
        const isActive = item.tool.toLowerCase() === activeTool.toLowerCase();
        const IconComponent = getToolIcon(item.tool);

        return (
          <button
            key={item.tool}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            role="tab"
            aria-selected={isActive}
            aria-controls={`tool-panel-${item.tool.toLowerCase().replace(/\s+/g, '-')}`}
            id={`tool-tab-${item.tool.toLowerCase().replace(/\s+/g, '-')}`}
            tabIndex={isActive ? 0 : -1}
            data-testid={`tool-tab-${item.tool.toLowerCase().replace(/\s+/g, '-')}`}
            onClick={() => onSelectTool(item.tool)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`group relative flex items-center gap-2.5 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
              isActive
                ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#111A2E] dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800/60'
            }`}
          >
            <IconComponent
              className={`h-4 w-4 transition-colors ${
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'
              }`}
              aria-hidden="true"
            />
            <span>{item.tool}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                isActive
                  ? 'bg-blue-200/70 text-blue-800 dark:bg-blue-900/80 dark:text-blue-200'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {item.passRate}%
            </span>
          </button>
        );
      })}
    </div>
  );
};
