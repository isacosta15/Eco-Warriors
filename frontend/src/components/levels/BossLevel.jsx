import React, { useState, useEffect } from 'react';
import { Sun, Wind, Droplets, Trash2, Zap } from 'lucide-react';

const BossLevel = ({ onComplete, onGameOver, character }) => {
  const [bossHP, setBossHP] = useState(100);
  const [playerHP, setPlayerHP] = useState(3);
  const [selectedPower, setSelectedPower] = useState(null);
  const [projectiles, setProjectiles] = useState([]);
  const [bossAttacking, setBossAttacking] = useState(false);

  useEffect(() => {
    const bossAttackInterval = setInterval(() => {
      if (bossHP > 0) {
        setBossAttacking(true);
        setTimeout(() => {
          setBossAttacking(false);
          setPlayerHP(prev => {
            const newHP = prev - 1;
            if (newHP <= 0) {
              playSound('defeat');
              onGameOver();
            }
            return newHP;
          });
        }, 500);
      }
    }, 4000);

    return () => clearInterval(bossAttackInterval);
  }, [bossHP]);

  useEffect(() => {
    if (bossHP <= 0) {
      playSound('victory');
      setTimeout(() => onComplete(), 1000);
    }
  }, [bossHP]);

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
    } else if (type === 'attack') {
      oscillator.frequency.value = 400;
      gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.2);
    }
  };

  const attack = () => {
    if (selectedPower && bossHP > 0) {
      playSound('attack');
      const newProjectile = {
        id: Date.now(),
        power: selectedPower,
        position: 0
      };
      setProjectiles([...projectiles, newProjectile]);

      setTimeout(() => {
        setBossHP(prev => Math.max(0, prev - 10));
        setProjectiles(prev => prev.filter(p => p.id !== newProjectile.id));
      }, 500);
    }
  };

  const powers = [
    { id: 'solar', name: 'Solar', icon: Sun, color: '#f59e0b' },
    { id: 'wind', name: 'Vento', icon: Wind, color: '#3b82f6' },
    { id: 'water', name: 'Água', icon: Droplets, color: '#06b6d4' },
    { id: 'recycle', name: 'Reciclagem', icon: Trash2, color: '#10b981' }
  ];

  return (
    <div className="level-screen boss-level">
      <div className="level-header">
        <h2 className="pixel-title boss-title">BATALHA FINAL</h2>
        <div className="player-hp">
          <span>Vida: </span>
          {[...Array(3)].map((_, i) => (
            <span key={i} className={`heart ${i < playerHP ? 'active' : ''}`}>♥</span>
          ))}
        </div>
      </div>

      <div className="boss-area">
        <div className={`boss ${bossAttacking ? 'attacking' : ''} ${bossHP <= 0 ? 'defeated' : ''}`}>
          <div className="boss-sprite"></div>
          <div className="boss-name">Jair, o Poluidor</div>
          <div className="boss-hp-bar">
            <div className="boss-hp-fill" style={{ width: `${bossHP}%` }}></div>
          </div>
          <div className="boss-hp-text">{bossHP} HP</div>
        </div>

        {projectiles.map(proj => (
          <div key={proj.id} className="projectile" style={{ left: '10%' }}>
            <Zap size={24} color={powers.find(p => p.id === proj.power)?.color} />
          </div>
        ))}
      </div>

      <div className="player-area">
        <div className={`player-character ${character}`}></div>
        <div className="powers-panel">
          <p className="pixel-text">Escolha seu poder:</p>
          <div className="powers-grid">
            {powers.map(power => {
              const Icon = power.icon;
              return (
                <button
                  key={power.id}
                  className={`power-button ${selectedPower === power.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPower(power.id)}
                  style={{ borderColor: power.color }}
                >
                  <Icon size={20} color={power.color} />
                  <span>{power.name}</span>
                </button>
              );
            })}
          </div>
          <button 
            className="attack-button pixel-button"
            onClick={attack}
            disabled={!selectedPower || bossHP <= 0}
          >
            ATACAR!
          </button>
        </div>
      </div>

      {bossHP <= 0 && (
        <div className="boss-defeated">
          Jair foi derrotado! A natureza venceu!
        </div>
      )}
    </div>
  );
};

export default BossLevel;