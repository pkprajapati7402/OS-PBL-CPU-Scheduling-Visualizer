'use client';

import { useState } from 'react';

// Types
interface Process {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority?: number;
  completionTime?: number;
  turnaroundTime?: number;
  waitingTime?: number;
  responseTime?: number;
}

interface GanttBlock {
  processId: string;
  startTime: number;
  endTime: number;
}

interface ScheduleResult {
  ganttChart: GanttBlock[];
  processes: Process[];
  avgWaitingTime: number;
  avgTurnaroundTime: number;
  avgResponseTime: number;
}

type Algorithm = 'FCFS' | 'SJF' | 'Priority' | 'RoundRobin';

// Scheduling Algorithms
function fcfs(processes: Process[]): ScheduleResult {
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const ganttChart: GanttBlock[] = [];
  let currentTime = 0;
  
  const result = sorted.map((process) => {
    const startTime = Math.max(currentTime, process.arrivalTime);
    const completionTime = startTime + process.burstTime;
    const turnaroundTime = completionTime - process.arrivalTime;
    const waitingTime = turnaroundTime - process.burstTime;
    const responseTime = startTime - process.arrivalTime;
    
    ganttChart.push({
      processId: process.id,
      startTime,
      endTime: completionTime,
    });
    
    currentTime = completionTime;
    
    return {
      ...process,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    };
  });
  
  return {
    ganttChart,
    processes: result,
    avgWaitingTime: result.reduce((sum, p) => sum + p.waitingTime!, 0) / result.length,
    avgTurnaroundTime: result.reduce((sum, p) => sum + p.turnaroundTime!, 0) / result.length,
    avgResponseTime: result.reduce((sum, p) => sum + p.responseTime!, 0) / result.length,
  };
}

function sjf(processes: Process[]): ScheduleResult {
  const ganttChart: GanttBlock[] = [];
  const completed: Process[] = [];
  const remaining = [...processes];
  let currentTime = 0;
  
  while (remaining.length > 0) {
    const available = remaining.filter(p => p.arrivalTime <= currentTime);
    
    if (available.length === 0) {
      currentTime = Math.min(...remaining.map(p => p.arrivalTime));
      continue;
    }
    
    const shortest = available.reduce((min, p) => 
      p.burstTime < min.burstTime ? p : min
    );
    
    const startTime = currentTime;
    const completionTime = startTime + shortest.burstTime;
    const turnaroundTime = completionTime - shortest.arrivalTime;
    const waitingTime = turnaroundTime - shortest.burstTime;
    const responseTime = startTime - shortest.arrivalTime;
    
    ganttChart.push({
      processId: shortest.id,
      startTime,
      endTime: completionTime,
    });
    
    completed.push({
      ...shortest,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    });
    
    currentTime = completionTime;
    remaining.splice(remaining.indexOf(shortest), 1);
  }
  
  return {
    ganttChart,
    processes: completed,
    avgWaitingTime: completed.reduce((sum, p) => sum + p.waitingTime!, 0) / completed.length,
    avgTurnaroundTime: completed.reduce((sum, p) => sum + p.turnaroundTime!, 0) / completed.length,
    avgResponseTime: completed.reduce((sum, p) => sum + p.responseTime!, 0) / completed.length,
  };
}

function priority(processes: Process[]): ScheduleResult {
  const ganttChart: GanttBlock[] = [];
  const completed: Process[] = [];
  const remaining = [...processes];
  let currentTime = 0;
  
  while (remaining.length > 0) {
    const available = remaining.filter(p => p.arrivalTime <= currentTime);
    
    if (available.length === 0) {
      currentTime = Math.min(...remaining.map(p => p.arrivalTime));
      continue;
    }
    
    const highest = available.reduce((min, p) => 
      (p.priority ?? Infinity) < (min.priority ?? Infinity) ? p : min
    );
    
    const startTime = currentTime;
    const completionTime = startTime + highest.burstTime;
    const turnaroundTime = completionTime - highest.arrivalTime;
    const waitingTime = turnaroundTime - highest.burstTime;
    const responseTime = startTime - highest.arrivalTime;
    
    ganttChart.push({
      processId: highest.id,
      startTime,
      endTime: completionTime,
    });
    
    completed.push({
      ...highest,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime,
    });
    
    currentTime = completionTime;
    remaining.splice(remaining.indexOf(highest), 1);
  }
  
  return {
    ganttChart,
    processes: completed,
    avgWaitingTime: completed.reduce((sum, p) => sum + p.waitingTime!, 0) / completed.length,
    avgTurnaroundTime: completed.reduce((sum, p) => sum + p.turnaroundTime!, 0) / completed.length,
    avgResponseTime: completed.reduce((sum, p) => sum + p.responseTime!, 0) / completed.length,
  };
}

function roundRobin(processes: Process[], quantum: number): ScheduleResult {
  const ganttChart: GanttBlock[] = [];
  const queue: Array<{ process: Process; remainingTime: number; firstRun: boolean }> = [];
  const completed: Process[] = [];
  const responseMap = new Map<string, number>();
  
  let currentTime = 0;
  let index = 0;
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  
  // Add first processes to queue
  while (index < sorted.length && sorted[index].arrivalTime <= currentTime) {
    queue.push({ process: sorted[index], remainingTime: sorted[index].burstTime, firstRun: true });
    index++;
  }
  
  while (queue.length > 0 || index < sorted.length) {
    if (queue.length === 0) {
      currentTime = sorted[index].arrivalTime;
      queue.push({ process: sorted[index], remainingTime: sorted[index].burstTime, firstRun: true });
      index++;
      continue;
    }
    
    const current = queue.shift()!;
    const startTime = currentTime;
    
    if (current.firstRun) {
      responseMap.set(current.process.id, currentTime - current.process.arrivalTime);
      current.firstRun = false;
    }
    
    const executeTime = Math.min(quantum, current.remainingTime);
    currentTime += executeTime;
    current.remainingTime -= executeTime;
    
    ganttChart.push({
      processId: current.process.id,
      startTime,
      endTime: currentTime,
    });
    
    // Add newly arrived processes
    while (index < sorted.length && sorted[index].arrivalTime <= currentTime) {
      queue.push({ process: sorted[index], remainingTime: sorted[index].burstTime, firstRun: true });
      index++;
    }
    
    if (current.remainingTime > 0) {
      queue.push(current);
    } else {
      const completionTime = currentTime;
      const turnaroundTime = completionTime - current.process.arrivalTime;
      const waitingTime = turnaroundTime - current.process.burstTime;
      const responseTime = responseMap.get(current.process.id) ?? 0;
      
      completed.push({
        ...current.process,
        completionTime,
        turnaroundTime,
        waitingTime,
        responseTime,
      });
    }
  }
  
  return {
    ganttChart,
    processes: completed,
    avgWaitingTime: completed.reduce((sum, p) => sum + p.waitingTime!, 0) / completed.length,
    avgTurnaroundTime: completed.reduce((sum, p) => sum + p.turnaroundTime!, 0) / completed.length,
    avgResponseTime: completed.reduce((sum, p) => sum + p.responseTime!, 0) / completed.length,
  };
}

export default function Home() {
  const [algorithm, setAlgorithm] = useState<Algorithm>('FCFS');
  const [processes, setProcesses] = useState<Process[]>([
    { id: 'P1', arrivalTime: 0, burstTime: 4, priority: 2 },
    { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
    { id: 'P3', arrivalTime: 2, burstTime: 1, priority: 3 },
  ]);
  const [quantum, setQuantum] = useState(2);
  const [result, setResult] = useState<ScheduleResult | null>(null);
  
  const addProcess = () => {
    const newId = `P${processes.length + 1}`;
    setProcesses([...processes, { id: newId, arrivalTime: 0, burstTime: 1, priority: 1 }]);
  };
  
  const updateProcess = (index: number, field: keyof Process, value: string) => {
    const updated = [...processes];
    const numValue = parseInt(value) || 0;
    updated[index] = { ...updated[index], [field]: numValue };
    setProcesses(updated);
  };
  
  const removeProcess = (index: number) => {
    setProcesses(processes.filter((_, i) => i !== index));
  };
  
  const simulate = () => {
    let scheduleResult: ScheduleResult;
    
    switch (algorithm) {
      case 'FCFS':
        scheduleResult = fcfs(processes);
        break;
      case 'SJF':
        scheduleResult = sjf(processes);
        break;
      case 'Priority':
        scheduleResult = priority(processes);
        break;
      case 'RoundRobin':
        scheduleResult = roundRobin(processes, quantum);
        break;
    }
    
    setResult(scheduleResult);
  };
  
  const getProcessColor = (processId: string) => {
    const colors = [
      'from-cyan-500 to-blue-500',
      'from-purple-500 to-pink-500',
      'from-green-500 to-emerald-500',
      'from-orange-500 to-red-500',
      'from-yellow-500 to-amber-500',
      'from-indigo-500 to-violet-500',
    ];
    const index = parseInt(processId.replace('P', '')) - 1;
    return colors[index % colors.length];
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white p-4 md:p-8">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-4">
            CPU Scheduling Simulator
          </h1>
          <p className="text-xl text-blue-200/80">
            Visualize Operating System Process Scheduling Algorithms
          </p>
        </div>
        
        {/* Algorithm Selector */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6 mb-8 shadow-2xl shadow-blue-500/20">
          <h2 className="text-2xl font-semibold mb-4 text-cyan-300">Select Algorithm</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {(['FCFS', 'SJF', 'Priority', 'RoundRobin'] as Algorithm[]).map((algo) => (
              <button
                key={algo}
                onClick={() => setAlgorithm(algo)}
                className={`p-4 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 ${
                  algorithm === algo
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 shadow-lg shadow-blue-500/50 border-2 border-cyan-400'
                    : 'bg-slate-800/50 border border-slate-700 hover:border-blue-500/50'
                }`}
              >
                {algo === 'RoundRobin' ? 'Round Robin' : algo}
              </button>
            ))}
          </div>
          
          {algorithm === 'RoundRobin' && (
            <div className="mt-4 flex items-center gap-4">
              <label className="text-blue-200">Time Quantum:</label>
              <input
                type="number"
                value={quantum}
                onChange={(e) => setQuantum(parseInt(e.target.value) || 1)}
                className="bg-slate-800 border border-blue-500/30 rounded-lg px-4 py-2 w-24 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                min="1"
              />
            </div>
          )}
        </div>
        
        {/* Process Input */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-6 mb-8 shadow-2xl shadow-purple-500/20">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-purple-300">Process Input</h2>
            <button
              onClick={addProcess}
              className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-2 rounded-xl font-medium hover:from-green-600 hover:to-emerald-700 transition-all transform hover:scale-105 shadow-lg shadow-green-500/30"
            >
              + Add Process
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-purple-500/30">
                <tr className="text-purple-300">
                  <th className="pb-3 px-2">Process ID</th>
                  <th className="pb-3 px-2">Arrival Time</th>
                  <th className="pb-3 px-2">Burst Time</th>
                  {algorithm === 'Priority' && <th className="pb-3 px-2">Priority</th>}
                  <th className="pb-3 px-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {processes.map((process, index) => (
                  <tr key={process.id} className="border-b border-slate-800">
                    <td className="py-3 px-2">
                      <input
                        type="text"
                        value={process.id}
                        onChange={(e) => updateProcess(index, 'id', e.target.value)}
                        className="bg-slate-800 border border-blue-500/30 rounded-lg px-3 py-2 w-20 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <input
                        type="number"
                        value={process.arrivalTime}
                        onChange={(e) => updateProcess(index, 'arrivalTime', e.target.value)}
                        className="bg-slate-800 border border-blue-500/30 rounded-lg px-3 py-2 w-24 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        min="0"
                      />
                    </td>
                    <td className="py-3 px-2">
                      <input
                        type="number"
                        value={process.burstTime}
                        onChange={(e) => updateProcess(index, 'burstTime', e.target.value)}
                        className="bg-slate-800 border border-blue-500/30 rounded-lg px-3 py-2 w-24 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        min="1"
                      />
                    </td>
                    {algorithm === 'Priority' && (
                      <td className="py-3 px-2">
                        <input
                          type="number"
                          value={process.priority ?? 1}
                          onChange={(e) => updateProcess(index, 'priority', e.target.value)}
                          className="bg-slate-800 border border-blue-500/30 rounded-lg px-3 py-2 w-24 focus:outline-none focus:ring-2 focus:ring-purple-500"
                          min="1"
                        />
                      </td>
                    )}
                    <td className="py-3 px-2">
                      <button
                        onClick={() => removeProcess(index)}
                        className="text-red-400 hover:text-red-300 font-medium transition-colors"
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <button
            onClick={simulate}
            className="mt-6 w-full bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 py-4 rounded-xl text-lg font-bold hover:from-purple-600 hover:via-pink-600 hover:to-red-600 transition-all transform hover:scale-[1.02] shadow-lg shadow-purple-500/50"
          >
            🚀 Simulate Scheduling
          </button>
        </div>
        
        {/* Results */}
        {result && (
          <div className="space-y-8 animate-fade-in">
            {/* Gantt Chart */}
            <div className="bg-slate-900/50 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-6 shadow-2xl shadow-cyan-500/20">
              <h2 className="text-2xl font-semibold mb-6 text-cyan-300">Gantt Chart</h2>
              
              <div className="mb-4">
                <div className="flex items-end h-64 gap-1">
                  {result.ganttChart.map((block, index) => {
                    const maxTime = Math.max(...result.ganttChart.map(b => b.endTime));
                    const width = ((block.endTime - block.startTime) / maxTime) * 100;
                    const height = 80;
                    
                    return (
                      <div
                        key={index}
                        className="relative group"
                        style={{ width: `${width}%` }}
                      >
                        <div
                          className={`bg-gradient-to-br ${getProcessColor(block.processId)} rounded-lg shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:scale-105`}
                          style={{ height: `${height}%` }}
                        >
                          <div className="h-full flex flex-col items-center justify-center text-white font-bold p-2">
                            <span className="text-lg">{block.processId}</span>
                            <span className="text-xs opacity-75">{block.endTime - block.startTime}ms</span>
                          </div>
                        </div>
                        
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-slate-800 border border-cyan-500/50 rounded-lg px-3 py-2 text-sm opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                          <div>{block.processId}</div>
                          <div className="text-cyan-300">Start: {block.startTime}</div>
                          <div className="text-cyan-300">End: {block.endTime}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {/* Timeline */}
                <div className="flex justify-between mt-2 text-sm text-blue-300">
                  {Array.from({ length: Math.max(...result.ganttChart.map(b => b.endTime)) + 1 }, (_, i) => i)
                    .filter((_, i, arr) => i % Math.max(1, Math.floor(arr.length / 10)) === 0 || i === arr.length - 1)
                    .map((time) => (
                      <span key={time} className="text-center">{time}</span>
                    ))}
                </div>
              </div>
            </div>
            
            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { label: 'Avg Waiting Time', value: result.avgWaitingTime.toFixed(2), color: 'cyan' },
                { label: 'Avg Turnaround Time', value: result.avgTurnaroundTime.toFixed(2), color: 'purple' },
                { label: 'Avg Response Time', value: result.avgResponseTime.toFixed(2), color: 'pink' },
              ].map((metric) => (
                <div
                  key={metric.label}
                  className={`bg-slate-900/50 backdrop-blur-xl border border-${metric.color}-500/30 rounded-2xl p-6 shadow-xl shadow-${metric.color}-500/20`}
                >
                  <div className={`text-${metric.color}-300 text-sm mb-2`}>{metric.label}</div>
                  <div className="text-4xl font-bold">{metric.value} <span className="text-lg text-gray-400">ms</span></div>
                </div>
              ))}
            </div>
            
            {/* Process Table */}
            <div className="bg-slate-900/50 backdrop-blur-xl border border-green-500/30 rounded-2xl p-6 shadow-2xl shadow-green-500/20">
              <h2 className="text-2xl font-semibold mb-6 text-green-300">Process Details</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="border-b border-green-500/30">
                    <tr className="text-green-300">
                      <th className="pb-3 px-2">Process</th>
                      <th className="pb-3 px-2">Arrival</th>
                      <th className="pb-3 px-2">Burst</th>
                      {algorithm === 'Priority' && <th className="pb-3 px-2">Priority</th>}
                      <th className="pb-3 px-2">Completion</th>
                      <th className="pb-3 px-2">Turnaround</th>
                      <th className="pb-3 px-2">Waiting</th>
                      <th className="pb-3 px-2">Response</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.processes.map((process) => (
                      <tr key={process.id} className="border-b border-slate-800 hover:bg-slate-800/30">
                        <td className="py-3 px-2">
                          <span className={`px-3 py-1 rounded-lg bg-gradient-to-r ${getProcessColor(process.id)} font-semibold`}>
                            {process.id}
                          </span>
                        </td>
                        <td className="py-3 px-2">{process.arrivalTime}</td>
                        <td className="py-3 px-2">{process.burstTime}</td>
                        {algorithm === 'Priority' && <td className="py-3 px-2">{process.priority}</td>}
                        <td className="py-3 px-2">{process.completionTime}</td>
                        <td className="py-3 px-2 text-cyan-300">{process.turnaroundTime}</td>
                        <td className="py-3 px-2 text-purple-300">{process.waitingTime}</td>
                        <td className="py-3 px-2 text-pink-300">{process.responseTime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}
