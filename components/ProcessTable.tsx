
import React from 'react';
import { ProcessResult, GanttItem } from '../types';

interface ProcessTableProps {
  processes: ProcessResult[];
  currentStep: number;
  ganttChart: GanttItem[];
}

const ProcessTable: React.FC<ProcessTableProps> = ({ processes, currentStep, ganttChart }) => {
  if (processes.length === 0) return null;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mt-6">
      <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
        <h3 className="font-bold text-slate-700">Trạng Thái Chi Tiết (T={currentStep}ms)</h3>
        <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">{processes.length} Tiến Trình</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold tracking-widest">
            <tr>
              <th className="px-6 py-3">PID</th>
              <th className="px-6 py-3">Thời gian đến (Arrival Time)</th>
              <th className="px-6 py-3">Thời gian xử lý CPU (Burst Time)</th>
              <th className="px-6 py-3">I/O Burst</th>
              <th className="px-6 py-3">Ưu tiên</th>
              <th className="px-6 py-3">Trạng thái</th>
              <th className="px-6 py-3">CT (Xong)</th>
              <th className="px-6 py-3">WT (Đợi)</th>
              <th className="px-6 py-3">TAT (Lưu)</th>
              <th className="px-6 py-3">RT (Hồi)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {processes.map((p) => {
              const hasArrived = currentStep >= p.arrivalTime;
              const isFinished = currentStep >= p.completionTime;
              const activeInGantt = ganttChart.find(g => g.processId === p.id && currentStep > g.startTime && currentStep <= g.endTime);
              const inIo = p.ioPeriods.some(io => currentStep > io.startTime && currentStep <= io.endTime);
              
              let statusText = "Chưa đến";
              let statusColor = "bg-slate-100 text-slate-400";

              if (hasArrived) {
                if (isFinished) {
                  statusText = "Hoàn thành";
                  statusColor = "bg-emerald-100 text-emerald-700";
                } else if (inIo) {
                  statusText = "Đang I/O";
                  statusColor = "bg-purple-100 text-purple-700";
                } else if (activeInGantt) {
                  statusText = "Đang chạy";
                  statusColor = "bg-blue-500 text-white animate-pulse";
                } else {
                  statusText = "Đang chờ";
                  statusColor = "bg-amber-100 text-amber-700";
                }
              }

              return (
                <tr key={p.id} className={`transition-colors ${activeInGantt ? 'bg-blue-50/50' : inIo ? 'bg-purple-50/30' : 'hover:bg-slate-50'}`}>
                  <td className="px-6 py-4 flex items-center">
                    <span className="w-3 h-3 rounded-full mr-3 shadow-sm" style={{ backgroundColor: p.color }}></span>
                    <span className="font-bold text-slate-700">P{p.id}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-600 font-mono text-sm">{p.arrivalTime}ms</td>
                  <td className="px-6 py-4 text-slate-600 font-mono text-sm">{p.burstTime}ms</td>
                  <td className="px-6 py-4 text-slate-600 font-mono text-sm">{p.ioBurstTime > 0 ? `${p.ioBurstTime}ms` : '--'}</td>
                  <td className="px-6 py-4 text-slate-600 font-mono text-sm">{p.priority}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter ${statusColor}`}>
                      {statusText}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-800 font-mono text-sm">
                    {isFinished ? `${p.completionTime}ms` : '--'}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-amber-700 font-bold">{isFinished ? `${p.waitingTime}ms` : '--'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-blue-700 font-bold">{isFinished ? `${p.turnaroundTime}ms` : '--'}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-indigo-700 font-bold">{p.startTime.length > 0 && currentStep >= p.startTime[0] ? `${p.responseTime}ms` : '--'}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProcessTable;
