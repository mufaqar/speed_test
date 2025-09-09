import React from 'react';
import { TestStatus } from '../types';

interface SpeedGaugeProps {
  status: TestStatus;
  speed: number;
}

// Non-linear scale for better visualization of a wide range of speeds
const speedPoints = [0, 1, 2, 5, 10, 20, 30, 50, 75, 100, 200, 500];
const anglePoints = [0, 20, 30, 50, 65, 80, 90, 105, 120, 135, 155, 180];

const speedToAngle = (speed: number) => {
  if (speed <= speedPoints[0]) return anglePoints[0];
  if (speed >= speedPoints[speedPoints.length - 1]) return anglePoints[anglePoints.length - 1];

  const i = speedPoints.findIndex(p => p > speed) - 1;
  const speedStart = speedPoints[i];
  const speedEnd = speedPoints[i + 1];
  const angleStart = anglePoints[i];
  const angleEnd = anglePoints[i + 1];

  const speedRange = speedEnd - speedStart;
  const angleRange = angleEnd - angleStart;
  
  const percentage = (speed - speedStart) / speedRange;
  return angleStart + (percentage * angleRange);
};

const GaugeArc: React.FC<{ startAngle: number, endAngle: number, colorClass: string }> = ({ startAngle, endAngle, colorClass }) => {
    const start = {
        x: 50 - 40 * Math.cos((startAngle - 90) * Math.PI / 180),
        y: 50 - 40 * Math.sin((startAngle - 90) * Math.PI / 180)
    };
    const end = {
        x: 50 - 40 * Math.cos((endAngle - 90) * Math.PI / 180),
        y: 50 - 40 * Math.sin((endAngle - 90) * Math.PI / 180)
    };
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    const d = `M ${start.x} ${start.y} A 40 40 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
    
    return <path d={d} className={colorClass} strokeWidth="8" strokeLinecap="round" fill="none" />;
};


const SpeedGauge: React.FC<SpeedGaugeProps> = ({ status, speed }) => {
  const angle = speedToAngle(speed);
  const isTesting = status === TestStatus.Download || status === TestStatus.Upload;

  const getStatusText = () => {
    switch (status) {
        case TestStatus.Download: return 'DOWNLOAD';
        case TestStatus.Upload: return 'UPLOAD';
        default: return 'Mbps';
    }
  };

  return (
    <div className="relative w-full max-w-md mx-auto aspect-square">
      <svg viewBox="0 0 100 60" className="w-full h-auto">
        <GaugeArc startAngle={0} endAngle={180} colorClass="text-gray-700" />
        <GaugeArc startAngle={0} endAngle={angle} colorClass="text-cyan-400" />
        {/* Needle */}
        <g transform={`rotate(${angle} 50 50)`} style={{ transition: 'transform 0.5s ease-out' }}>
            <path d="M 50 50 L 50 15" stroke="white" strokeWidth="1.5" />
            <circle cx="50" cy="50" r="3" fill="white" />
        </g>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-end pb-4 sm:pb-8 md:pb-12">
        <div className="text-center">
          <span className={`font-roboto-mono font-bold text-white transition-all duration-300 ${isTesting ? 'text-6xl md:text-7xl' : 'text-7xl md:text-8xl'}`}>
            {speed.toFixed(isTesting ? 0 : 2)}
          </span>
          <span className="block text-cyan-400 font-bold tracking-widest mt-1 text-xl">{getStatusText()}</span>
        </div>
      </div>
    </div>
  );
};

export default SpeedGauge;
