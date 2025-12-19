
import React from 'react';

interface WheelProps {
  winningNumbers: number[];
  rotation: number;
  isSpinning: boolean;
  highlightWinning: boolean;
}

const Wheel: React.FC<WheelProps> = ({ winningNumbers, rotation, isSpinning, highlightWinning }) => {
  const segments = Array.from({ length: 12 }, (_, i) => i + 1);
  const radius = 150;
  const centerX = 200;
  const centerY = 200;

  return (
    <div className="relative w-full max-w-[400px] aspect-square flex items-center justify-center">
      {/* Pointer */}
      <div className="absolute top-0 z-20 -translate-y-2">
        <div className="w-8 h-8 bg-red-500 clip-path-triangle" style={{ clipPath: 'polygon(50% 100%, 0% 0%, 100% 0%)' }} />
      </div>

      {/* The Wheel */}
      <svg
        viewBox="0 0 400 400"
        className={`w-full h-full drop-shadow-2xl transition-transform duration-[5000ms] cubic-bezier(0.15, 0, 0.15, 1)`}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <circle cx={centerX} cy={centerY} r={radius + 10} fill="#1e293b" stroke="#64748b" strokeWidth="8" />
        
        {segments.map((num, i) => {
          const startAngle = (i * 360) / 12;
          const endAngle = ((i + 1) * 360) / 12;
          const isWinning = winningNumbers.includes(num);
          
          const x1 = centerX + radius * Math.cos((Math.PI * (startAngle - 90)) / 180);
          const y1 = centerY + radius * Math.sin((Math.PI * (startAngle - 90)) / 180);
          const x2 = centerX + radius * Math.cos((Math.PI * (endAngle - 90)) / 180);
          const y2 = centerY + radius * Math.sin((Math.PI * (endAngle - 90)) / 180);

          const pathData = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z`;

          return (
            <g key={num}>
              <path
                d={pathData}
                fill={isWinning && highlightWinning ? '#fbbf24' : (i % 2 === 0 ? '#334155' : '#1e293b')}
                stroke="#475569"
                strokeWidth="1"
                className="transition-colors duration-500"
              />
              <text
                x={centerX + (radius * 0.75) * Math.cos((Math.PI * (startAngle + 15 - 90)) / 180)}
                y={centerY + (radius * 0.75) * Math.sin((Math.PI * (startAngle + 15 - 90)) / 180)}
                fill={isWinning && highlightWinning ? '#000' : '#f8fafc'}
                fontSize="18"
                fontWeight="bold"
                textAnchor="middle"
                alignmentBaseline="middle"
                transform={`rotate(${startAngle + 15}, ${centerX + (radius * 0.75) * Math.cos((Math.PI * (startAngle + 15 - 90)) / 180)}, ${centerY + (radius * 0.75) * Math.sin((Math.PI * (startAngle + 15 - 90)) / 180)})`}
              >
                {num}
              </text>
            </g>
          );
        })}
        
        {/* Center hub */}
        <circle cx={centerX} cy={centerY} r="15" fill="#f8fafc" stroke="#64748b" strokeWidth="4" />
      </svg>
    </div>
  );
};

export default Wheel;
