import React, { useState, useEffect } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';

const Level1 = ({ onComplete, onGameOver }) => {
  const [timeLeft, setTimeLeft] = useState(60);
  const [items, setItems] = useState([
    { id: 1, type: 'plastic', name: 'Garrafa Plástica', placed: false },
    { id: 2, type: 'metal', name: 'Lata de Alumínio', placed: false },
    { id: 3, type: 'organic', name: 'Casca de Banana', placed: false },
    { id: 4, type: 'plastic', name: 'Sacola Plástica', placed: false },
    { id: 5, type: 'metal', name: 'Lata de Conserva', placed: false },
    { id: 6, type: 'organic', name: 'Resto de Comida', placed: false }
  ]);
  const [draggedItem, setDraggedItem] = useState(null);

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
    if (items.every(item => item.placed)) {
      playSound('victory');
      setTimeout(() => onComplete(), 500);
    }
  }, [items]);

  const playSound = (type) => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'victory') {
      oscillator.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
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
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    }
  };

  const handleDragStart = (item) => {
    setDraggedItem(item);
    playSound('click');
  };

  const handleDrop = (binType) => {
    if (draggedItem && draggedItem.type === binType) {
      setItems(items.map(item => 
        item.id === draggedItem.id ? { ...item, placed: true } : item
      ));
      playSound('click');
    }
    setDraggedItem(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  return (
    <div className="level-screen level1">
      <div className="level-header">
        <h2 className="pixel-title">Porão do Descarte</h2>
        <div className="timer">Tempo: {timeLeft}s</div>
      </div>
      
      <div className="level1-content">
        <div className="items-container">
          {items.filter(item => !item.placed).map(item => (
            <div
              key={item.id}
              className={`recyclable-item ${item.type}`}
              draggable
              onDragStart={() => handleDragStart(item)}
            >
              <Trash2 size={20} />
              <span>{item.name}</span>
            </div>
          ))}
        </div>

        <div className="bins-container">
          <div
            className="bin plastic-bin"
            onDrop={() => handleDrop('plastic')}
            onDragOver={handleDragOver}
          >
            <div className="bin-icon"></div>
            <span>Plástico</span>
          </div>
          <div
            className="bin metal-bin"
            onDrop={() => handleDrop('metal')}
            onDragOver={handleDragOver}
          >
            <div className="bin-icon"></div>
            <span>Metal</span>
          </div>
          <div
            className="bin organic-bin"
            onDrop={() => handleDrop('organic')}
            onDragOver={handleDragOver}
          >
            <div className="bin-icon"></div>
            <span>Orgânico</span>
          </div>
        </div>
      </div>

      <div className="progress-text">
        {items.filter(i => i.placed).length} / {items.length} itens reciclados
      </div>
    </div>
  );
};

export default Level1;