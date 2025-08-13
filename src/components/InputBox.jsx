import React from 'react';
import styled from 'styled-components';

const Input = ({ value, onChange, placeholder }) => {
  return (
    <StyledWrapper>
      <textarea 
        placeholder={placeholder || "Job Description"} 
        className="input" 
        name="text"
        value={value}
        onChange={onChange}
        rows="6"
      />
    </StyledWrapper>
  );
}

const StyledWrapper = styled.div`
  display: flex;
  justify-content: center;
  margin: 20px 0;
  
  .input {
    max-width: 600px;
    width: 100%;
    min-height: 120px;
    background: radial-gradient(circle 80px at 80% -50%, #777777, #0f1111);
    border: 1px solid rgba(63, 233, 255, 0.3);
    padding: 20px 25px;
    border-radius: 15px;
    outline: none;
    color: #fff;
    font-size: 14px;
    font-weight: 300;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    transition: all 0.3s ease;
    resize: vertical;
    line-height: 1.5;
    position: relative;
  }

  .input::before {
    content: "";
    width: 100%;
    height: 100%;
    left: 0;
    top: 0;
    border-radius: 15px;
    background: radial-gradient(
      circle 60px at 0% 100%,
      #00e1ff1a,
      #0000ff11,
      transparent
    );
    position: absolute;
    pointer-events: none;
  }

  .input:focus {
    border-color: rgba(63, 233, 255, 0.6);
    box-shadow: 0 0 20px rgba(63, 233, 255, 0.3);
    animation: rotateShadow 2s infinite linear;
  }

  .input::placeholder {
    color: rgba(255, 255, 255, 0.6);
  }

  @keyframes rotateShadow {
    0% {
      box-shadow: -2px -2px 8px 1px rgba(63, 233, 255, 0.3), 2px 2px 8px 1px rgba(0, 81, 255, 0.3);
    }
    25% {
      box-shadow: -2px 2px 8px 1px rgba(63, 233, 255, 0.3), 2px -2px 8px 1px rgba(0, 81, 255, 0.3);
    }
    50% {
      box-shadow: 2px 2px 8px 1px rgba(63, 233, 255, 0.3), -2px -2px 8px 1px rgba(0, 81, 255, 0.3);
    }
    75% {
      box-shadow: 2px -2px 8px 1px rgba(63, 233, 255, 0.3), -2px 2px 8px 1px rgba(0, 81, 255, 0.3);
    }
    100% {
      box-shadow: -2px -2px 8px 1px rgba(63, 233, 255, 0.3), 2px 2px 8px 1px rgba(0, 81, 255, 0.3);
    }
  }`;

export default Input;
