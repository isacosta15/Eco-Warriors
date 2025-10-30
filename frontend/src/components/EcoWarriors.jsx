import React, { useState, useEffect } from 'react';
import '../styles/EcoWarriors.css';
import { Play, Settings, BookOpen, ArrowLeft } from 'lucide-react';
import Level1 from './levels/Level1';
import Level2 from './levels/Level2';
import Level3 from './levels/Level3';
import Level4 from './levels/Level4';
import BossLevel from './levels/BossLevel';

const EcoWarriors = () => {
  const [scene, setScene] = useState('menu');
  const [character, setCharacter] = useState(null);
  const [currentLevel, setCurrentLevel] = useState(null);
  const [completedLevels, setCompletedLevels] = useState([]);
  const [storyIndex, setStoryIndex] = useState(0);

  const storyText = [
    "Você é herdeiro(a) de uma empresa familiar fundada com ideais sustentáveis...",
    "Mas Jair, o Poluidor, um antigo 'amigo da família', corrompeu tudo.",
    "Ele transformou a empresa em uma máquina de destruição ambiental.",
    "O IBAMA ameaça fechar a empresa definitivamente por crimes ecológicos.",
    "Sua missão: subir os andares e restaurar cada setor antes que seja tarde demais!"
  ];

  useEffect(() => {
    const saved = localStorage.getItem('ecoWarriorsProgress');
    if (saved) {
      const data = JSON.parse(saved);
      setCompletedLevels(data.completedLevels || []);
      setCharacter(data.character || null);
    }
  }, []);

  useEffect(() => {
    if (character) {
      localStorage.setItem('ecoWarriorsProgress', JSON.stringify({
        character,
        completedLevels
      }));
    }
  }, [character, completedLevels]);

  const selectCharacter = (char) => {
    setCharacter(char);
    setScene('story');
  };

  const completeLevel = (levelNum) => {
    if (!completedLevels.includes(levelNum)) {
      setCompletedLevels([...completedLevels, levelNum]);
    }
    if (levelNum === 5) {
      setScene('victory');
    } else {
      setScene('building');
    }
    setCurrentLevel(null);
  };

  const gameOver = () => {
    setScene('gameover');
    setCurrentLevel(null);
  };

  const resetGame = () => {
    localStorage.removeItem('ecoWarriorsProgress');
    setCompletedLevels([]);
    setCharacter(null);
    setScene('menu');
    setCurrentLevel(null);
  };

  const renderMenu = () => (
    <div className="menu-screen">
      <div className="pixel-container">
        <h1 className="pixel-title">ECO WARRIORS</h1>
        <div className="menu-buttons">
          <button className="pixel-button" onClick={() => setScene('character')}>
            <Play size={16} /> Iniciar Jogo
          </button>
          <button className="pixel-button" onClick={() => setScene('rules')}>
            <BookOpen size={16} /> Regras
          </button>
          <button className="pixel-button" onClick={() => alert('Em desenvolvimento')}>
            <Settings size={16} /> Configurações
          </button>
        </div>
      </div>
    </div>
  );

  const renderCharacterSelection = () => (
    <div className="character-screen">
      <div className="pixel-container">
        <h2 className="pixel-title">Escolha seu Personagem</h2>
        <div className="character-grid">
          <div className="character-card" onClick={() => selectCharacter('ingrid')}>
            <div className="pixel-character ingrid"></div>
            <p className="pixel-text">Ingrid</p>
          </div>
          <div className="character-card" onClick={() => selectCharacter('lucas')}>
            <div className="pixel-character lucas"></div>
            <p className="pixel-text">Lucas</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStory = () => (
    <div className="story-screen">
      <div className="pixel-container">
        <div className="story-box">
          <p className="story-text">{storyText[storyIndex]}</p>
          <button 
            className="pixel-button"
            onClick={() => {
              if (storyIndex < storyText.length - 1) {
                setStoryIndex(storyIndex + 1);
              } else {
                setStoryIndex(0);
                setScene('building');
              }
            }}
          >
            {storyIndex < storyText.length - 1 ? 'Continuar' : 'Começar'}
          </button>
        </div>
      </div>
    </div>
  );

  const renderBuilding = () => (
    <div className="building-screen">
      <div className="pixel-container">
        <h2 className="pixel-title">Torre da Empresa</h2>
        <div className="building">
          {[5, 4, 3, 2, 1].map((level) => (
            <div
              key={level}
              className={`floor ${completedLevels.includes(level) ? 'completed' : ''} ${
                level === 1 || completedLevels.includes(level - 1) ? 'unlocked' : 'locked'
              }`}
              onClick={() => {
                if (level === 1 || completedLevels.includes(level - 1)) {
                  setCurrentLevel(level);
                  setScene('level');
                }
              }}
            >
              <span className="floor-number">{level === 5 ? 'BOSS' : `Andar ${level}`}</span>
              {completedLevels.includes(level) && <span className="check">✓</span>}
            </div>
          ))}
        </div>
        <button className="pixel-button back-button" onClick={() => setScene('menu')}>
          <ArrowLeft size={16} /> Menu
        </button>
      </div>
    </div>
  );

  const renderLevel = () => {
    const levelComponents = {
      1: <Level1 onComplete={() => completeLevel(1)} onGameOver={gameOver} />,
      2: <Level2 onComplete={() => completeLevel(2)} onGameOver={gameOver} />,
      3: <Level3 onComplete={() => completeLevel(3)} onGameOver={gameOver} />,
      4: <Level4 onComplete={() => completeLevel(4)} onGameOver={gameOver} />,
      5: <BossLevel onComplete={() => completeLevel(5)} onGameOver={gameOver} character={character} />
    };
    return levelComponents[currentLevel];
  };

  const renderRules = () => (
    <div className="rules-screen">
      <div className="pixel-container">
        <h2 className="pixel-title">Regras do Jogo</h2>
        <div className="rules-box">
          <p>• Cada fase tem tempo limite</p>
          <p>• Complete puzzles ambientais para restaurar a empresa</p>
          <p>• Se o tempo acabar, o IBAMA fechará a empresa</p>
          <p>• Aprenda sobre sustentabilidade em cada andar</p>
          <p>• Derrote Jair no topo para vencer!</p>
        </div>
        <button className="pixel-button" onClick={() => setScene('menu')}>
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>
    </div>
  );

  const renderGameOver = () => (
    <div className="gameover-screen">
      <div className="pixel-container">
        <h2 className="pixel-title game-over">GAME OVER</h2>
        <div className="ibama-logo"></div>
        <p className="pixel-text">A negligência custou caro.</p>
        <p className="pixel-text">A natureza não pode esperar.</p>
        <button className="pixel-button" onClick={() => setScene('building')}>
          Tentar Novamente
        </button>
      </div>
    </div>
  );

  const renderVictory = () => (
    <div className="victory-screen">
      <div className="pixel-container">
        <h2 className="pixel-title victory">VITÓRIA!</h2>
        <p className="pixel-text victory-text">A empresa foi restaurada!</p>
        <p className="pixel-text victory-text">A natureza agradece.</p>
        <div className="victory-icon">🌱</div>
        <button className="pixel-button" onClick={resetGame}>
          Jogar Novamente
        </button>
      </div>
    </div>
  );

  return (
    <div className="eco-warriors">
      {scene === 'menu' && renderMenu()}
      {scene === 'character' && renderCharacterSelection()}
      {scene === 'story' && renderStory()}
      {scene === 'building' && renderBuilding()}
      {scene === 'level' && renderLevel()}
      {scene === 'rules' && renderRules()}
      {scene === 'gameover' && renderGameOver()}
      {scene === 'victory' && renderVictory()}
    </div>
  );
};

export default EcoWarriors;