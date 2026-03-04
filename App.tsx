
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { AlgorithmType, Process, SchedulerOutput } from './types';
import { solveScheduling } from './algorithms';
import ProcessForm from './components/ProcessForm';
import ProcessTable from './components/ProcessTable';
import GanttChart from './components/GanttChart';
import GeminiInsights from './components/GeminiInsights';
import FormulaSection from './components/FormulaSection';
import { analytics, EventType } from './services/analytics';
import TeacherDashboard from './components/TeacherDashboard';

const App: React.FC = () => {
  const [processes, setProcesses] = useState<Process[]>([]);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>(AlgorithmType.FCFS);
  const [quantum, setQuantum] = useState<number>(2);
  
  // Student Identity State
  const [studentId, setStudentId] = useState<string>(localStorage.getItem('studentId') || '');
  const [studentName, setStudentName] = useState<string>(localStorage.getItem('studentName') || '');
  const [isIdentityModalOpen, setIsIdentityModalOpen] = useState<boolean>(!localStorage.getItem('studentId'));
  const [isDashboardOpen, setIsDashboardOpen] = useState<boolean>(false);
  
  // Simulation State
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (studentId && studentName) {
      analytics.init(studentId, studentName);
    }
  }, []);

  const handleIdentitySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (studentId && studentName) {
      localStorage.setItem('studentId', studentId);
      localStorage.setItem('studentName', studentName);
      analytics.init(studentId, studentName);
      setIsIdentityModalOpen(false);
    }
  };

  const addProcess = (p: Process) => {
    setProcesses(prev => [...prev, p]);
    setCurrentStep(0);
    analytics.trackEvent(EventType.PROCESS_ADD, { processId: p.id, arrival: p.arrivalTime, burst: p.burstTime });
  };

  const clearProcesses = () => {
    setProcesses([]);
    setCurrentStep(0);
    setIsPlaying(false);
    analytics.trackEvent(EventType.PROCESS_CLEAR);
  };

  const handleAlgorithmChange = (algo: AlgorithmType) => {
    setAlgorithm(algo);
    setCurrentStep(0);
    analytics.trackEvent(EventType.ALGORITHM_CHANGE, { algorithm: algo });
  };

  const handleQuantumChange = (q: number) => {
    setQuantum(q);
    analytics.trackEvent(EventType.ALGORITHM_CHANGE, { algorithm, quantum: q });
  };

  const output: SchedulerOutput = useMemo(() => {
    const res = solveScheduling(algorithm, processes, quantum);
    return res;
  }, [algorithm, processes, quantum]);

  const maxStep = useMemo(() => {
    if (output.ganttChart.length === 0) return 0;
    return Math.max(...output.ganttChart.map(i => i.endTime));
  }, [output.ganttChart]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= maxStep) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 800);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, maxStep]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center">
            <div className="bg-indigo-600 p-2 rounded-lg mr-3 shadow-lg shadow-indigo-200">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-none">CPU Scheduler <span className="text-indigo-600">Pro</span></h1>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Trình Giả Lập Điều Phối Hệ Điều Hành</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-6 text-sm">
            <div className="flex flex-col items-end">
              <span className="text-xs font-bold text-slate-400 uppercase">Trạng thái mô phỏng</span>
              <span className={`text-xs font-bold ${isPlaying ? 'text-emerald-500' : 'text-slate-400'}`}>
                {isPlaying ? '● Đang chạy' : '○ Tạm dừng'}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <ProcessForm 
              onAdd={addProcess}
              onClear={clearProcesses}
              onAlgorithmChange={handleAlgorithmChange}
              onQuantumChange={handleQuantumChange}
              currentAlgo={algorithm}
              currentQuantum={quantum}
            />

            <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-tighter">Bộ Điều Khiển Mô Phỏng</h3>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => {
                    const newPlaying = !isPlaying;
                    setIsPlaying(newPlaying);
                    analytics.trackEvent(newPlaying ? EventType.SIMULATION_PLAY : EventType.SIMULATION_PAUSE, { currentStep });
                  }}
                  disabled={processes.length === 0}
                  className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all flex items-center justify-center ${isPlaying ? 'bg-amber-100 text-amber-700' : 'bg-indigo-600 text-white shadow-md shadow-indigo-100'}`}
                >
                  {isPlaying ? (
                    <><svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg> Tạm dừng</>
                  ) : (
                    <><svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg> Bắt đầu</>
                  )}
                </button>
                <button 
                  onClick={() => {
                    setCurrentStep(0);
                    analytics.trackEvent(EventType.SIMULATION_SEEK, { step: 0 });
                  }}
                  className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                  title="Reset"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                </button>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>TIẾN ĐỘ</span>
                  <span>{currentStep} / {maxStep}ms</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max={maxStep} 
                  value={currentStep}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setCurrentStep(val);
                    analytics.trackEvent(EventType.SIMULATION_SEEK, { step: val });
                  }}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Trung bình WT</span>
                <p className="text-2xl font-bold text-slate-800">{output.averageWaitingTime.toFixed(2)}ms</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">Trung bình TAT</span>
                <p className="text-2xl font-bold text-slate-800">{output.averageTurnaroundTime.toFixed(2)}ms</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8">
            {processes.length === 0 ? (
              <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-20 flex flex-col items-center justify-center text-center">
                <div className="bg-slate-50 p-6 rounded-full mb-6">
                  <svg className="w-12 h-12 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Chưa có dữ liệu tiến trình</h3>
                <p className="text-slate-500 max-w-sm">
                  Vui lòng thêm tiến trình ở bảng bên trái hoặc nhấn "Ngẫu nhiên" để xem cách hệ thống hoạt động.
                </p>
              </div>
            ) : (
              <div className="animate-in fade-in duration-500">
                <GanttChart items={output.ganttChart} currentStep={currentStep} />
                <ProcessTable processes={output.results} currentStep={currentStep} ganttChart={output.ganttChart} />
                <FormulaSection />
                <GeminiInsights algorithm={algorithm} output={output} />
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 mt-20 text-center text-slate-400 text-sm">
        <p>© 2024 CPU Scheduler Pro - Công cụ học tập Hệ điều hành</p>
        {studentName && (
          <div className="mt-2 flex flex-col items-center space-y-2">
            <p className="text-indigo-400 font-medium">Đang học: {studentName} ({studentId})</p>
            <button 
              onClick={() => setIsDashboardOpen(true)}
              className="text-[10px] uppercase tracking-widest font-bold text-slate-300 hover:text-indigo-400 transition-colors"
            >
              [ Bảng Điều Khiển Giảng Viên ]
            </button>
          </div>
        )}
      </footer>

      {/* Identity Modal */}
      {isIdentityModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in zoom-in duration-300">
            <div className="text-center mb-6">
              <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Chào mừng sinh viên!</h2>
              <p className="text-slate-500 mt-2">Vui lòng nhập thông tin để bắt đầu bài học điều phối CPU.</p>
            </div>
            <form onSubmit={handleIdentitySubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Họ và Tên</label>
                <input 
                  type="text" 
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="VD: Nguyễn Văn A"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Mã số sinh viên (MSSV)</label>
                <input 
                  type="text" 
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="VD: 110121001"
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 mt-2"
              >
                Bắt đầu học ngay
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Teacher Dashboard Modal */}
      {isDashboardOpen && (
        <TeacherDashboard onClose={() => setIsDashboardOpen(false)} />
      )}
    </div>
  );
};

export default App;
