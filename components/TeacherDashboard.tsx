
import React, { useEffect, useState } from 'react';

interface LogEntry {
  studentId: string;
  studentName: string;
  eventType: string;
  eventData?: any;
  timestamp: string;
  serverTimestamp: string;
}

const TeacherDashboard: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/analytics/logs');
      const data = await res.json();
      setLogs(data.reverse()); // Show newest first
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 md:p-10">
      <div className="bg-white w-full h-full max-w-6xl rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Bảng Điều Khiển Giảng Viên</h2>
            <p className="text-slate-500 text-sm">Theo dõi tương tác và tiến độ học tập của sinh viên theo thời gian thực.</p>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={fetchLogs}
              className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
              title="Làm mới"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button 
              onClick={onClose}
              className="bg-slate-200 text-slate-600 p-2 rounded-full hover:bg-slate-300 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-8">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-slate-400 italic">Chưa có dữ liệu tương tác nào được ghi lại.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between hover:border-indigo-200 transition-colors group">
                  <div className="flex items-start space-x-4">
                    <div className="bg-white p-2 rounded-lg shadow-sm border border-slate-100">
                      <span className="text-xs font-bold text-indigo-600">{log.eventType}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{log.studentName} <span className="text-slate-400 font-normal text-xs">({log.studentId})</span></h4>
                      <p className="text-xs text-slate-500 font-mono mt-1">
                        {new Date(log.serverTimestamp).toLocaleString('vi-VN')}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 md:mt-0 bg-white px-3 py-2 rounded-lg border border-slate-100 text-[10px] font-mono text-slate-600 max-w-md overflow-hidden text-ellipsis">
                    {log.eventData ? JSON.stringify(log.eventData) : 'No extra data'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 text-center text-[10px] text-slate-400 uppercase tracking-widest font-bold">
          Dữ liệu được lưu trữ tạm thời trong bộ nhớ máy chủ
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
