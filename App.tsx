import React, { useState, useEffect } from 'react';
import HanziWriterPlayer from './components/HanziWriterPlayer';
import ControlPanel from './components/ControlPanel';

const App: React.FC = () => {
  const [characterList, setCharacterList] = useState<string[]>(['汉', '字', '顺', '序']);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playerSize, setPlayerSize] = useState<number>(300);

  // Responsive logic for player size
  useEffect(() => {
    const updateSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      // Calculate available space. 
      // On mobile, width is constraint. On tablet/desktop, height might be.
      const minDimension = Math.min(width, height);
      
      if (width < 640) { // Mobile
        // Reduced to 0.6 to halve the visual area (0.6^2 approx 0.5 * 0.85^2)
        setPlayerSize(minDimension * 0.6);
      } else { // Tablet/Desktop
        // Reduced to 0.40 to leave room for Pinyin/Definition text below the player
        setPlayerSize(Math.min(500, height * 0.40)); 
      }
    };
    
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const handleAddCharacters = (chars: string) => {
    const newChars = chars.split('');
    setCharacterList(prev => [...prev, ...newChars]);
    if (characterList.length === 0) {
        setSelectedIndex(0);
    } else {
        // Automatically select the first new character
        setSelectedIndex(characterList.length);
    }
  };

  const handleClearCharacters = () => {
      setCharacterList([]);
      setSelectedIndex(0);
      setIsPlaying(false);
  };

  const handleAnimationComplete = () => {
    // If we want auto-advance in the future
    setIsPlaying(false);
  };

  const handlePlay = () => {
      setIsPlaying(true);
  };

  // Allow clicking on screen to toggle animation if not clicking buttons
  const handleContainerClick = (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest('button') || (e.target as HTMLElement).closest('input')) return;
      handlePlay();
  };

  return (
    <div 
        className="h-full flex flex-col items-center justify-between py-6 safe-area-inset-bottom"
        onClick={handleContainerClick}
    >
      
      {/* Header - Left Aligned */}
      <header className="w-full px-6 flex justify-start items-center">
        <h1 className="text-xl font-bold font-serif tracking-widest text-ink-900">
            汉字笔顺 <span className="text-accent text-xs align-top font-sans font-normal opacity-80">HANZI FLOW</span>
        </h1>
      </header>

      {/* Main Display Area */}
      <main className="flex-1 flex flex-col items-center justify-center w-full">
        {characterList.length > 0 ? (
          <HanziWriterPlayer 
            key={`${characterList[selectedIndex]}-${selectedIndex}`} // Force re-render on change
            character={characterList[selectedIndex]}
            size={playerSize}
            isPlaying={isPlaying}
            onAnimationComplete={handleAnimationComplete}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-stone-300 gap-4">
             <div className="w-32 h-32 border-4 border-dashed border-stone-200 rounded-3xl flex items-center justify-center">
                <span className="text-4xl font-serif">文</span>
             </div>
             <p className="font-serif">Add characters to begin</p>
          </div>
        )}
      </main>

      {/* Bottom Controls */}
      <footer className="w-full bg-gradient-to-t from-paper via-paper to-transparent pb-6 pt-2 z-20">
        <ControlPanel 
            characterList={characterList}
            selectedIndex={selectedIndex}
            onSelect={(idx) => {
                setSelectedIndex(idx);
                setIsPlaying(true); // Auto play on select
            }}
            onAddCharacters={handleAddCharacters}
            onClear={handleClearCharacters}
            onPlay={handlePlay}
        />
      </footer>
    </div>
  );
};

export default App;