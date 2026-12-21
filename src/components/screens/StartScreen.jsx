import React, { useState } from 'react';
import { useGameContext } from '../../contexts/GameContext';
import { charactersData } from '../../data/characters';
import { RELICS } from '../../game/relics';
import { tr } from '../../i18n';
import { charDesc, charName, relicName } from '../../i18n/text';
import './StartScreen.css';

const StartScreen = () => {
  const { selectCharacter, startGame, selectedCharacterId } = useGameContext();
  const [selectedChar, setSelectedChar] = useState(selectedCharacterId);

  const handleCharacterSelect = (charId) => {
    setSelectedChar(charId);
    selectCharacter(charId);
  };

  const handleStartGame = () => {
    if (selectedChar) {
      startGame();
    }
  };

  return (
    <div className="start-screen">
      <div className="title-container">
        <h2 className="title">{tr('選擇你的角色', 'Choose your hero')}</h2>
      </div>
      
      <div className="characters-container">
        {charactersData.map((character) => (
          <button
            type="button"
            key={character.id}
            className={`character-card ${selectedChar === character.id ? 'selected' : ''}`}
            aria-pressed={selectedChar === character.id}
            onClick={() => handleCharacterSelect(character.id)}
          >
            <div className="character-image">
              {/* 暫時使用顏色框代替圖片 */}
              <div 
                className="character-placeholder"
                style={{ 
                  backgroundColor: 
                    character.id === 'ironclad' ? '#e74c3c' :
                    character.id === 'silent' ? '#2ecc71' : '#3498db'
                }}
              >
                {charName(character).substring(0, 1)}
              </div>
            </div>
            <div className="character-info">
              <h3>{charName(character)}</h3>
              <p className="health">{tr('生命', 'HP')}: {character.maxHealth}</p>
              <p className="description">{charDesc(character)}</p>
              {RELICS[character.relic] && <p className="relic">{tr('遺物：', 'Relic: ')}{relicName(RELICS[character.relic])}</p>}
            </div>
          </button>
        ))}
      </div>
      
      <button
        className={`start-button ${!selectedChar ? 'disabled' : ''}`}
        onClick={handleStartGame}
        disabled={!selectedChar}
      >
        {tr('開始冒險', 'Start Adventure')}
      </button>
    </div>
  );
};

export default StartScreen;
