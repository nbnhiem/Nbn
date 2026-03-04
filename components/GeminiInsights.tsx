
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { AlgorithmType, SchedulerOutput } from '../types';
import { analytics, EventType } from '../services/analytics';

interface GeminiInsightsProps {
  algorithm: AlgorithmType;
  output: SchedulerOutput;
}

const GeminiInsights: React.FC<GeminiInsightsProps> = ({ algorithm, output }) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateInsight = async () => {
    if (!process.env.API_KEY) return;
    setLoading(true);
    analytics.trackEvent(EventType.AI_INSIGHT_REQUEST, { algorithm });
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        Hãy phân tích kết quả điều phối CPU sau đây (trả lời hoàn toàn bằng tiếng Việt):
        Thuật toán: ${algorithm}
        Thời gian chờ trung bình: ${output.averageWaitingTime.toFixed(2)}ms
        Thời gian hoàn thành trung bình: ${output.averageTurnaroundTime.toFixed(2)}ms
        Hiệu suất CPU: ${output.cpuUtilization.toFixed(2)}%
        Danh sách tiến trình: ${JSON.stringify(output.results.map(p => ({
          id: p.id,
          arrival: p.arrivalTime,
          burst: p.burstTime,
          wt: p.waitingTime,
          tat: p.turnaroundTime
        })))}

        Vui lòng giải thích bằng 3 luận điểm ngắn gọn:
        1. Giải thích tại sao kết quả lại ra như vậy dựa trên đặc điểm của thuật toán này.
        2. Chỉ ra các nhược điểm tiềm tàng trong đợt chạy này (như hiện tượng "convoy effect" hay "starvation" - giải thích tiếng Việt các thuật ngữ này).
        3. Đề xuất một thuật toán khác tối ưu hơn cho tập dữ liệu này và lý do.
        Sử dụng giọng văn chuyên nghiệp, sư phạm.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      setInsight(response.text || "Không có phản hồi từ AI.");
    } catch (error) {
      console.error("Gemini Error:", error);
      setInsight("Đã xảy ra lỗi khi kết nối với AI. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold flex items-center text-slate-800">
          <svg className="w-6 h-6 mr-2 text-indigo-500" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM9 11V7h2v4H9zm0 4v-2h2v2H9z" />
          </svg>
          Phân Tích AI Chuyên Sâu
        </h3>
        <button
          onClick={generateInsight}
          disabled={loading || output.results.length === 0}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-semibold transition-all flex items-center disabled:opacity-50 text-sm shadow-md shadow-indigo-100"
        >
          {loading ? 'Đang suy nghĩ...' : 'Phân tích kết quả'}
        </button>
      </div>

      {insight ? (
        <div className="bg-slate-50 p-4 rounded-xl prose max-w-none text-slate-600 text-sm leading-relaxed whitespace-pre-wrap border border-slate-100">
          {insight}
        </div>
      ) : (
        <p className="text-slate-400 text-sm italic">Nhấn "Phân tích kết quả" để nhận giải thích chi tiết từ Gemini AI về đợt điều phối này.</p>
      )}
    </div>
  );
};

export default GeminiInsights;
