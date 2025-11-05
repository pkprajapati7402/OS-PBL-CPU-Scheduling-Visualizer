# CPU Scheduling Simulator 🚀

A modern, futuristic dashboard to visualize Operating System CPU Scheduling Algorithms with interactive Gantt charts and comprehensive metrics.

![CPU Scheduling Simulator](https://img.shields.io/badge/Next.js-16.0-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8?style=for-the-badge&logo=tailwind-css)

## Features ✨

### Supported Algorithms
- **FCFS (First Come First Serve)** - Processes are executed in order of arrival
- **SJF (Shortest Job First)** - Non-preemptive algorithm that selects the process with shortest burst time
- **Priority Scheduling** - Processes are executed based on priority (lower number = higher priority)
- **Round Robin** - Time-shared algorithm with configurable time quantum

### Interactive Input
- **Dynamic Process Management**: Add or remove processes on the fly
- **Custom Parameters**: Configure for each process:
  - Process ID
  - Arrival Time
  - Burst Time (CPU Time)
  - Priority (for Priority Scheduling)
- **Time Quantum**: Adjustable for Round Robin algorithm

### Visualizations 📊

#### Gantt Chart
- Color-coded process blocks with gradient effects
- Interactive hover tooltips showing start/end times
- Proportional width representation of execution time
- Timeline with time markers

#### Performance Metrics
- **Average Waiting Time**: Average time processes spend in ready queue
- **Average Turnaround Time**: Average total time from arrival to completion
- **Average Response Time**: Average time from arrival to first execution

#### Process Details Table
- Comprehensive view of all processes
- Shows: Arrival, Burst, Completion, Turnaround, Waiting, and Response times
- Color-coded process identifiers matching Gantt chart

### Design 🎨
- **Futuristic UI**: Gradient backgrounds with glassmorphism effects
- **Responsive Layout**: Works seamlessly on desktop, tablet, and mobile
- **Dark Theme**: Eye-friendly dark mode with vibrant accent colors
- **Smooth Animations**: Fade-in effects and hover interactions
- **Animated Background**: Pulsing gradient orbs for visual appeal

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm, yarn, pnpm, or bun

### Installation

```bash
# Clone the repository or use the existing project
cd osprocessviz

# Install dependencies
npm install
```

### Run Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the simulator.

### Building for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

## Usage Guide 📖

1. **Select an Algorithm**: Choose from FCFS, SJF, Priority, or Round Robin
2. **Configure Time Quantum** (Round Robin only): Set the time slice duration
3. **Add Processes**: Click "Add Process" to create new processes
4. **Enter Process Details**:
   - Set arrival time (when process enters ready queue)
   - Set burst time (CPU time required)
   - Set priority (for Priority scheduling, lower number = higher priority)
5. **Simulate**: Click "🚀 Simulate Scheduling" to run the algorithm
6. **View Results**:
   - Gantt Chart shows execution timeline
   - Metrics cards display average times
   - Process table shows detailed statistics

## Examples 💡

### FCFS Example
```
P1: Arrival=0, Burst=4
P2: Arrival=1, Burst=3
P3: Arrival=2, Burst=1

Result: Processes execute in order P1 → P2 → P3
```

### Round Robin Example
```
Time Quantum: 2
P1: Arrival=0, Burst=5
P2: Arrival=1, Burst=3
P3: Arrival=2, Burst=1

Result: Time-shared execution with context switching
```

### Priority Example
```
P1: Arrival=0, Burst=4, Priority=2
P2: Arrival=1, Burst=3, Priority=1 (Highest)
P3: Arrival=2, Burst=1, Priority=3

Result: P2 executes first due to highest priority
```

## Technology Stack 🛠️

- **Framework**: [Next.js 16](https://nextjs.org) with App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI**: React 19 with Client Components
- **Font Optimization**: Next.js Font Optimization

## Algorithm Details 📚

### FCFS (First Come First Serve)
- **Type**: Non-preemptive
- **Characteristics**: Simple and easy to understand
- **Drawback**: Can cause convoy effect (short processes wait for long ones)
- **Best for**: Batch systems with similar process lengths

### SJF (Shortest Job First)
- **Type**: Non-preemptive
- **Characteristics**: Minimizes average waiting time
- **Drawback**: Requires knowing burst time in advance
- **Best for**: Systems where process time is predictable

### Priority Scheduling
- **Type**: Non-preemptive
- **Characteristics**: Each process has a priority number
- **Drawback**: Can cause starvation for low-priority processes
- **Best for**: Systems with varying importance levels

### Round Robin
- **Type**: Preemptive
- **Characteristics**: Time quantum determines CPU time slice
- **Drawback**: Overhead from context switching
- **Best for**: Time-sharing systems requiring fair allocation

## Performance Metrics Explained 📈

- **Completion Time**: Time when process finishes execution
- **Turnaround Time**: Completion Time - Arrival Time (total time in system)
- **Waiting Time**: Turnaround Time - Burst Time (time spent waiting)
- **Response Time**: First execution time - Arrival Time (time to first response)

## Project Structure

```
osprocessviz/
├── app/
│   ├── page.tsx          # Main CPU scheduler component
│   ├── layout.tsx        # Root layout
│   └── globals.css       # Global styles
├── public/               # Static assets
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript configuration
├── tailwind.config.ts    # Tailwind configuration
└── README.md            # This file
```

## Learn More

To learn more about the technologies used:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API
- [Operating System Scheduling](https://www.geeksforgeeks.org/cpu-scheduling-in-operating-systems/) - understanding CPU scheduling
- [Tailwind CSS](https://tailwindcss.com/docs) - utility-first CSS framework

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## License 📄

MIT License - feel free to use this for educational purposes!

## Contributing 🤝

Contributions, issues, and feature requests are welcome! Feel free to check issues page.

---

**Note**: This is an educational tool for understanding CPU scheduling algorithms. Real operating systems use more complex scheduling mechanisms with many additional factors like I/O operations, process priorities, and multi-level feedback queues.
