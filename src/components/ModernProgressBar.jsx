import React from 'react';
import styled from 'styled-components';

const ModernProgressBar = ({ progress = 0, label }) => {
  return (
    <BarWrapper>
      <div className="bar-bg">
        <div
          className="bar-fill"
          style={{ width: `${progress}%` }}
        />
        <div className="bar-glow" style={{ left: `calc(${progress}% - 24px)` }} />
      </div>
      <div className="bar-label">{label || `${progress}% completed`}</div>
    </BarWrapper>
  );
};

const BarWrapper = styled.div`
  width: 100%;
  .bar-bg {
    width: 100%;
    height: 14px;
    background: #22304a;
    border-radius: 7px;
    position: relative;
    overflow: hidden;
    margin-bottom: 12px;
  }
  .bar-fill {
    height: 100%;
    border-radius: 7px;
    background: linear-gradient(90deg, #6ea8fe 0%, #3576e6 100%);
    transition: width 0.4s cubic-bezier(0.4,0,0.2,1);
    position: relative;
    z-index: 2;
  }
  .bar-glow {
    position: absolute;
    top: 50%;
    width: 48px;
    height: 48px;
    pointer-events: none;
    border-radius: 50%;
    background: radial-gradient(circle, #6ea8fe55 0%, transparent 70%);
    transform: translateY(-50%);
    z-index: 1;
    filter: blur(2px);
  }
  .bar-label {
    text-align: center;
    color: #b8c7e0;
    font-size: 0.95rem;
    font-weight: 400;
    letter-spacing: 0.01em;
    margin-top: 0.25rem;
    font-family: 'Inter', 'Segoe UI', 'system-ui', Arial, sans-serif;
    line-height: 1.2;
  }
`;

export default ModernProgressBar; 