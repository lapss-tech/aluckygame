
import React, { useState } from 'react';
import Wheel from './components/Wheel';
import { GameState, GameStats } from './types';

const INITIAL_BALANCE = 2400;
const MIN_BET_TO_START = 5;
const MIN_PLAYABLE_BALANCE = 5;
const MAX_BET = 99;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.IDLE);
  const [stats, setStats] = useState<GameStats>({
    balance: INITIAL_BALANCE,
    currentBet: 0,
    specialPoints: 0,
    multiplier: 0,
    winningNumbers: [],
    lastResult: null,
    roundsPlayed: 0,
  });
  const [rotation, setRotation] = useState(0);
  const [message, setMessage] = useState('Please place your bet (Min $5 to Start).');
  const [showWinningNumbers, setShowWinningNumbers] = useState(false);

  const pickMultiplier = (): number => {
    const random = Math.floor(Math.random() * 20); // 0-19
    if (random < 10) return 2;    // 10/20
    if (random < 14) return 4;    // 4/20
    if (random < 17) return 6;    // 3/20
    if (random < 19) return 8;    // 2/20
    return 10;                    // 1/20
  };

  const pickWinningNumbers = (multiplier: number): number[] => {
    let count = 0;
    switch (multiplier) {
      case 2: count = 4; break;
      case 4: count = 3; break;
      case 6: count = 2; break;
      case 8: count = 1; break;
      case 10: count = 1; break;
    }
    const pool = Array.from({ length: 12 }, (_, i) => i + 1);
    const winners: number[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      winners.push(pool.splice(idx, 1)[0]);
    }
    return winners;
  };

  const handleInitialBet = () => {
    if (stats.balance > 0 && stats.currentBet < MAX_BET) {
      setStats(prev => ({
        ...prev,
        balance: prev.balance - 1,
        currentBet: prev.currentBet + 1,
      }));
      if (stats.currentBet + 1 < MIN_BET_TO_START) {
        setMessage(`Betting... Need $${MIN_BET_TO_START - (stats.currentBet + 1)} more to start.`);
      } else {
        setMessage('Ready to START!');
      }
    }
  };

  const handleStart = () => {
    if (stats.currentBet < MIN_BET_TO_START) {
      setMessage(`Minimum bet is $${MIN_BET_TO_START}!`);
      return;
    }

    const m = pickMultiplier();
    const w = pickWinningNumbers(m);

    setStats(prev => ({
      ...prev,
      multiplier: m,
      winningNumbers: w,
      lastResult: null,
    }));
    setShowWinningNumbers(true);
    setGameState(GameState.INITIALIZED);
    setMessage(`Multiplier x${m} selected! You can BET more or ROLL.`);
  };

  const handleRoll = () => {
    if (gameState !== GameState.INITIALIZED) return;

    setGameState(GameState.SPINNING);
    setMessage('Good Luck! Spinning...');

    // Pick the result number (1-12)
    const resultNumber = Math.floor(Math.random() * 12) + 1;
    
    // Each segment is 30 degrees. 
    // Segment 1 center is at 15 degrees. 
    // Segment N center is at (N-1)*30 + 15 degrees.
    // To align Segment N with the top (0 degrees), we need to rotate 360 - ((N-1)*30 + 15).
    const targetBaseAngle = 360 - ((resultNumber - 1) * 30 + 15);
    
    // Add multiple full spins (at least 3 circles as requested)
    // We add rotation to ensure it always spins forward.
    const extraSpins = 5 + Math.floor(Math.random() * 3); // 5 to 7 spins for 5 seconds duration
    const currentFullSpins = Math.ceil(rotation / 360);
    const finalRotation = (currentFullSpins + extraSpins) * 360 + targetBaseAngle;

    setRotation(finalRotation);

    setTimeout(() => {
      resolveResult(resultNumber);
    }, 5000);
  };

  const resolveResult = (resultNumber: number) => {
    setStats(prev => {
      const isWinner = prev.winningNumbers.includes(resultNumber);
      let newBalance = prev.balance;
      let newSpecialPoints = prev.specialPoints;
      let winAmount = 0;

      if (isWinner) {
        winAmount = prev.multiplier * prev.currentBet;
        newBalance += winAmount;

        if (winAmount >= 250) newSpecialPoints += 5;
        else if (winAmount >= 200) newSpecialPoints += 4;
        else if (winAmount >= 150) newSpecialPoints += 3;
        else if (winAmount >= 100) newSpecialPoints += 2;
        else if (winAmount >= 50) newSpecialPoints += 1;
      }

      const nextState = newBalance < MIN_PLAYABLE_BALANCE ? GameState.GAME_OVER : GameState.IDLE;
      setGameState(nextState);
      
      if (isWinner) {
        setMessage(`WIN! Landed on ${resultNumber}. Won $${winAmount}!`);
      } else {
        setMessage(`LOSE! Landed on ${resultNumber}. Better luck next time.`);
      }

      return {
        ...prev,
        balance: newBalance,
        specialPoints: newSpecialPoints,
        lastResult: resultNumber,
        currentBet: 0,
        roundsPlayed: prev.roundsPlayed + 1
      };
    });
    setShowWinningNumbers(false);
  };

  const restartGame = () => {
    setStats({
      balance: INITIAL_BALANCE,
      currentBet: 0,
      specialPoints: 0,
      multiplier: 0,
      winningNumbers: [],
      lastResult: null,
      roundsPlayed: 0
    });
    setGameState(GameState.IDLE);
    setRotation(0);
    setMessage('Please place your bet (Min $5 to Start).');
    setShowWinningNumbers(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4 md:p-8">
      <header className="w-full max-w-2xl flex flex-col items-center mb-6">
        <h1 className="text-4xl md:text-5xl font-black casino-font text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-orange-500 mb-4 drop-shadow-md text-center">
          LUCKY 12 ROULETTE
        </h1>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 w-full">
          <div className="bg-slate-900 border border-slate-800 p-2 rounded-lg text-center shadow-lg">
            <span className="block text-[10px] uppercase text-slate-500 font-bold">Balance</span>
            <span className="text-xl font-black text-yellow-400">${stats.balance}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-2 rounded-lg text-center shadow-lg">
            <span className="block text-[10px] uppercase text-slate-500 font-bold">Bet</span>
            <span className="text-xl font-black text-blue-400">${stats.currentBet}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-2 rounded-lg text-center shadow-lg">
            <span className="block text-[10px] uppercase text-slate-500 font-bold">Special Pts</span>
            <span className="text-xl font-black text-purple-400">{stats.specialPoints}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-2 rounded-lg text-center shadow-lg">
            <span className="block text-[10px] uppercase text-slate-500 font-bold">Rounds</span>
            <span className="text-xl font-black text-emerald-400">{stats.roundsPlayed}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl flex flex-col items-center gap-6">
        <Wheel 
          winningNumbers={showWinningNumbers ? stats.winningNumbers : []} 
          rotation={rotation} 
          isSpinning={gameState === GameState.SPINNING}
          highlightWinning={showWinningNumbers}
        />

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 w-full text-center shadow-xl backdrop-blur-sm">
          <p className={`text-base font-bold transition-all duration-300 ${gameState === GameState.GAME_OVER ? 'text-red-500' : 'text-slate-200'}`}>
            {message}
          </p>
          {gameState === GameState.INITIALIZED && (
            <div className="mt-2 flex justify-center gap-2">
              <span className="bg-yellow-500/10 text-yellow-500 px-3 py-0.5 rounded-full text-[10px] font-black border border-yellow-500/30 uppercase">
                Multiplier: x{stats.multiplier}
              </span>
              <span className="bg-blue-500/10 text-blue-500 px-3 py-0.5 rounded-full text-[10px] font-black border border-blue-500/30 uppercase">
                Chances: {stats.winningNumbers.length}/12
              </span>
            </div>
          )}
        </div>

        <div className="w-full flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleInitialBet}
              disabled={gameState === GameState.SPINNING || gameState === GameState.GAME_OVER || stats.currentBet >= MAX_BET || stats.balance <= 0}
              className="bg-blue-600 hover:bg-blue-500 active:scale-95 disabled:opacity-50 text-white font-black py-4 rounded-xl shadow-lg transition-all uppercase tracking-wider text-lg border-b-4 border-blue-800"
            >
              Bet +$1
            </button>

            {gameState === GameState.IDLE && (
              <button
                onClick={handleStart}
                disabled={stats.currentBet < MIN_BET_TO_START}
                className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 disabled:opacity-50 text-white font-black py-4 rounded-xl shadow-lg transition-all uppercase tracking-wider text-lg border-b-4 border-emerald-800"
              >
                Start
              </button>
            )}

            {gameState === GameState.INITIALIZED && (
              <button
                onClick={handleRoll}
                className="bg-orange-600 hover:bg-orange-500 active:scale-95 text-white font-black py-4 rounded-xl shadow-lg transition-all uppercase tracking-wider text-lg border-b-4 border-orange-800"
              >
                Roll
              </button>
            )}

            {gameState === GameState.SPINNING && (
              <div className="bg-slate-800 text-slate-500 font-black py-4 rounded-xl text-center uppercase tracking-wider text-lg">
                ...
              </div>
            )}

            {gameState === GameState.GAME_OVER && (
              <div className="bg-red-900/50 text-red-500 font-black py-4 rounded-xl text-center uppercase tracking-wider text-lg border border-red-800">
                End
              </div>
            )}
          </div>

          <button
            onClick={restartGame}
            className="w-full bg-slate-800 hover:bg-slate-700 active:scale-95 text-slate-300 font-bold py-2 rounded-lg transition-all uppercase text-xs tracking-widest mt-2 border border-slate-700"
          >
            Reset Game
          </button>
        </div>
      </main>

      <footer className="mt-8 text-slate-600 text-[10px] text-center max-w-md uppercase tracking-tighter opacity-50 flex flex-col gap-1">
        <p>Min Start Bet: $5 • Max Bet: $99 • Min Balance: $5</p>
        <p>Win $50: +1pt | $100: +2pts | $150: +3pts | $200: +4pts | $250+: +5pts</p>
      </footer>
    </div>
  );
};

export default App;
