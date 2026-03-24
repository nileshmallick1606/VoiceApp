import React, {useReducer} from 'react';
import GameContext from './GameContext';
import {gameReducer, initialGameState} from './gameReducer';

interface GameProviderProps {
  children: React.ReactNode;
}

function GameProvider({children}: GameProviderProps): React.JSX.Element {
  const [state, dispatch] = useReducer(gameReducer, initialGameState);

  return (
    <GameContext.Provider value={{state, dispatch}}>
      {children}
    </GameContext.Provider>
  );
}

export default GameProvider;
