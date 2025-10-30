import React, { useState, useEffect } from 'react';
import { Sun } from 'lucide-react';

const Level2 = ({ onComplete, onGameOver }) => {
  const [timeLeft, setTimeLeft] = useState(90);
  const [panels, setPanels] = useState([
    { id: 1, pieces: [false, false, false, false], active: false },
    { id: 2, pieces: [false, false, false, false], active: false },
    { id: 3, pieces: [false, false, false, false], active: false }
  ]);
  const [draggedPiece, setDraggedPiece] = useState(null);
  const [availablePieces, setAvailablePieces] = useState(12);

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
    const updatedPanels = panels.map(panel => ({
      ...panel,
      active: panel.pieces.every(p => p)
    }));
    setPanels(updatedPanels);

    if (updatedPanels.every(panel => panel.active)) {
      playSound('victory');
      setTimeout(() => onComplete(), 500);
    }
  }, [panels]);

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

  const handlePieceDrop = (panelId, pieceIndex) => {
    if (availablePieces > 0) {
      setPanels(panels.map(panel => {
        if (panel.id === panelId) {
          const newPieces = [...panel.pieces];
          if (!newPieces[pieceIndex]) {
            newPieces[pieceIndex] = true;
            setAvailablePieces(availablePieces - 1);
            playSound('click');
          }
          return { ...panel, pieces: newPieces };
        }
        return panel;
      }));
    }
  };

  return (
    <div className="level-screen level2">
      <div className="level-header">
        <h2 className="pixel-title">Laboratório Solar</h2>
        <div className="timer">Tempo: {timeLeft}s</div>
      </div>

      <div className="level2-content">
        <div className="solar-panels-grid">
          {panels.map(panel => (
            <div key={panel.id} className={`solar-panel ${panel.active ? 'active' : ''}`}>
              <div className="panel-grid">
                {panel.pieces.map((placed, idx) => (
                  <div
                    key={idx}
                    className={`panel-slot ${placed ? 'filled' : ''}`}
                    onClick={() => handlePieceDrop(panel.id, idx)}
                  >
                    {placed && <div className="solar-cell"></div>}
                  </div>
                ))}
              </div>
              {panel.active && (
                <div className="panel-glow">
                  <Sun size={24} />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pieces-available">
          <p>Peças disponíveis: {availablePieces}</p>
          <p className="hint">Clique nos slots vazios para adicionar peças</p>
        </div>
      </div>

      <div className="progress-text">
        {panels.filter(p => p.active).length} / 3 painéis montados
      </div>
    </div>
  );
};

export default Level2;