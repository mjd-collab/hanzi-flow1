import React, { useRef, useState, useEffect } from 'react';
import { extractHanziFromImage, cleanHanziString } from '../services/geminiService';

interface ControlPanelProps {
  characterList: string[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onAddCharacters: (chars: string) => void;
  onClear: () => void;
  onPlay: () => void;
}

// 28 items = 7 cols * 4 rows
const ITEMS_PER_PAGE = 28;

const ControlPanel: React.FC<ControlPanelProps> = ({
  characterList,
  selectedIndex,
  onSelect,
  onAddCharacters,
  onClear,
  onPlay,
}) => {
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Calculate pages
  const totalPages = Math.max(1, Math.ceil(characterList.length / ITEMS_PER_PAGE));
  
  // Reset to last page if new characters are added
  useEffect(() => {
    if (characterList.length > 0) {
        const lastPage = Math.ceil(characterList.length / ITEMS_PER_PAGE) - 1;
        // Only jump to last page if we were already near the end or it's a fresh add
        setCurrentPage(lastPage);
    }
  }, [characterList.length]);

  // Ensure current page is valid if items are deleted
  useEffect(() => {
      if (currentPage >= totalPages) {
          setCurrentPage(Math.max(0, totalPages - 1));
      }
  }, [characterList.length, totalPages, currentPage]);


  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    const cleaned = cleanHanziString(inputText);
    if (cleaned) {
      onAddCharacters(cleaned);
      setInputText('');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        const extracted = await extractHanziFromImage(base64Data, file.type);
        const cleaned = cleanHanziString(extracted);
        if (cleaned) {
            onAddCharacters(cleaned);
        } else {
            alert("No Chinese characters identified.");
        }
        setIsProcessing(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error(error);
      setIsProcessing(false);
      alert("Error processing image.");
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const paginatedChars = characterList.slice(
      currentPage * ITEMS_PER_PAGE, 
      (currentPage + 1) * ITEMS_PER_PAGE
  );

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 p-4">
      
      {/* Input Area */}
      <div className="flex gap-2 sm:gap-3 items-center bg-white p-2 sm:p-3 rounded-2xl shadow-sm border border-stone-200">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type characters..."
          className="flex-1 min-w-0 bg-transparent border-none outline-none text-base sm:text-lg px-2 font-serif placeholder:font-sans"
        />
        
        {/* Submit Text */}
        <button 
          onClick={handleTextSubmit}
          disabled={!inputText}
          className="p-2 rounded-full hover:bg-stone-100 disabled:opacity-30 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6 text-ink-800">
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </button>

        <div className="w-px h-6 sm:h-8 bg-stone-200 mx-1"></div>
        
        {/* Clear Input Text Button */}
        <button 
          onClick={() => setInputText('')}
          className="p-2 rounded-full hover:bg-stone-100 text-stone-400 hover:text-red-500 transition-colors"
          title="Clear input"
        >
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
        </button>

        {/* Camera Upload */}
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="p-2 rounded-full hover:bg-stone-100 disabled:opacity-30 transition-colors relative text-ink-800"
        >
          {isProcessing ? (
             <div className="animate-spin h-5 w-5 sm:h-6 sm:w-6 border-2 border-accent border-t-transparent rounded-full" />
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 sm:w-6 sm:h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
            </svg>
          )}
        </button>
        <input 
            type="file" 
            ref={fileInputRef} 
            accept="image/*" 
            capture="environment" 
            className="hidden" 
            onChange={handleFileUpload}
        />
      </div>

      {/* Character Grid */}
      {characterList.length > 0 && (
        <div className="flex flex-col gap-2 select-none">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-2 mb-1">
                <div className="flex items-center gap-4">
                    <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
                        Total: {characterList.length}
                    </span>
                    <button 
                        onClick={onClear}
                        className="text-xs font-medium text-stone-400 hover:text-red-500 transition-colors flex items-center gap-1"
                        title="Clear all characters"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-3.5 h-3.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                        清空
                    </button>
                </div>
                
                {/* Pagination Controls */}
                <div className="flex items-center gap-3">
                     <button 
                        onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                        disabled={currentPage === 0}
                        className="p-1 rounded-md hover:bg-stone-200 text-ink-800 disabled:text-stone-300 disabled:hover:bg-transparent transition-colors"
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
                        </svg>
                     </button>
                     <span className="text-xs font-mono text-stone-500 w-8 text-center">
                        {currentPage + 1} / {totalPages}
                     </span>
                     <button 
                        onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                        disabled={currentPage === totalPages - 1}
                        className="p-1 rounded-md hover:bg-stone-200 text-ink-800 disabled:text-stone-300 disabled:hover:bg-transparent transition-colors"
                     >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                        </svg>
                     </button>
                </div>

                <button onClick={onPlay} className="text-xs font-semibold text-accent flex items-center gap-1 hover:text-red-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                    </svg>
                    Replay
                </button>
            </div>
            
            {/* Grid Layout - min height approx for 4 rows (12*4 + gaps) */}
            <div className="bg-stone-50/50 rounded-2xl p-2 min-h-[220px]">
                <div className="grid grid-cols-7 gap-2 sm:gap-3 justify-items-center">
                    {paginatedChars.map((char, idx) => {
                        const globalIndex = currentPage * ITEMS_PER_PAGE + idx;
                        const isSelected = selectedIndex === globalIndex;
                        return (
                            <button
                                key={`${char}-${globalIndex}`}
                                onClick={() => onSelect(globalIndex)}
                                className={`
                                    w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 
                                    flex items-center justify-center rounded-lg text-xl sm:text-2xl font-serif border transition-all duration-200
                                    ${isSelected 
                                    ? 'bg-ink-900 text-paper border-ink-900 shadow-md transform scale-105' 
                                    : 'bg-white text-ink-800 border-stone-200 hover:border-accent hover:text-accent'}
                                `}
                            >
                                {char}
                            </button>
                        );
                    })}
                    
                    {/* Empty Placeholders to keep grid shape if needed, optional */}
                    {Array.from({ length: Math.max(0, ITEMS_PER_PAGE - paginatedChars.length) }).map((_, i) => (
                        <div key={`empty-${i}`} className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 border border-stone-100/50 rounded-lg bg-transparent opacity-0" />
                    ))}
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default ControlPanel;