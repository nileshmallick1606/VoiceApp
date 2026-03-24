import React from 'react';
import Navigator from './src/navigation/Navigator';
import GameProvider from './src/context/GameProvider';

function App(): React.JSX.Element {
  return (
    <GameProvider>
      <Navigator />
    </GameProvider>
  );
}

export default App;
