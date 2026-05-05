import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
}

const Logo: React.FC<LogoProps> = ({ className }) => {
  return (
    <div className={`inline-flex items-center rounded-sm overflow-hidden ${className}`}>
      <svg
        width="420"
        height="85"
        viewBox="0 0 420 85"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
      >
        {/* Main Background - Vibrant Green */}
        <rect width="420" height="85" fill="#00D000" />
        
        {/* White Square Container */}
        <rect x="8" y="8" width="69" height="69" fill="white" />
        
        {/* Yellow N - Bold Block Style */}
        <text 
          x="42.5" 
          y="62" 
          fontFamily="Inter, system-ui, -apple-system, sans-serif" 
          fontWeight="900" 
          fontSize="68" 
          textAnchor="middle" 
          fill="#FFB800"
          style={{ letterSpacing: "-0.05em" }}
        >
          N
        </text>
        
        {/* GLOW ENERGY Text - Aligned with user measurement intent */}
        <text 
          x="92" 
          y="56" 
          fontFamily="Inter, system-ui, -apple-system, sans-serif" 
          fontWeight="900" 
          fontSize="38" 
          fill="white"
          style={{ letterSpacing: "0.05em" }}
        >
          GLOW ENERGY
        </text>
      </svg>
    </div>
  );
};

export default Logo;
