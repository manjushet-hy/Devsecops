/**
 * Lessons from the Results Component
 * Comprehensive comparative table and analysis cards mapping quantitative pipeline
 * metrics to qualitative engineering takeaways and academic viva defense insights.
 * Figures are dynamically supplied from the services layer.
 */

import React, { useState } from 'react';
import { BookOpen, GraduationCap, ChevronDown, ChevronUp, ShieldCheck } from 'lucide-react';
import { MetricSummary } from '../../types/models';
import { getLessonsFromResults, LessonItem } from '../../content/lessons';

export interface LessonsTableProps {
  summary: MetricSummary;
  className?: string;
}

export const LessonsTable: React.FC<LessonsTableProps> = ({ summary, className = '' }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const lessons = getLessonsFromResults(summary);

  const toggleExpand = (id: string) => {
    setExpandedId((curr) => (curr === id ? null : id));
  };

  return (
    <section
      data-testid="lessons-table"
      className={`rounded-2xl border border-slate-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/60 min-w-0 overflow-hidden w-full ${className}`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-5 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-500/20 dark:bg-blue-950/60 dark:text-blue-400">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Lessons from the Results
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Comparative analysis and academic viva defense takeaways derived from pipeline data
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <GraduationCap className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{summary.headline.totalEliminated} of {summary.headline.totalTracked} issues resolved</span>
        </div>
      </div>

      {/* Screen Reader Table */}
      <table className="sr-only">
        <caption>Lessons from DevSecOps pipeline implementation and metric deltas</caption>
        <thead>
          <tr>
            <th>Category</th>
            <th>Tool</th>
            <th>Baseline</th>
            <th>Remediated</th>
            <th>Takeaway</th>
            <th>Viva Defense Note</th>
          </tr>
        </thead>
        <tbody>
          {lessons.map((lesson) => (
            <tr key={lesson.id}>
              <td>{lesson.category}</td>
              <td>{lesson.tool}</td>
              <td>{lesson.baselineFigure}</td>
              <td>{lesson.remediatedFigure}</td>
              <td>{lesson.takeaway}</td>
              <td>{lesson.vivaDefenseNote}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Interactive Lessons Cards Grid */}
      <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
        {lessons.map((lesson: LessonItem) => {
          const isExpanded = expandedId === lesson.id;
          return (
            <div key={lesson.id} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {lesson.tool}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-400">•</span>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {lesson.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {lesson.headline}
                  </h3>

                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lesson.takeaway}
                  </p>
                </div>

                {/* Quantitative Delta Pill */}
                <div className="flex md:flex-col items-end justify-between md:justify-center gap-2 shrink-0 md:pl-4">
                  <div className="flex items-center gap-2 text-right">
                    <span className="font-mono text-xs text-slate-600 dark:text-slate-400 line-through">
                      {lesson.baselineFigure}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-400">➔</span>
                    <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {lesson.remediatedFigure}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpand(lesson.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-blue-400 dark:hover:bg-blue-950/60 transition-colors"
                  >
                    <span>Viva Defense Tip</span>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {/* Expandable Viva Defense Insight Box */}
              {isExpanded && (
                <div
                  role="region"
                  aria-label={`Viva defense guidance for ${lesson.category}`}
                  className="mt-3 rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-xs text-slate-800 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-slate-200 animate-card-up"
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="font-semibold text-blue-900 dark:text-blue-300">
                        How to explain and defend in your viva:
                      </span>
                      <p className="mt-1 text-slate-700 dark:text-slate-300 leading-relaxed">
                        {lesson.vivaDefenseNote}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

