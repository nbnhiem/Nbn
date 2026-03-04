
import React from 'react';
import { GanttItem, ProcessResult } from '../types';

interface GanttChartProps {
  items: GanttItem[];
  currentStep: number;
  processes: ProcessResult[];
}

const GanttChart: React.FC<GanttChartProps> = ({ items, currentStep, processes }) => {
  if (items.length === 0) return null;

  const totalDuration = Math.max(...items.map(i => i.endTime), currentStep);
  const scale = 100 / (totalDuration || 1);

  const ioItems = processes.flatMap(p => 
    p.ioPeriods.map(io => ({
      processId: p.id,
      startTime: io.startTime,
      endTime: io.endTime,
      color: p.color
    }))
  );

  return (
    <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-slate-100 overflow-x-auto">
      <h3 className="text-lg font-semibold text-slate-800 mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          Sơ Đồ Gantt (Thời điểm: {currentStep}ms)
        </div>
      </h3>
      
      <div className="relative min-w-[800px] py-4">
        {/* Playback Cursor */}
        <div 
          className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-20 transition-all duration-300 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
          style={{ left: `${currentStep * scale}%` }}
        >
          <div className="absolute top-0 -translate-x-1/2 bg-red-500 text-white text-[10px] px-1 rounded">T={currentStep}ms</div>
        </div>

        {/* Timeline Bar */}
        <div className="flex h-16 w-full border border-slate-200 rounded-lg overflow-hidden relative bg-slate-50 shadow-inner">
          {items.map((item, index) => {
            const visibleWidth = Math.max(0, Math.min(item.endTime, currentStep) - item.startTime);
            const isFullyVisible = currentStep >= item.endTime;
            const isPartiallyVisible = currentStep > item.startTime && currentStep < item.endTime;

            if (currentStep < item.startTime) return null;

            return (
              <div
                key={index}
                style={{
                  position: 'absolute',
                  left: `${item.startTime * scale}%`,
                  width: `${(isFullyVisible ? (item.endTime - item.startTime) : visibleWidth) * scale}%`,
                  backgroundColor: item.color,
                }}
                className={`h-full flex flex-col items-center justify-center text-white font-bold text-sm shadow-inner transition-all duration-300 ${isPartiallyVisible ? 'animate-pulse' : ''}`}
              >
                <span className="drop-shadow-md">P{item.processId}</span>
              </div>
            );
          })}
        </div>

        {/* Time Markers */}
        <div className="relative w-full h-6 mt-2 text-[10px] font-mono text-slate-400">
          {Array.from({ length: Math.ceil(totalDuration) + 1 }).map((_, i) => (
            <div key={i} className="absolute" style={{ left: `${i * scale}%`, transform: 'translateX(-50%)' }}>
              <div className="w-px h-1 bg-slate-300 mx-auto mb-1"></div>
              {i % 2 === 0 || i === Math.ceil(totalDuration) ? i : ''}
            </div>
          ))}
        </div>

        {/* I/O Timeline */}
        {ioItems.length > 0 && (
          <div className="mt-8">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Trạng thái I/O (I/O Wait)</h4>
            <div className="flex h-8 w-full border border-slate-100 rounded-md overflow-hidden relative bg-slate-50/50">
              {ioItems.map((item, index) => {
                const visibleWidth = Math.max(0, Math.min(item.endTime, currentStep) - item.startTime);
                const isFullyVisible = currentStep >= item.endTime;
                if (currentStep < item.startTime) return null;

                return (
                  <div
                    key={index}
                    style={{
                      position: 'absolute',
                      left: `${item.startTime * scale}%`,
                      width: `${(isFullyVisible ? (item.endTime - item.startTime) : visibleWidth) * scale}%`,
                      backgroundColor: item.color,
                      opacity: 0.4
                    }}
                    className="h-full flex items-center justify-center text-[10px] text-white font-bold border-x border-white/20"
                  >
                    P{item.processId}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GanttChart;
