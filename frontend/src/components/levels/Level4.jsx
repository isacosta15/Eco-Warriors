import React, { useState, useEffect } from 'react';
import { Droplets } from 'lucide-react';

const Level4 = ({ onComplete, onGameOver }) => {
  const [timeLeft, setTimeLeft] = useState(120);
  const [grid, setGrid] = useState([
    [{ type: 'straight', rotation: 0 }, { type: 'corner', rotation: 0 }, { type: 'straight', rotation: 90 }],
    [{ type: 'straight', rotation: 90 }, { type: 'corner', rotation: 90 }, { type: 'corner', rotation: 180 }],
    [{ type: 'corner', rotation: 270 }, { type: 'straight', rotation: 0 }, { type: 'straight', rotation: 0 }]
  ]);
  const [waterFlowing, setWaterFlowing] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          playSound('defeat');
          onGameOver();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    checkWaterFlow();
  }, [grid]);

  const playSound = (type) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'victory') {
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } else if (type === 'defeat') {
      oscillator.frequency.value = 200;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } else if (type === 'click') {
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    }
  };

  const checkWaterFlow = () => {
    // Simplified water flow check - start from top-left (0,0) and try to reach bottom-right (2,2)
    const targetRotations = [
      [0, 0, 90],
      [90, 90, 180],
      [270, 0, 0]
    ];

    let matches = 0;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (grid[i][j].rotation === targetRotations[i][j]) {
          matches++;
        }
      }
    }

    if (matches === 9) {
      setWaterFlowing(true);
      playSound('victory');
      setTimeout(() => onComplete(), 1000);
    } else {
      setWaterFlowing(false);
    }
  };

  const rotatePipe = (row, col) => {
    playSound('click');
    const newGrid = grid.map((r, i) =>
      r.map((pipe, j) => {
        if (i === row && j === col) {
          return { ...pipe, rotation: (pipe.rotation + 90) % 360 };
        }
        return pipe;
      })
    );
    setGrid(newGrid);
  };

  return (
    <div className="level-screen level4">
      <div className="level-header">
        <h2 className="pixel-title">Estação da Água</h2>
        <div className="timer">Tempo: {timeLeft}s</div>
      </div>

      <div className="level4-content">
        <div className="water-source">
          <Droplets size={24} />
          <span>Fonte</span>
        </div>

        <div className="pipes-grid">
          {grid.map((row, i) => (
            <div key={i} className="pipe-row">
              {row.map((pipe, j) => (
                <div
                  key={j}
                  className={`pipe ${pipe.type} ${waterFlowing ? 'flowing' : ''}`}
                  style={{ transform: `rotate(${pipe.rotation}deg)` }}
                  onClick={() => rotatePipe(i, j)}
                >
                  <div className="pipe-inner"></div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="water-reservoir">
          <div className={`reservoir ${waterFlowing ? 'filled' : ''}`}>
            <Droplets size={24} />
          </div>
          <span>Reservatório</span>
        </div>

        <p className="hint">Clique nos canos para girá-los e conectar o fluxo de água</p>
      </div>

      {waterFlowing && (
        <div className="success-message">
          Água fluindo com sucesso!
        </div>
      )}
    </div>
  );
};

export default Level4;