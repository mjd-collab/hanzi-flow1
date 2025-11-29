import React, { useEffect, useRef, useState } from 'react';
import HanziWriter from 'hanzi-writer'; // Assuming hanzi-writer is available
import { HanziWriterInstance } from '../types';
import { getCharacterInfo, CharacterMetadata } from '../services/geminiService';

interface HanziWriterPlayerProps {
  character: string;
  size?: number;
  isPlaying?: boolean;
  onAnimationComplete?: () => void;
}

const HanziWriterPlayer: React.FC<HanziWriterPlayerProps> = ({ 
  character, 
  size = 300, 
  isPlaying,
  onAnimationComplete 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const writerRef = useRef<HanziWriterInstance | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [metadata, setMetadata] = useState<CharacterMetadata | null>(null);

  // Initialize Writer and Metadata
  useEffect(() => {
    if (!containerRef.current || !character) return;

    setIsLoading(true);
    setMetadata(null);
    
    // Clean up previous instance
    if (containerRef.current) {
        containerRef.current.innerHTML = '';
    }

    try {
        const writer = HanziWriter.create(containerRef.current, character, {
            width: size,
            height: size,
            padding: 15, // Reduced padding
            strokeColor: '#2d2d2d', // ink-800
            radicalColor: '#c0392b', // accent
            showOutline: true,
            strokeAnimationSpeed: 1,
            delayBetweenStrokes: 200,
            delayBetweenLoops: 2000, // 2s delay between loops
        });

        writerRef.current = writer as unknown as HanziWriterInstance;
        setIsLoading(false);
        
        // Initial animation loop if playing
        if(isPlaying) {
             writerRef.current.loopCharacterAnimation();
        }
        
        // Fetch Metadata
        getCharacterInfo(character).then(data => {
            setMetadata(prev => data);
        });

    } catch (e) {
        console.error("Failed to load HanziWriter", e);
        setIsLoading(false);
    }

    return () => {
      // Cleanup
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [character, size]);

  // Handle Play/Stop
  useEffect(() => {
    if (writerRef.current) {
        if (isPlaying) {
            writerRef.current.loopCharacterAnimation();
        } else {
            // Stop animation and show static character
            writerRef.current.showCharacter();
        }
    }
  }, [isPlaying]);

  // Pronunciation Function
  const speakCharacter = () => {
      if (!character) return;
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(character);
      utterance.lang = 'zh-CN'; // Set language to Chinese
      utterance.rate = 0.8; // Slightly slower for clarity
      window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-col items-center gap-1">
        {/* Character Grid */}
        <div className="relative flex flex-col items-center justify-center p-2 bg-white rounded-2xl shadow-lg border border-stone-100">
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10 rounded-2xl">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-accent"></div>
                </div>
            )}
            
            {/* Mi Zi Ge (Rice Grid) - SVG for perfect diagonals */}
            <div className="absolute inset-2 pointer-events-none z-0">
                <svg width="100%" height="100%" className="opacity-60">
                    {/* Border */}
                    <rect width="100%" height="100%" fill="none" stroke="#fecaca" strokeWidth="1.5" strokeDasharray="4 4" />
                    {/* Vertical Center */}
                    <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#fecaca" strokeWidth="1.5" strokeDasharray="4 4" />
                    {/* Horizontal Center */}
                    <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#fecaca" strokeWidth="1.5" strokeDasharray="4 4" />
                    {/* Diagonal 1 */}
                    <line x1="0" y1="0" x2="100%" y2="100%" stroke="#fecaca" strokeWidth="1.5" strokeDasharray="4 4" />
                    {/* Diagonal 2 */}
                    <line x1="100%" y1="0" x2="0" y2="100%" stroke="#fecaca" strokeWidth="1.5" strokeDasharray="4 4" />
                </svg>
            </div>

            <div ref={containerRef} className="z-10 relative" />
        </div>
        
        {/* Metadata Section - Compacted */}
        <div className="w-full max-w-sm flex flex-col items-center gap-1 px-4 mt-1">
            {/* Radical & Strokes Pill - Smaller */}
            <div className="flex items-center gap-3 text-stone-600 font-serif text-sm bg-white/50 px-4 py-1 rounded-full border border-stone-200/50 shadow-sm mb-1">
                <div className="flex items-center gap-1">
                    <span className="text-stone-400 text-xs uppercase scale-90">偏旁</span>
                    <span className="font-bold text-ink-900">{metadata ? metadata.radical : '-'}</span>
                </div>
                <div className="w-px h-3 bg-stone-300"></div>
                <div className="flex items-center gap-1">
                    <span className="text-stone-400 text-xs uppercase scale-90">笔画</span>
                    <span className="font-bold text-ink-900">{metadata ? metadata.strokes : '-'}</span>
                </div>
            </div>

            {/* Pinyin, Pronunciation & Definition in One Line */}
            <div className="flex flex-wrap items-center justify-center gap-2 text-center leading-tight">
                {/* Speaker Button */}
                <button 
                    onClick={speakCharacter}
                    className="p-1 rounded-full text-accent hover:bg-red-50 active:scale-95 transition-all"
                    title="Pronounce"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path d="M10.05 3.691c.902-.953 2.502-.266 2.502 1.074v10.47c0 1.34-1.6 2.027-2.502 1.074l-4.225-4.463H3.272A2.25 2.25 0 0 1 1.05 9.615v-.73c0-1.18.91-2.164 2.09-2.201l2.685-.084 4.225-4.909Zm3.784 1.765a.75.75 0 0 1 1.06 0 4.5 4.5 0 0 1 0 9.088.75.75 0 1 1-1.06-1.06 3 3 0 0 0 0-6.968.75.75 0 0 1 0-1.06Z" />
                    </svg>
                </button>

                {metadata && metadata.pinyin.length > 0 && (
                     metadata.pinyin.map((py, i) => (
                        <span key={i} className="px-2 py-0.5 bg-red-50 text-red-900 rounded-md text-sm font-serif font-bold tracking-wide">
                            {py}
                        </span>
                    ))
                )}
                {metadata && metadata.definition && (
                    <span className="text-stone-600 text-xs font-serif">
                        {metadata.definition}
                    </span>
                )}
            </div>

            {/* Words / Zuci */}
            {metadata && metadata.words.length > 0 && (
                <div className="flex justify-center flex-wrap gap-1.5 text-xs text-stone-500 font-serif mt-0.5">
                     {metadata.words.map((w, i) => (
                         <span key={i} className="bg-stone-100 px-1.5 py-0.5 rounded text-stone-600">
                             {w}
                         </span>
                     ))}
                </div>
            )}
        </div>
    </div>
  );
};

export default HanziWriterPlayer;