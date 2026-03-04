
import { AlgorithmType, Process, ProcessResult, GanttItem, SchedulerOutput } from './types';

export const solveScheduling = (
  algorithm: AlgorithmType,
  processes: Process[],
  quantum: number = 2
): SchedulerOutput => {
  if (processes.length === 0) {
    return { results: [], ganttChart: [], averageWaitingTime: 0, averageTurnaroundTime: 0, cpuUtilization: 0 };
  }

  // Clone processes for calculation
  let results: ProcessResult[] = processes.map(p => ({
    ...p,
    startTime: [],
    ioPeriods: [],
    completionTime: 0,
    turnaroundTime: 0,
    waitingTime: 0,
    responseTime: -1,
    remainingTime: p.burstTime,
    remainingIoTime: p.ioBurstTime,
    cpuBurst1Completed: false
  }));

  const ganttChart: GanttItem[] = [];
  let currentTime = 0;
  const completedProcesses: Set<number> = new Set();
  const totalProcesses = processes.length;

  const getProcessById = (id: number) => results.find(p => p.id === id)!;

  // Track which processes are in I/O
  const ioProcesses: Set<number> = new Set();
  // Track ready queue for RR
  const rrQueue: number[] = [];
  const visited = new Set<number>();

  let lastProcessId = -1;

  while (completedProcesses.size < totalProcesses) {
    // 1. Handle I/O Progress
    for (const pId of ioProcesses) {
      const p = getProcessById(pId);
      p.remainingIoTime -= 1;
      if (p.remainingIoTime <= 0) {
        ioProcesses.delete(pId);
        p.ioPeriods[p.ioPeriods.length - 1].endTime = currentTime;
        // If RR, add back to queue
        if (algorithm === AlgorithmType.RR && !rrQueue.includes(pId)) {
          rrQueue.push(pId);
        }
      }
    }

    // 2. Update Ready Queue (for RR)
    if (algorithm === AlgorithmType.RR) {
      results.sort((a, b) => a.arrivalTime - b.arrivalTime).forEach(p => {
        if (p.arrivalTime <= currentTime && !visited.has(p.id) && !completedProcesses.has(p.id) && !ioProcesses.has(p.id)) {
          rrQueue.push(p.id);
          visited.add(p.id);
        }
      });
    }

    // 3. Select Next Process
    const available = results.filter(p => 
      p.arrivalTime <= currentTime && 
      !completedProcesses.has(p.id) && 
      !ioProcesses.has(p.id)
    );

    if (available.length === 0) {
      currentTime++;
      lastProcessId = -1;
      continue;
    }

    let next: ProcessResult;
    if (lastProcessId !== -1 && (algorithm === AlgorithmType.FCFS || algorithm === AlgorithmType.SJF || algorithm === AlgorithmType.PRIORITY_NP)) {
      next = getProcessById(lastProcessId);
    } else if (algorithm === AlgorithmType.FCFS) {
      next = available.sort((a, b) => a.arrivalTime - b.arrivalTime)[0];
    } else if (algorithm === AlgorithmType.SJF) {
      next = available.sort((a, b) => a.burstTime - b.burstTime || a.arrivalTime - b.arrivalTime)[0];
    } else if (algorithm === AlgorithmType.SRTF) {
      next = available.sort((a, b) => a.remainingTime - b.remainingTime || a.arrivalTime - b.arrivalTime)[0];
    } else if (algorithm === AlgorithmType.PRIORITY_NP || algorithm === AlgorithmType.PRIORITY_P) {
      next = available.sort((a, b) => a.priority - b.priority || a.arrivalTime - b.arrivalTime)[0];
    } else { // RR
      if (rrQueue.length === 0) {
        currentTime++;
        lastProcessId = -1;
        continue;
      }
      const pId = rrQueue[0];
      next = getProcessById(pId);
    }

    // 4. Execute Process for 1 unit (or quantum for RR)
    if (next.responseTime === -1) next.responseTime = currentTime - next.arrivalTime;
    
    if (next.id !== lastProcessId) {
      next.startTime.push(currentTime);
      ganttChart.push({
        processId: next.id,
        startTime: currentTime,
        endTime: currentTime + 1,
        color: next.color
      });
    } else {
      ganttChart[ganttChart.length - 1].endTime = currentTime + 1;
    }

    let runTime = 1;
    if (algorithm === AlgorithmType.RR) {
      // In a unified 1-unit loop, we handle RR by checking quantum
      // But for simplicity in this loop, let's just do 1 unit and manage the queue
      const currentBurstInGantt = ganttChart[ganttChart.length - 1].endTime - ganttChart[ganttChart.length - 1].startTime;
      if (currentBurstInGantt >= quantum || next.remainingTime <= 1 || (next.ioBurstTime > 0 && next.remainingTime === Math.floor(next.burstTime / 2) + 1)) {
        rrQueue.shift();
        if (next.remainingTime > 1 && ! (next.ioBurstTime > 0 && next.remainingTime === Math.floor(next.burstTime / 2) + 1)) {
          // Will be added back later if not finished and not entering I/O
          // Actually, RR usually adds back AFTER other arrivals at the same time
        }
      }
    } else if (algorithm === AlgorithmType.FCFS || algorithm === AlgorithmType.SJF || algorithm === AlgorithmType.PRIORITY_NP) {
      // Non-preemptive: keep lastProcessId same until finished or I/O
    }

    next.remainingTime -= 1;
    currentTime += 1;
    lastProcessId = next.id;

    // 5. Check for I/O Entry
    if (next.ioBurstTime > 0 && !next.cpuBurst1Completed && next.remainingTime === Math.floor(next.burstTime / 2)) {
      next.cpuBurst1Completed = true;
      ioProcesses.add(next.id);
      next.ioPeriods.push({ startTime: currentTime, endTime: currentTime + next.ioBurstTime });
      lastProcessId = -1; // Force context switch
      if (algorithm === AlgorithmType.RR && rrQueue.includes(next.id)) {
        // Already shifted out above
      }
    } else if (next.remainingTime === 0) {
      next.completionTime = currentTime;
      next.turnaroundTime = next.completionTime - next.arrivalTime;
      next.waitingTime = next.turnaroundTime - next.burstTime - next.ioBurstTime;
      completedProcesses.add(next.id);
      lastProcessId = -1;
      if (algorithm === AlgorithmType.RR && rrQueue.includes(next.id)) {
        // Already shifted out
      }
    } else if (algorithm === AlgorithmType.RR && lastProcessId === -1) {
       // If RR and we just shifted out, add back to queue IF not finished and not in I/O
       if (!completedProcesses.has(next.id) && !ioProcesses.has(next.id)) {
         // Need to handle arrival order: new arrivals first, then the one that just finished its quantum
         // This is handled by the order of updateQueue and this check
         rrQueue.push(next.id);
       }
    }
  }

  const avgWT = results.reduce((acc, p) => acc + p.waitingTime, 0) / results.length;
  const avgTAT = results.reduce((acc, p) => acc + p.turnaroundTime, 0) / results.length;
  
  const totalBurst = processes.reduce((acc, p) => acc + p.burstTime, 0);
  const totalTime = ganttChart.length > 0 ? ganttChart[ganttChart.length - 1].endTime : 1;
  const cpuUtilization = (totalBurst / totalTime) * 100;

  return { results, ganttChart, averageWaitingTime: avgWT, averageTurnaroundTime: avgTAT, cpuUtilization };
};
