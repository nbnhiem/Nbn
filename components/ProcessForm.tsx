
import React, { useState } from 'react';
import { AlgorithmType, Process } from '../types';

interface ProcessFormProps {
  onAdd: (process: Process) => void;
  onClear: () => void;
  onAlgorithmChange: (algo: AlgorithmType) => void;
  onQuantumChange: (q: number) => void;
  currentAlgo: AlgorithmType;
  currentQuantum: number;
}

const COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981', '#ef4444', 
  '#8b5cf6', '#06b6d4', '#f97316', '#84cc16', '#a855f7'
];

const ProcessForm: React.FC<ProcessFormProps> = ({ 
  onAdd, 
  onClear, 
  onAlgorithmChange, 
  onQuantumChange,
  currentAlgo,
  currentQuantum
}) => {
  const [arrival, setArrival] = useState<number>(0);
  const [burst, setBurst] = useState<number>(1);
  const [ioBurst, setIoBurst] = useState<number>(0);
  const [priority, setPriority] = useState<number>(1);
  const [nextId, setNextId] = useState<number>(1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      id: nextId,
      arrivalTime: arrival,
      burstTime: burst,
      ioBurstTime: ioBurst,
      priority: priority,
      color: COLORS[(nextId - 1) % COLORS.length]
    });
    setNextId(nextId + 1);
  };

  const handleRandom = () => {
    const randomCount = 5;
    onClear();
    for (let i = 0; i < randomCount; i++) {
        onAdd({
            id: i + 1,
            arrivalTime: Math.floor(Math.random() * 5),
            burstTime: Math.floor(Math.random() * 6) + 1,
            ioBurstTime: Math.random() > 0.5 ? Math.floor(Math.random() * 3) : 0,
            priority: Math.floor(Math.random() * 5) + 1,
            color: COLORS[i % COLORS.length]
        });
    }
    setNextId(randomCount + 1);
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
      <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
        <svg className="w-6 h-6 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
        Cấu Hình Hệ Thống
      </h2>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-600 block">Thuật toán điều phối</label>
          <select 
            value={currentAlgo}
            onChange={(e) => onAlgorithmChange(e.target.value as AlgorithmType)}
            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium"
          >
            {Object.values(AlgorithmType).map((algo) => (
              <option key={algo} value={algo}>{algo}</option>
            ))}
          </select>
        </div>

        {currentAlgo === AlgorithmType.RR && (
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-600 block">Định mức thời gian (Quantum)</label>
            <input 
              type="number"
              min="1"
              value={currentQuantum}
              onChange={(e) => onQuantumChange(parseInt(e.target.value) || 1)}
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-4 border border-dashed border-slate-300 rounded-xl bg-slate-50/50 space-y-4">
          <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Thêm Tiến Trình Mới</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Thời gian đến (Arrival Time)</label>
              <input 
                type="number" min="0" value={arrival}
                onChange={(e) => setArrival(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Thời gian xử lý CPU (Burst Time)</label>
              <input 
                type="number" min="1" value={burst}
                onChange={(e) => setBurst(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">I/O Burst (ms)</label>
              <input 
                type="number" min="0" value={ioBurst}
                onChange={(e) => setIoBurst(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm"
                placeholder="Tùy chọn"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Ưu tiên</label>
              <input 
                type="number" min="1" value={priority}
                onChange={(e) => setPriority(parseInt(e.target.value) || 1)}
                className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm"
              />
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            Thêm P{nextId}
          </button>
        </form>

        <div className="grid grid-cols-2 gap-3 pt-4">
          <button 
            onClick={handleRandom}
            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center text-sm"
          >
            Ngẫu nhiên
          </button>
          <button 
            onClick={() => { onClear(); setNextId(1); }}
            className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors flex items-center justify-center text-sm"
          >
            Xóa hết
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProcessForm;
