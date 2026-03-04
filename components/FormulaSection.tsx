
import React from 'react';

const FormulaSection: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 mt-6">
      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center">
        <svg className="w-5 h-5 mr-2 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
        Công Thức & Giải Thích
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
        <div className="space-y-3">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="font-bold text-indigo-600 mb-1">1. Thời gian lưu lại (Turnaround Time - TAT)</p>
            <code className="block bg-white p-2 rounded border border-slate-100 font-mono text-center my-2">
              TAT = Completion Time (CT) - Arrival Time (AT)
            </code>
            <p className="text-slate-600 italic">Là tổng thời gian từ lúc tiến trình vào hệ thống đến khi kết thúc.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="font-bold text-amber-600 mb-1">2. Thời gian chờ (Waiting Time - WT)</p>
            <code className="block bg-white p-2 rounded border border-slate-100 font-mono text-center my-2">
              WT = TAT - Burst Time (BT) - I/O Burst
            </code>
            <p className="text-slate-600 italic">Là thời gian tiến trình phải nằm trong hàng đợi sẵn sàng (không bao gồm thời gian xử lý CPU và thời gian chờ I/O).</p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
            <p className="font-bold text-emerald-600 mb-1">3. Thời gian phản hồi (Response Time - RT)</p>
            <code className="block bg-white p-2 rounded border border-slate-100 font-mono text-center my-2">
              RT = First Start Time - Arrival Time (AT)
            </code>
            <p className="text-slate-600 italic">Thời gian từ lúc đến tới khi lần đầu tiên được CPU xử lý.</p>
          </div>
          <ul className="text-slate-500 space-y-1 list-disc pl-5">
            <li><span className="font-semibold">Thời gian đến (Arrival Time):</span> Thời điểm tiến trình đến.</li>
            <li><span className="font-semibold">Thời gian xử lý CPU (Burst Time):</span> Thời gian cần CPU xử lý.</li>
            <li><span className="font-semibold">I/O Burst:</span> Thời gian tiến trình thực hiện truy xuất I/O.</li>
            <li><span className="font-semibold">CT (Completion Time):</span> Thời điểm hoàn thành.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default FormulaSection;
