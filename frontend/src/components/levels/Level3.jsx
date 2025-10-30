import React, { useState, useEffect } from 'react';
import { Wind } from 'lucide-react';

const Level3 = ({ onComplete, onGameOver }) => {
  const [timeLeft, setTimeLeft] = useState(90);
  const [turbines, setTurbines] = useState([
    { id: 1, blades: [false, false, false], active: false },
    { id: 2, blades: [false, false, false], active: false },
    { id: 3, blades: [false, false, false], active: false }
  ]);
  const [availableBlades, setAvailableBlades] = useState(9);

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
    const updatedTurbines = turbines.map(turbine => ({
      ...turbine,
      active: turbine.blades.every(b => b)
    }));
    setTurbines(updatedTurbines);

    if (updatedTurbines.every(turbine => turbine.active)) {
      playSound('victory');
      setTimeout(() => onComplete(), 500);
    }
  }, [turbines]);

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

  const handleBladeClick = (turbineId, bladeIndex) => {
    if (availableBlades > 0) {
      setTurbines(turbines.map(turbine => {
        if (turbine.id === turbineId) {
          const newBlades = [...turbine.blades];
          if (!newBlades[bladeIndex]) {
            newBlades[bladeIndex] = true;
            setAvailableBlades(availableBlades - 1);
            playSound('click');
          }
          return { ...turbine, blades: newBlades };
        }
        return turbine;
      }));
    }
  };

  return (
    <div className="level-screen level3">
      <div className="level-header">
        <h2 className="pixel-title">Galpão dos Ventos</h2>
        <div className="timer">Tempo: {timeLeft}s</div>
      </div>

      <div className="level3-content">
        <div className="turbines-grid">
          {turbines.map(turbine => (
            <div key={turbine.id} className="turbine-container">
              <div className={`turbine ${turbine.active ? 'spinning' : ''}`}>
                {turbine.blades.map((placed, idx) => (
                  <div
                    key={idx}
                    className={`blade blade-${idx} ${placed ? 'placed' : 'empty'}`}
                    onClick={() => handleBladeClick(turbine.id, idx)}
                    style={{ transform: `rotate(${idx * 120}deg)` }}
                  >
                    {!placed && <div className="blade-slot">+</div>}
                  </div>
                ))}
                <div className="turbine-center">
                  <Wind size={20} />
                </div>
              </div>
              <div className="turbine-base"></div>
            </div>
          ))}
        </div>

        <div className="blades-available">
          <p>Pás disponíveis: {availableBlades}</p>
          <p className="hint">Clique nos slots vazios para adicionar pás</p>
        </div>
      </div>

      <div className="progress-text">
        {turbines.filter(t => t.active).length} / 3 turbinas funcionando
      </div>
    </div>
  );
};

export default Level3;