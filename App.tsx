
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Game from './components/Game';
import { GameState } from './types';
import { GoogleGenAI } from '@google/genai';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    lives: 3,
    status: 'START',
    level: 1
  });
  const [aiMessage, setAiMessage] = useState<string>('');
  const [loadingAi, setLoadingAi] = useState(false);

  const fetchAiQuote = useCallback(async (isVictory: boolean) => {
    setLoadingAi(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = isVictory 
        ? "Escribe un mensaje corto y heroico para un hombre que salvó la ciudad de los corazones malvados. En español."
        : "Escribe un mensaje corto de aliento para un héroe que acaba de ser derrotado por corazones malvados en la ciudad. En español.";
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiMessage(response.text || '¡Sigue luchando!');
    } catch (error) {
      console.error('Error fetching AI quote:', error);
      setAiMessage(isVictory ? '¡Victoria total!' : '¡Inténtalo de nuevo!');
    } finally {
      setLoadingAi(false);
    }
  }, []);

  useEffect(() => {
    if (gameState.status === 'GAMEOVER' || gameState.status === 'VICTORY') {
      fetchAiQuote(gameState.status === 'VICTORY');
    }
  }, [gameState.status, fetchAiQuote]);

  const startGame = (level: number = 1) => {
    setGameState({ score: 0, lives: 3, status: 'PLAYING', level });
    setAiMessage('');
  };

  const levels = [
    { id: 1, name: "SUBURBIOS NEÓN", desc: "Corazones rojos clásicos. Un largo camino por la periferia.", color: "border-blue-500" },
    { id: 2, name: "DISTRITO CYBER", desc: "Corazones digitales púrpuras. Salto de rascacielos en rascacielos.", color: "border-purple-500" },
    { id: 3, name: "NÚCLEO DEL VACÍO", desc: "Corazones oscuros y letales. Solo para expertos.", color: "border-red-500" }
  ];

  return (
    <div className="relative w-full h-screen flex items-center justify-center bg-slate-900 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-900 to-black opacity-50"></div>

      <div className="relative z-10 border-4 border-slate-700 shadow-2xl rounded-lg overflow-hidden bg-black">
        
        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start pointer-events-none z-20">
          <div className="text-white drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            <p className="text-[10px] mb-1">PUNTUACIÓN</p>
            <p className="text-xl font-bold text-yellow-400">{gameState.score.toString().padStart(6, '0')}</p>
          </div>
          <div className="text-white text-right drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]">
            <p className="text-[10px] mb-1">NIVEL {gameState.level}</p>
            <div className="flex gap-1 justify-end">
              {[...Array(3)].map((_, i) => (
                <span key={i} className={`text-xl ${i < gameState.lives ? 'text-red-500' : 'text-slate-600'}`}>
                  ❤
                </span>
              ))}
            </div>
          </div>
        </div>

        <Game gameState={gameState} setGameState={setGameState} />

        {gameState.status === 'START' && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white p-8 text-center">
            <h1 className="text-4xl font-bold mb-4 text-pink-500 animate-pulse">HEART CITY</h1>
            <p className="text-sm mb-8 text-slate-300 italic">"Donde el asfalto late con furia"</p>
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => setGameState(prev => ({...prev, status: 'LEVEL_SELECT'}))}
                className="bg-pink-600 hover:bg-pink-500 text-white px-8 py-4 rounded-lg font-bold transition-all transform hover:scale-105"
              >
                ELEGIR MISIÓN
              </button>
              <p className="text-[10px] text-slate-500 mt-4">WASD PARA MOVER | ESPACIO PARA SALTAR</p>
            </div>
          </div>
        )}

        {gameState.status === 'LEVEL_SELECT' && (
          <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center text-white p-6">
            <h2 className="text-2xl font-bold mb-8 text-cyan-400">SELECCIÓN DE SECTOR</h2>
            <div className="grid grid-cols-1 gap-4 w-full max-w-md">
              {levels.map((lvl) => (
                <button
                  key={lvl.id}
                  onClick={() => startGame(lvl.id)}
                  className={`bg-slate-800 hover:bg-slate-700 p-4 border-l-4 ${lvl.color} text-left rounded transition-all group`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg group-hover:text-cyan-300">{lvl.id}. {lvl.name}</span>
                    <span className="text-xs opacity-50">ENTRAR</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{lvl.desc}</p>
                </button>
              ))}
            </div>
            <button 
              onClick={() => setGameState(prev => ({...prev, status: 'START'}))}
              className="mt-8 text-slate-400 hover:text-white text-xs underline"
            >
              VOLVER AL MENÚ
            </button>
          </div>
        )}

        {(gameState.status === 'GAMEOVER' || gameState.status === 'VICTORY') && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-white p-8 text-center">
            <h2 className={`text-4xl font-bold mb-4 ${gameState.status === 'VICTORY' ? 'text-green-400' : 'text-red-500'}`}>
              {gameState.status === 'VICTORY' ? '¡CIUDAD SALVADA!' : 'FIN DEL JUEGO'}
            </h2>
            
            <div className="max-w-md bg-slate-800/50 p-6 rounded-lg mb-8 italic text-sm text-slate-200">
              {loadingAi ? 'Sintonizando transmisión...' : aiMessage}
            </div>

            <p className="text-xl mb-8 font-mono">PUNTUACIÓN: {gameState.score}</p>
            
            <div className="flex gap-4">
              <button 
                onClick={() => startGame(gameState.level)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded font-bold transition-all"
              >
                REINTENTAR
              </button>
              <button 
                onClick={() => setGameState(prev => ({...prev, status: 'LEVEL_SELECT'}))}
                className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded font-bold transition-all"
              >
                NIVELES
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="absolute bottom-4 left-0 w-full text-center text-[10px] text-slate-500">
        HEART CITY CHRONICLES © 2024 - URBAN EXPLORER EDITION
      </div>
    </div>
  );
};

export default App;
