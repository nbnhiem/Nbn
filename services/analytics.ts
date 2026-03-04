
export enum EventType {
  PAGE_LOAD = 'PAGE_LOAD',
  ALGORITHM_CHANGE = 'ALGORITHM_CHANGE',
  PROCESS_ADD = 'PROCESS_ADD',
  PROCESS_CLEAR = 'PROCESS_CLEAR',
  SIMULATION_PLAY = 'SIMULATION_PLAY',
  SIMULATION_PAUSE = 'SIMULATION_PAUSE',
  SIMULATION_SEEK = 'SIMULATION_SEEK',
  AI_INSIGHT_REQUEST = 'AI_INSIGHT_REQUEST',
  TIME_SPENT = 'TIME_SPENT'
}

export interface AnalyticsEvent {
  studentId: string;
  studentName: string;
  eventType: EventType;
  eventData?: any;
  timestamp: string;
}

class AnalyticsService {
  private studentId: string = '';
  private studentName: string = '';

  init(id: string, name: string) {
    this.studentId = id;
    this.studentName = name;
    this.trackEvent(EventType.PAGE_LOAD);
  }

  async trackEvent(type: EventType, data?: any) {
    if (!this.studentId) return;

    const event: AnalyticsEvent = {
      studentId: this.studentId,
      studentName: this.studentName,
      eventType: type,
      eventData: data,
      timestamp: new Date().toISOString()
    };

    try {
      await fetch('/api/analytics/event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(event)
      });
    } catch (error) {
      console.error('Failed to send analytics:', error);
    }
  }
}

export const analytics = new AnalyticsService();
