
export enum AlgorithmType {
  FCFS = 'First Come First Served (FCFS)',
  SJF = 'Shortest Job First (Non-preemptive)',
  SRTF = 'Shortest Job First (Preemptive)',
  PRIORITY_NP = 'Priority (Non-preemptive)',
  PRIORITY_P = 'Priority (Preemptive)',
  RR = 'Round Robin (RR)'
}

export interface Process {
  id: number;
  arrivalTime: number;
  burstTime: number;
  ioBurstTime: number; // New: I/O burst time
  priority: number;
  color: string;
}

export interface ProcessResult extends Process {
  startTime: number[];
  ioPeriods: { startTime: number; endTime: number }[]; // New: Track I/O periods
  completionTime: number;
  turnaroundTime: number;
  waitingTime: number;
  responseTime: number;
  remainingTime: number;
  remainingIoTime: number; // New: Track remaining I/O time
  cpuBurst1Completed: boolean; // New: Track if first CPU burst is done
}

export interface GanttItem {
  processId: number;
  startTime: number;
  endTime: number;
  color: string;
  isIo?: boolean; // New: Flag to indicate I/O period
}

export interface SchedulerOutput {
  results: ProcessResult[];
  ganttChart: GanttItem[];
  averageWaitingTime: number;
  averageTurnaroundTime: number;
  cpuUtilization: number;
}
