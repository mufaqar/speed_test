import React from 'react';

interface ResultCardProps {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  unit: string;
}

const ResultCard: React.FC<ResultCardProps> = ({ icon, title, value, unit }) => {
  return (
    <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-lg text-center transition-all duration-300 w-full">
      <div className="flex items-center justify-center gap-3">
        <div className="text-cyan-400">{icon}</div>
        <h3 className="text-lg font-bold text-cyan-400 tracking-widest">{title}</h3>
      </div>
      <div className="mt-4">
        <span className="font-roboto-mono text-4xl font-bold text-white tracking-wider">{value}</span>
        <span className="text-gray-400 ml-2">{unit}</span>
      </div>
    </div>
  );
};

export default ResultCard;
