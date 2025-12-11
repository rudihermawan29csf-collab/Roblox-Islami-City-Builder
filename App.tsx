import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { GameStage, Player, VisualMode, Question, QuestionType } from './types';
import { LEVELS, VISUAL_MODES, AVATARS, SOUND_URLS, FEEDBACK_TEXT } from './constants';
import { RobloxButton } from './components/RobloxButton';
import { 
  Box, 
  Gamepad2, 
  Leaf, 
  CheckCircle, 
  Play, 
  BookOpen, 
  Target, 
  User, 
  Trophy, 
  AlertTriangle,
  Heart,
  Truck,
  Building2,
  TreePine,
  Volume2,
  VolumeX,
  Map as MapIcon,
  Lock,
  Check,
  Star,
  MessageSquare,
  ArrowRight,
  Loader,
  Recycle,
  Droplets,
  Wind,
  Grape,
  Flower2,
  Ship,
  Bus,
  TrainFront,
  Sprout,
  MoonStar,
  TowerControl,
  Home,
  Hammer,
  Image as ImageIcon,
  Sparkles,
  Puzzle
} from 'lucide-react';

// --- BUILDING ICON MAPPING (Kept for tooltips) ---
const getBuildingIcon = (buildingName: string) => {
  if (buildingName.includes('3R')) return <Recycle size={16} />;
  if (buildingName.includes('Cleaner')) return <Droplets size={16} />;
  if (buildingName.includes('Polusi')) return <Wind size={16} />;
  if (buildingName.includes('Buah')) return <Grape size={16} />;
  if (buildingName.includes('Taman') || buildingName.includes('Garden')) return <Flower2 size={16} />;
  if (buildingName.includes('Pelabuhan')) return <Ship size={16} />;
  if (buildingName.includes('Terminal') || buildingName.includes('Bus')) return <Bus size={16} />;
  if (buildingName.includes('Stasiun')) return <TrainFront size={16} />;
  if (buildingName.includes('Hutan') || buildingName.includes('Pohon')) return <TreePine size={16} />;
  if (buildingName.includes('Masjid')) return <MoonStar size={16} />;
  if (buildingName.includes('Menara')) return <TowerControl size={16} />;
  if (buildingName.includes('Sedekah')) return <Sprout size={16} />;
  return <Home size={16} />;
};

// Flatten all buildings for the grid
const ALL_BUILDINGS = LEVELS.flatMap(l => l.rewardBuildings);

// Loading messages to make waiting fun
const LOADING_MESSAGES = [
  "Membangun Dunia Roblox...",
  "Menyusun Blok Pixel...",
  "Mewarnai Pemandangan...",
  "Menambahkan Efek Cahaya...",
  "Spawn Karakter...",
  "Merender Awan Kotak...",
];

export default function App() {
  const [stage, setStage] = useState<GameStage>('SPLASH');
  const [player, setPlayer] = useState<Player>({
    name: '',
    className: '',
    avatar: null,
    mode: 'CLASSIC',
    ecoCoins: 0,
    buildings: [],
    badges: []
  });

  // Gameplay State
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentScore, setCurrentScore] = useState(0); 
  const [levelFeedback, setLevelFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'CORRECT' | 'WRONG' | null>(null);
  
  // Transition State
  const [isLoading, setIsLoading] = useState(false);
  const [reflection, setReflection] = useState('');
  const [commandInput, setCommandInput] = useState('');
  const [minigameCompleted, setMinigameCompleted] = useState(false);
  
  // Quiz Inputs
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<{left: string, right: string}[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);

  // Audio State
  const [isMuted, setIsMuted] = useState(false);
  const bgmRef = useRef<HTMLAudioElement | null>(null);
  const sfxCorrectRef = useRef<HTMLAudioElement | null>(null);
  const sfxWrongRef = useRef<HTMLAudioElement | null>(null);
  const sfxLevelUpRef = useRef<HTMLAudioElement | null>(null);
  const sfxActionRef = useRef<HTMLAudioElement | null>(null);
  const sfxNextQRef = useRef<HTMLAudioElement | null>(null);
  
  // NEW AUDIO REFS
  const sfxClickRef = useRef<HTMLAudioElement | null>(null);
  const sfxSubmitRef = useRef<HTMLAudioElement | null>(null);
  
  // Prevents double submission skipping questions
  const isProcessingRef = useRef(false);

  // Image Generation & Caching State
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [minigameImage, setMinigameImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageCache, setImageCache] = useState<Record<string, string>>({});
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);

  // City Puzzle State
  // Changed default to a placeholder to avoid realistic photo mismatch while loading
  const [cityMapImage, setCityMapImage] = useState<string>("https://placehold.co/800x600/10b981/ecfdf5?text=Roblox+City+Generating...&font=roboto"); 

  // Initialize SFX
  useEffect(() => {
    sfxCorrectRef.current = new Audio(SOUND_URLS.CORRECT);
    sfxCorrectRef.current.volume = 0.8; 

    sfxWrongRef.current = new Audio(SOUND_URLS.WRONG);
    sfxWrongRef.current.volume = 0.8; 

    sfxLevelUpRef.current = new Audio(SOUND_URLS.LEVEL_UP);
    sfxLevelUpRef.current.volume = 0.7;

    sfxActionRef.current = new Audio(SOUND_URLS.ACTION);
    sfxActionRef.current.volume = 0.7;

    sfxNextQRef.current = new Audio(SOUND_URLS.NEXT_Q);
    sfxNextQRef.current.volume = 0.6;
    
    // Initialize New Interaction SFX
    sfxClickRef.current = new Audio(SOUND_URLS.CLICK);
    sfxClickRef.current.volume = 0.6;

    sfxSubmitRef.current = new Audio(SOUND_URLS.SUBMIT);
    sfxSubmitRef.current.volume = 0.8;
    
    // Initialize BGM element
    bgmRef.current = new Audio(SOUND_URLS.MENU_BGM);
    bgmRef.current.loop = true;
    bgmRef.current.volume = 0.4;
    
    return () => {
      bgmRef.current?.pause();
    };
  }, []);

  // Generate City Map Logic (Runs once or uses cache)
  useEffect(() => {
    const generateCityMap = async () => {
      if (!process.env.API_KEY) return;
      
      // We check if it's the default URL (either freepik or placehold.co) to decide whether to generate.
      if (cityMapImage.includes("freepik") || cityMapImage.includes("placehold.co")) {
         try {
           const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
           // Refined Prompt for better results
           const prompt = "Aerial top-down view map of a vibrant Roblox city with a winding blue river, lush green trees, colorful blocky buildings, and flocks of white birds flying in the sky. Bright sunny day, high quality, detailed 4k game texture. Square or 4:3 aspect ratio.";
           
           const response = await ai.models.generateContent({
             model: 'gemini-2.5-flash-image',
             contents: { parts: [{ text: prompt }] },
           });

           if (response.candidates?.[0]?.content?.parts?.[0]?.inlineData) {
             const data = response.candidates[0].content.parts[0].inlineData;
             setCityMapImage(`data:${data.mimeType || 'image/png'};base64,${data.data}`);
           }
         } catch (e) {
           console.log("Using default city map due to error", e);
         }
      }
    };
    // Trigger generation shortly after load to prioritize UI rendering
    const timer = setTimeout(generateCityMap, 2000);
    return () => clearTimeout(timer);
  }, [cityMapImage]);

  // --- AUDIO LOGIC (Dynamic BGM) ---
  const playBGM = (url: string) => {
    if (!bgmRef.current) return;
    
    // If currently playing the same URL, do nothing
    if (bgmRef.current.src === url && !bgmRef.current.paused) return;

    // Switch Track
    bgmRef.current.src = url;
    bgmRef.current.load();
    
    if (!isMuted) {
      bgmRef.current.play().catch(error => {
        console.log('Autoplay prevented:', error);
      });
    }
  };

  // Manage BGM based on Stage
  useEffect(() => {
    if (stage === 'SPLASH' || stage === 'LOGIN' || stage === 'MODE_SELECTION' || stage === 'VIDEO_INTRO' || stage === 'MATERIALS' || stage === 'OBJECTIVES' || stage === 'HOW_TO' || stage === 'AVATAR_SELECTION') {
      playBGM(SOUND_URLS.MENU_BGM);
    } else if (stage === 'GAMEPLAY' || stage === 'LEVEL_COMPLETE' || stage === 'LEVEL_BRIEFING' || stage === 'MINIGAME') {
      playBGM(SOUND_URLS.GAMEPLAY_BGM); 
    } else if (stage === 'GAME_OVER') {
      playBGM(SOUND_URLS.VICTORY_BGM);
    }
  }, [stage]);

  const toggleAudio = () => {
    setIsMuted(!isMuted);
    if (bgmRef.current) {
      if (isMuted) { // Unmuting
        bgmRef.current.play().catch(e => console.log('BGM play failed:', e));
      } else { // Muting
        bgmRef.current.pause();
      }
    }
  };

  const playSfx = (type: 'CORRECT' | 'WRONG' | 'LEVEL_UP' | 'ACTION' | 'NEXT_Q' | 'CLICK' | 'SUBMIT') => {
    if (!isMuted) {
      let audioRef = null;
      if (type === 'CORRECT') audioRef = sfxCorrectRef.current;
      else if (type === 'WRONG') audioRef = sfxWrongRef.current;
      else if (type === 'LEVEL_UP') audioRef = sfxLevelUpRef.current;
      else if (type === 'ACTION') audioRef = sfxActionRef.current;
      else if (type === 'NEXT_Q') audioRef = sfxNextQRef.current;
      else if (type === 'CLICK') audioRef = sfxClickRef.current;
      else if (type === 'SUBMIT') audioRef = sfxSubmitRef.current;

      if (audioRef) {
        audioRef.currentTime = 0;
        audioRef.play().catch(() => {});
      }
    }
  };

  const handleStart = () => {
    if (bgmRef.current && !isMuted) {
      bgmRef.current.play().catch(() => console.log('Wait for interaction'));
    }
    setStage('LOGIN');
  };

  const handleRestart = () => {
    setPlayer({
      name: '',
      className: '',
      avatar: null,
      mode: 'CLASSIC',
      ecoCoins: 0,
      buildings: [],
      badges: []
    });
    setCurrentLevelIndex(0);
    setCurrentQuestionIndex(0);
    setCurrentScore(0);
    setLevelFeedback(null);
    setFeedbackType(null);
    resetQuizState();
    
    // Reset Map to trigger regeneration if API key is present
    setCityMapImage("https://placehold.co/800x600/10b981/ecfdf5?text=Roblox+City+Generating...&font=roboto");
    
    setStage('SPLASH');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (player.name && player.className) {
      setStage('MODE_SELECTION');
    }
  };

  const handleModeSelect = (mode: VisualMode) => {
    setPlayer(prev => ({ ...prev, mode }));
    setStage('VIDEO_INTRO');
  };

  const handleAvatarSelect = (avatarId: any) => {
    setPlayer(prev => ({ ...prev, avatar: avatarId }));
    setStage('GAMEPLAY');
  };

  const resetQuizState = () => {
    setSelectedOption(null);
    setSelectedOptions([]);
    setMatchedPairs([]);
    setSelectedLeft(null);
    setLevelFeedback(null);
    setFeedbackType(null);
  };

  const handleLevelFlow = () => {
    const level = LEVELS[currentLevelIndex];
    const isFinalLevel = currentLevelIndex >= LEVELS.length - 1;

    setStage('CUTSCENE');
    
    // After cutscene animation, decide where to go
    setTimeout(() => {
      if (isFinalLevel) {
         handleFinishLevel(false); 
      } else if (level.minigame) {
        setMinigameCompleted(false);
        setStage('MINIGAME');
        playSfx('ACTION'); // Trigger Action Sound
      } else {
        handleFinishLevel(false);
      }
    }, 4000); // 4 seconds cutscene
  };

  const handleMinigameComplete = () => {
    setMinigameCompleted(true);
    playSfx('CORRECT');
    const level = LEVELS[currentLevelIndex];
    
    // Add minigame bonus
    if (level.minigame?.bonusCoins) {
       setPlayer(prev => ({
         ...prev,
         ecoCoins: prev.ecoCoins + (level.minigame?.bonusCoins || 0)
       }));
    }
    
    setTimeout(() => {
      handleFinishLevel(true); // From minigame
    }, 3000); // Show result for 3s then go to evaluation
  };

  const handleFinishLevel = (fromMinigame: boolean) => {
    const level = LEVELS[currentLevelIndex];
    const newBuildings = level.rewardBuildings;
    
    setPlayer(prev => ({
      ...prev,
      ecoCoins: prev.ecoCoins + level.rewardCoins,
      buildings: [...prev.buildings, ...newBuildings]
    }));
    
    setReflection('');
    
    const isFinalLevel = currentLevelIndex >= LEVELS.length - 1;
    if (isFinalLevel) {
       setPlayer(prev => ({
          ...prev,
          badges: ['EcoHero', 'Sahabat Bumi', 'Penjaga Alam']
        }));
       setStage('GAME_OVER');
       playSfx('LEVEL_UP'); // Victory sound for Game Over
    } else {
       setStage('LEVEL_COMPLETE'); // This is the Evaluation Screen
       playSfx('LEVEL_UP'); // Level Up sound
    }
  };

  const goToBriefing = () => {
    setCommandInput('');
    setStage('LEVEL_BRIEFING');
  };

  const startNextLevel = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (currentLevelIndex < LEVELS.length - 1) {
        setCurrentLevelIndex(prev => prev + 1);
        setCurrentQuestionIndex(0);
        setCurrentScore(0);
        resetQuizState();
        setStage('GAMEPLAY');
      }
    }, 3000); 
  };

  // --- VISUAL HELPERS ---
  const getContainerStyle = () => {
    switch (player.mode) {
      case 'CLASSIC': return 'bg-yellow-400 font-mono';
      case 'LOWPOLY': return 'bg-sky-200 font-sans';
      case 'MODERN': default: return 'bg-gradient-to-br from-indigo-500 to-purple-600 font-sans';
    }
  };

  const getCardStyle = () => {
    if (player.mode === 'CLASSIC') return 'border-4 border-black shadow-none rounded-none bg-white';
    if (player.mode === 'LOWPOLY') return 'border-b-8 border-r-8 border-sky-600 shadow-xl rounded-2xl bg-white';
    return 'border border-white/20 shadow-2xl backdrop-blur-md bg-white/90 rounded-3xl';
  };

  // --- IMAGE GENERATION LOGIC ---

  // Reusable function to fetch image
  const fetchRobloxImage = async (promptText: string): Promise<string | null> => {
    if (!process.env.API_KEY) {
        console.warn("API Key not found.");
        return null;
    }
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      // Optimized Prompt for Roblox style
      const fullPrompt = `Roblox style game screenshot, 3D render, kid friendly, colorful, bright lighting, blocky characters. Scene description: ${promptText}. High quality, 4k.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: fullPrompt }] },
      });

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          }
        }
      }
      return null;
    } catch (error) {
      console.error("GenAI Error:", error);
      return null;
    }
  };

  // Effect to load Minigame Action Image
  useEffect(() => {
    if (stage === 'MINIGAME') {
        const level = LEVELS[currentLevelIndex];
        if (level.minigame) {
            // Set fallback first
            setMinigameImage(level.minigame.visualImage); 
            
            // Try to generate unique one if API key exists
            fetchRobloxImage(level.minigame.visualDescription).then(img => {
                if (img) setMinigameImage(img);
            });
        }
    }
  }, [stage, currentLevelIndex]);

  // Effect to load Current Image and PREFETCH Next Image
  useEffect(() => {
    if (stage !== 'GAMEPLAY') return;

    const level = LEVELS[currentLevelIndex];
    const question = level.questions[currentQuestionIndex];
    const cacheKey = `${currentLevelIndex}-${currentQuestionIndex}`;

    // Cycle loading messages
    const msgInterval = setInterval(() => {
        setLoadingMsgIndex(prev => (prev + 1) % LOADING_MESSAGES.length);
    }, 800);

    // 1. Load Current Image
    const loadCurrentImage = async () => {
      // Check cache first
      if (imageCache[cacheKey]) {
        setGeneratedImage(imageCache[cacheKey]);
        setIsGeneratingImage(false);
      } else {
        // Not in cache, fetch it
        setIsGeneratingImage(true);
        setGeneratedImage(null);
        
        const imgData = await fetchRobloxImage(question.visualization);
        
        if (imgData) {
            setGeneratedImage(imgData);
            setImageCache(prev => ({ ...prev, [cacheKey]: imgData }));
        } else {
            setGeneratedImage(question.visualizationImage); // Fallback
        }
        setIsGeneratingImage(false);
      }
    };

    loadCurrentImage();

    // 2. Prefetch Next Image (Background)
    const prefetchNextImage = async () => {
        // Determine next question index
        let nextLvl = currentLevelIndex;
        let nextQ = currentQuestionIndex + 1;

        if (nextQ >= level.questions.length) {
            // If end of level, maybe prefetch next level start?
             if (nextLvl < LEVELS.length - 1) {
                nextLvl++;
                nextQ = 0;
             } else {
                return; // End of game
             }
        }

        const nextCacheKey = `${nextLvl}-${nextQ}`;
        
        // Only fetch if not already in cache
        if (!imageCache[nextCacheKey]) {
             const nextQuestion = LEVELS[nextLvl].questions[nextQ];
             // Delay slightly to prioritize current UI rendering
             setTimeout(async () => {
                 const imgData = await fetchRobloxImage(nextQuestion.visualization);
                 if (imgData) {
                     setImageCache(prev => ({ ...prev, [nextCacheKey]: imgData }));
                 }
             }, 1000);
        }
    };

    prefetchNextImage();

    return () => clearInterval(msgInterval);
  }, [currentLevelIndex, currentQuestionIndex, stage]);

  // Prefetch first question of next level during briefing
  useEffect(() => {
    if (stage === 'LEVEL_BRIEFING' && currentLevelIndex < LEVELS.length - 1) {
        const nextLvl = currentLevelIndex + 1;
        const nextQ = 0;
        const nextCacheKey = `${nextLvl}-${nextQ}`;
        
        if (!imageCache[nextCacheKey]) {
            const nextQuestion = LEVELS[nextLvl].questions[nextQ];
            fetchRobloxImage(nextQuestion.visualization).then(img => {
                if(img) setImageCache(prev => ({ ...prev, [nextCacheKey]: img }));
            });
        }
    }
  }, [stage, currentLevelIndex]);


  // --- QUIZ LOGIC ---

  const checkAnswer = () => {
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    const level = LEVELS[currentLevelIndex];
    const question = level.questions[currentQuestionIndex];
    let isCorrect = false;

    if (question.type === 'PG') {
      isCorrect = selectedOption === question.correctAnswer;
    } else if (question.type === 'TRUE_FALSE') {
      isCorrect = selectedOption === String(question.correctAnswer);
    } else if (question.type === 'PGK') {
      const correctArr = question.correctAnswer as string[];
      isCorrect = selectedOptions.length === correctArr.length && 
                  selectedOptions.every(opt => correctArr.includes(opt));
    } else if (question.type === 'MATCHING') {
      const correctPairs = question.pairs || [];
      isCorrect = matchedPairs.length === correctPairs.length;
    }

    if (isCorrect) {
      playSfx('CORRECT');
      const feedback = question.correctFeedback || FEEDBACK_TEXT.CORRECT[Math.floor(Math.random() * FEEDBACK_TEXT.CORRECT.length)];
      setLevelFeedback(feedback);
      setFeedbackType('CORRECT');
      setCurrentScore(prev => prev + 10);
    } else {
      playSfx('WRONG');
      const feedback = question.wrongFeedback || FEEDBACK_TEXT.WRONG[Math.floor(Math.random() * FEEDBACK_TEXT.WRONG.length)];
      setLevelFeedback(feedback);
      setFeedbackType('WRONG');
    }

    const isLastQuestion = currentQuestionIndex >= level.questions.length - 1;

    setTimeout(() => {
      setLevelFeedback(null);
      setFeedbackType(null);
      isProcessingRef.current = false;

      if (!isLastQuestion) {
        setCurrentQuestionIndex(prev => prev + 1);
        playSfx('NEXT_Q'); // Next Question Sound
        resetQuizState();
      } else {
        handleLevelFlow(); 
      }
    }, 3500);
  };

  const handleMatchClick = (side: 'left' | 'right', text: string) => {
    playSfx('CLICK'); // Click SFX
    if (side === 'left') {
      setSelectedLeft(text);
    } else {
      if (selectedLeft) {
        const question = LEVELS[currentLevelIndex].questions[currentQuestionIndex];
        const validPair = question.pairs?.find(p => p.left === selectedLeft && p.right === text);
        
        if (validPair) {
          setMatchedPairs(prev => [...prev, { left: selectedLeft, right: text }]);
        }
        setSelectedLeft(null);
      }
    }
  };

  // --- RENDERERS ---

  const renderSplash = () => (
    <div className="text-center space-y-8 animate-fade-in p-4 max-w-4xl mx-auto">
      <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-sm border-2 border-white/30 shadow-2xl">
        <h1 className="text-5xl md:text-7xl font-extrabold text-white drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)] mb-4">
          KOTA CAHAYA QUR'ANI
        </h1>
        <div className="text-2xl font-bold text-yellow-300 drop-shadow-md mb-8">
          Roblox Islamic City Builder
        </div>
        
        <div className="bg-black/40 text-white p-6 rounded-xl text-lg md:text-xl leading-relaxed border-l-8 border-green-500 mb-8">
          “Dunia Roblox-mu sedang rusak… Sungai berubah hijau, pohon roboh, dan warga sedang bingung.
          Kamu terpilih sebagai <span className="text-yellow-400 font-bold">Wali Kota Cahaya</span> untuk membangun kota Islami yang bersih dan penuh berkah.”
        </div>

        {/* FOOTNOTE START */}
        <div className="border-t-2 border-white/20 pt-6 flex flex-col items-center gap-1 text-white text-shadow-sm">
          <h3 className="text-xl font-bold tracking-wide">Pendidikan Agama Islam</h3>
          <p className="text-white/90 font-medium">Kelas 8 • Tingkat SMP • Kabupaten Mojokerto</p>
          <div className="mt-2 bg-gradient-to-r from-emerald-600 to-green-500 px-6 py-2 rounded-full border border-green-300 shadow-lg transform hover:scale-105 transition-transform">
            <span className="font-bold text-sm md:text-base">Materi "Melestarikan Alam, Menjaga Kehidupan"</span>
          </div>
        </div>
        {/* FOOTNOTE END */}

      </div>
      <RobloxButton onClick={handleStart} className="text-2xl px-12 py-4 animate-bounce shadow-[0_0_20px_rgba(59,130,246,0.6)]">
        MULAI PETUALANGAN
      </RobloxButton>
    </div>
  );

  const renderLogin = () => (
    <div className={`max-w-md w-full p-8 ${getCardStyle()}`}>
      <h2 className="text-3xl font-bold text-center mb-6 text-slate-800 flex items-center justify-center gap-2">
        <User size={32} /> LOGIN PEMAIN
      </h2>
      <form onSubmit={handleLogin} className="space-y-6">
        <div>
          <label className="block text-slate-700 font-bold mb-2">Nama Lengkap</label>
          <input 
            type="text" 
            required
            className="w-full p-4 rounded-lg bg-slate-100 border-2 border-slate-300 focus:border-blue-500 focus:outline-none transition-colors"
            placeholder="Ketik namamu..."
            value={player.name}
            onChange={e => setPlayer({...player, name: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-slate-700 font-bold mb-2">Kelas</label>
          <input 
            type="text" 
            required
            className="w-full p-4 rounded-lg bg-slate-100 border-2 border-slate-300 focus:border-blue-500 focus:outline-none transition-colors"
            placeholder="Contoh: 8A"
            value={player.className}
            onChange={e => setPlayer({...player, className: e.target.value})}
          />
        </div>
        <RobloxButton type="submit" fullWidth>MASUK KOTA</RobloxButton>
      </form>
    </div>
  );

  const renderModeSelection = () => (
    <div className="max-w-4xl w-full p-6 text-center">
      <h2 className="text-4xl font-bold text-white mb-2 drop-shadow-md">Halo, {player.name}!</h2>
      <p className="text-xl text-white mb-8">Pilih gaya visual duniamu:</p>
      
      <div className="grid md:grid-cols-3 gap-6">
        {VISUAL_MODES.map(mode => (
          <button
            key={mode.id}
            onClick={() => handleModeSelect(mode.id)}
            className={`group relative p-6 bg-white rounded-xl transition-all transform hover:-translate-y-2 hover:shadow-2xl text-left border-b-8 ${
              mode.id === 'CLASSIC' ? 'border-yellow-600' :
              mode.id === 'MODERN' ? 'border-purple-600' : 'border-sky-600'
            }`}
          >
            <div className={`w-16 h-16 rounded-full mb-4 flex items-center justify-center text-white font-bold text-2xl
              ${mode.id === 'CLASSIC' ? 'bg-yellow-500 rounded-none' :
                mode.id === 'MODERN' ? 'bg-purple-500 shadow-lg' : 'bg-sky-500'
              }
            `}>
              {mode.id === 'CLASSIC' ? 'R' : mode.id === 'MODERN' ? '3D' : 'Poly'}
            </div>
            <h3 className="text-2xl font-bold text-slate-800 group-hover:text-blue-600">{mode.name}</h3>
            <p className="text-slate-500 mt-2">{mode.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );

  const renderVideoIntro = () => (
    <div className={`max-w-3xl w-full p-8 ${getCardStyle()}`}>
      <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
        <Play className="text-red-500" fill="currentColor" /> VIDEO KERUSAKAN ALAM
      </h2>
      {/* Container Video Portrait (9:16) - Dibuat seperti layar HP */}
      <div className="mx-auto w-full max-w-[360px] aspect-[9/16] bg-black rounded-2xl border-4 border-slate-800 shadow-xl mb-6 relative overflow-hidden group">
        <iframe 
          className="w-full h-full"
          src="https://www.instagram.com/reel/DRx5Xpvkzbt/embed" 
          title="Video Pembuka"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen
        ></iframe>
      </div>
      <p className="text-center mb-6 text-slate-600 font-medium">
        Tonton video di atas untuk memahami misi kita!
      </p>
      <RobloxButton onClick={() => setStage('MATERIALS')} variant="success" fullWidth>
        SAYA SUDAH NONTON
      </RobloxButton>
    </div>
  );

  const renderMaterials = () => (
    <div className={`max-w-3xl w-full p-8 ${getCardStyle()}`}>
      <h2 className="text-3xl font-bold mb-6 flex items-center gap-3 text-emerald-700">
        <BookOpen /> MATERI PENGANTAR
      </h2>
      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
        {[
          { title: "Q.S. Ar-Rum/30:41", content: "Kerusakan alam terjadi karena perbuatan manusia. Allah ingin kita sadar dan kembali menjaga bumi.", icon: <AlertTriangle className="text-orange-500"/> },
          { title: "Q.S. Ibrahim/14:32", content: "Allah menurunkan hujan, menumbuhkan tanaman, menyediakan buah-buahan, sungai, dan kapal sebagai nikmat untuk manusia.", icon: <Leaf className="text-green-500"/> },
          { title: "Q.S. Az-Zukhruf/43:13", content: "Kendaraan adalah nikmat Allah. Kita harus bersyukur setiap kali menggunakannya.", icon: <Truck className="text-blue-500"/> },
          { title: "Hadis Menanam Pohon", content: "Setiap tanaman yang dimakan hewan atau manusia menjadi sedekah bagi penanamnya.", icon: <Heart className="text-red-500"/> }
        ].map((item, idx) => (
          <div key={idx} className="bg-slate-50 p-4 rounded-lg border-l-4 border-emerald-500 shadow-sm">
            <h3 className="font-bold text-lg flex items-center gap-2 mb-2">{item.icon} {item.title}</h3>
            <p className="text-slate-700">{item.content}</p>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <RobloxButton onClick={() => setStage('OBJECTIVES')} fullWidth>LANJUT</RobloxButton>
      </div>
    </div>
  );

  const renderObjectives = () => (
    <div className={`max-w-2xl w-full p-8 ${getCardStyle()}`}>
      <h2 className="text-3xl font-bold mb-6 flex items-center gap-3 text-indigo-700">
        <Target /> TUJUAN BELAJAR
      </h2>
      <ul className="space-y-4 mb-8">
        {[
          "Menjelaskan isi 3 ayat Al-Qur’an & 1 hadis tentang alam",
          "Membiasakan perilaku ramah lingkungan",
          "Membangun kota Islami ramah lingkungan",
          "Mensyukuri nikmat Allah melalui alam & kendaraan"
        ].map((goal, i) => (
          <li key={i} className="flex items-start gap-3 bg-indigo-50 p-3 rounded-lg">
            <CheckCircle className="text-indigo-500 flex-shrink-0" />
            <span className="font-medium text-slate-700">{goal}</span>
          </li>
        ))}
      </ul>
      <RobloxButton onClick={() => setStage('HOW_TO')} fullWidth>BAGAIMANA CARANYA?</RobloxButton>
    </div>
  );

  const renderHowTo = () => (
    <div className={`max-w-2xl w-full p-8 ${getCardStyle()}`}>
      <h2 className="text-3xl font-bold mb-6 flex items-center gap-3 text-orange-600">
        <Gamepad2 /> CARA BERMAIN
      </h2>
      <div className="bg-orange-50 p-6 rounded-xl border-2 border-orange-200 mb-8">
        <p className="mb-4 text-lg">Kamu adalah <span className="font-bold">Wali Kota Cahaya</span>.</p>
        <p className="mb-4">Untuk membangun kotamu:</p>
        <div className="grid grid-cols-1 gap-3">
          <div className="flex items-center gap-2 font-bold text-slate-700">✔ Jawab Soal PAI</div>
          <div className="flex items-center gap-2 font-bold text-slate-700">✔ Kumpulkan EcoCoins</div>
          <div className="flex items-center gap-2 font-bold text-slate-700">✔ Dapatkan Building Blocks</div>
        </div>
      </div>
      <RobloxButton onClick={() => setStage('AVATAR_SELECTION')} fullWidth>PILIH AVATAR</RobloxButton>
    </div>
  );

  const renderAvatarSelection = () => (
    <div className="max-w-5xl w-full p-4">
      <h2 className="text-4xl font-bold text-center text-white mb-8 drop-shadow-md">PILIH AVATAR-MU</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {AVATARS.map((av) => (
          <div 
            key={av.id} 
            className={`relative bg-white p-6 rounded-2xl shadow-xl transform transition-all hover:scale-105 hover:-translate-y-2 border-b-8 border-slate-300 cursor-pointer`}
            onClick={() => handleAvatarSelect(av.id)}
          >
            <div className={`h-32 rounded-xl mb-4 ${av.color} flex items-center justify-center shadow-inner overflow-hidden`}>
              {/* Avatar Image */}
              <img src={av.image} alt={av.name} className="w-full h-full object-cover" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800 text-center">{av.name}</h3>
            <p className="text-center text-slate-500 text-sm mt-2">{av.desc}</p>
            <div className="mt-4 text-center">
              <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                Select
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderCutscene = () => {
    const currentAvatar = AVATARS.find(a => a.id === player.avatar);
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col items-center justify-center text-white overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 opacity-20 bg-[url('https://img.freepik.com/free-vector/pixel-art-mystical-background_52683-87349.jpg')] bg-cover bg-center animate-pulse"></div>
        
        <div className="relative z-10 flex flex-col items-center space-y-8 animate-fade-in-up">
           <div className={`w-32 h-32 rounded-full border-4 border-white shadow-[0_0_50px_rgba(255,255,255,0.5)] overflow-hidden ${currentAvatar?.color} animate-bounce`}>
              <img src={currentAvatar?.image} alt="Avatar" className="w-full h-full object-cover" />
           </div>
           
           <div className="text-center">
             <h2 className="text-6xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-white to-yellow-400 animate-pulse">
               LOADING...
             </h2>
             <p className="text-xl font-mono text-cyan-300 mt-4 bg-black/50 px-4 py-2 rounded">
               🌈 Blok-blok cahaya berputar… Kota Cahaya sedang memproses perubahan…
             </p>
           </div>

           <div className="w-64 h-4 bg-slate-700 rounded-full overflow-hidden border-2 border-slate-500">
             <div className="h-full bg-green-500 animate-[width_3s_ease-in-out_forwards]" style={{width: '0%'}}></div>
           </div>
        </div>
      </div>
    );
  };

  const renderMinigame = () => {
    const level = LEVELS[currentLevelIndex];
    if (!level.minigame) return null;

    return (
      <div className={`max-w-4xl w-full p-8 ${getCardStyle()} animate-fade-in flex flex-col md:flex-row gap-8 items-center`}>
        
        {/* Left: Image Visualization */}
        <div className="w-full md:w-1/2">
             <div className="aspect-video bg-slate-200 rounded-xl overflow-hidden shadow-lg border-4 border-white relative group">
                <img 
                  src={minigameImage || level.minigame.visualImage} 
                  alt="Minigame Action" 
                  className="w-full h-full object-cover transform transition-transform duration-700 hover:scale-110"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                
                {/* Action Badge */}
                <div className="absolute top-4 left-4 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-md animate-pulse">
                   🔴 LIVE ACTION
                </div>
             </div>
        </div>

        {/* Right: Controls */}
        <div className="w-full md:w-1/2 text-center md:text-left">
            <div className="mb-6">
                <div className="inline-flex items-center gap-2 text-orange-600 font-black text-xl uppercase mb-2">
                    <Hammer size={24} /> Misi Tantangan
                </div>
                <h2 className="text-3xl font-extrabold text-slate-800 leading-tight">{level.minigame.description}</h2>
            </div>
            
            <div className="bg-orange-50 p-6 rounded-xl border-2 border-orange-200 mb-6 shadow-inner">
                {minigameCompleted ? (
                    <div className="animate-fade-in bg-green-100 p-4 rounded-lg border-2 border-green-400">
                        <p className="text-green-800 font-black text-lg">{level.minigame.resultNarrative}</p>
                        <div className="mt-2 text-sm font-bold text-green-600 bg-white inline-block px-3 py-1 rounded-full border border-green-200">
                        + {level.minigame.bonusCoins} EcoCoins
                        </div>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm font-bold text-slate-500">
                            Ketik <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded border border-blue-200 uppercase">{level.minigame.actionCommand}</span> untuk memulai:
                        </p>
                        <div className="flex gap-2 justify-center md:justify-start">
                            <input 
                            type="text" 
                            className="w-full max-w-xs p-3 rounded-lg bg-white border-2 border-slate-300 text-center uppercase font-black tracking-widest focus:border-orange-500 outline-none shadow-sm"
                            placeholder="..."
                            value={commandInput}
                            onChange={(e) => setCommandInput(e.target.value.toUpperCase())}
                            />
                        </div>
                        <RobloxButton 
                            onClick={handleMinigameComplete} 
                            disabled={commandInput !== level.minigame.actionCommand}
                            variant="primary"
                            className="disabled:opacity-50"
                            fullWidth
                        >
                            LAKUKAN AKSI
                        </RobloxButton>
                    </div>
                )}
            </div>
        </div>
      </div>
    );
  };

  const renderLevelComplete = () => { // EVALUATION SCREEN
    const level = LEVELS[currentLevelIndex];
    return (
      <div className={`max-w-2xl w-full p-8 animate-fade-in ${getCardStyle()}`}>
         <div className="text-center mb-6">
           <h2 className="text-4xl font-extrabold text-slate-800 uppercase flex items-center justify-center gap-3">
             <Star size={40} className="text-yellow-500 fill-yellow-500" /> 
             EVALUASI LEVEL {level.id}
             <Star size={40} className="text-yellow-500 fill-yellow-500" />
           </h2>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
           <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
             <div className="text-xs font-bold text-slate-500 uppercase mb-1">Skor Quiz</div>
             <div className="text-2xl font-black text-slate-800">
               {currentScore} Poin
             </div>
           </div>
           <div className="bg-green-50 p-4 rounded-xl border border-green-200 text-center">
             <div className="text-xs font-bold text-green-600 uppercase mb-1">EcoCoins Total</div>
             <div className="text-2xl font-black text-green-700">+{level.rewardCoins}</div>
           </div>
           <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 text-center">
             <div className="text-xs font-bold text-blue-600 uppercase mb-1">Bangunan</div>
             <div className="text-sm font-bold text-blue-800 leading-tight">
               {level.rewardBuildings.length} Baru
             </div>
           </div>
         </div>

         <div className="bg-indigo-50 p-6 rounded-xl border-l-8 border-indigo-500 mb-8 shadow-sm">
            <h3 className="font-bold text-indigo-800 mb-2 flex items-center gap-2">
              <BookOpen size={18} /> PELAJARAN UTAMA
            </h3>
            <p className="text-slate-700 font-medium italic">"{level.verse} mengajarkan kita untuk menjaga bumi dan bersyukur atas nikmat-Nya."</p>
         </div>

         <RobloxButton onClick={goToBriefing} fullWidth>
            BRIEFING MISI BERIKUTNYA <ArrowRight className="inline ml-2" size={20} />
         </RobloxButton>
      </div>
    );
  };

  const renderLevelBriefing = () => {
    const nextLevel = LEVELS[currentLevelIndex + 1];
    
    // Safety check although logic prevents this
    if (!nextLevel) return null;

    return (
      <div className={`max-w-2xl w-full p-8 animate-fade-in ${getCardStyle()}`}>
        <div className="text-center mb-8">
           <div className="inline-block p-4 bg-blue-500 rounded-full border-4 border-blue-700 mb-4 shadow-lg animate-bounce">
             <MapIcon size={48} className="text-white" />
           </div>
           <h2 className="text-3xl font-extrabold text-slate-800 uppercase">MISI SELANJUTNYA</h2>
           <div className="w-full h-1 bg-slate-200 my-4 rounded-full"></div>
           <h3 className="text-2xl font-black text-blue-600 mb-2">{nextLevel.title}</h3>
           <p className="text-slate-500 font-bold">Level {nextLevel.id}</p>
        </div>

        <div className="bg-blue-50 p-6 rounded-xl border-l-8 border-blue-500 mb-8 shadow-sm text-left">
           <h4 className="font-bold text-blue-800 mb-2 flex items-center gap-2">
              <MessageSquare size={18} /> PENGANTAR
           </h4>
           <p className="text-slate-700 font-medium italic">"{nextLevel.narrative}"</p>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
           <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold">Ayat</div>
              <div className="font-bold text-slate-800 text-sm truncate">{nextLevel.verse}</div>
           </div>
           <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-center">
              <div className="text-xs text-slate-500 uppercase font-bold">Reward</div>
              <div className="font-bold text-green-600 text-sm">{nextLevel.rewardCoins} Coins</div>
           </div>
        </div>

        <RobloxButton onClick={startNextLevel} fullWidth variant="success">
           MULAI PETUALANGAN <Play className="inline ml-2" size={20} fill="currentColor" />
        </RobloxButton>
      </div>
    );
  };
  
  const renderLoading = () => (
    <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col items-center justify-center text-white space-y-8 animate-fade-in">
      <div className="relative">
        <div className="w-24 h-24 border-8 border-slate-700 rounded-2xl animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
           <div className="w-12 h-12 bg-blue-500 rounded animate-bounce"></div>
        </div>
      </div>
      <div className="text-center">
        <h2 className="text-3xl font-black mb-2">MEMUAT KOTA...</h2>
        <p className="text-slate-400 font-mono animate-pulse">Menyiapkan aset Roblox...</p>
      </div>
    </div>
  );

  const renderGameOver = () => (
    <div className="text-center p-8 animate-fade-in max-w-4xl mx-auto">
      <div className="bg-white/90 backdrop-blur-xl p-12 rounded-3xl shadow-2xl border-4 border-yellow-400">
        <Trophy size={80} className="text-yellow-500 mx-auto mb-6 animate-pulse" />
        <h1 className="text-5xl font-extrabold text-slate-800 mb-2">SELAMAT, {player.name}!</h1>
        <p className="text-2xl text-slate-600 mb-8">Kamu resmi menjadi:</p>
        
        <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white py-4 px-8 rounded-xl inline-block text-3xl font-black shadow-lg transform -rotate-2 mb-12">
          🌟 GUARDIAN KOTA CAHAYA QUR’ANI 🌟
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {player.badges.map((badge, i) => (
            <div key={i} className="bg-slate-50 p-6 rounded-xl border-2 border-slate-200 flex flex-col items-center gap-3">
              <div className="bg-green-100 p-4 rounded-full">
                <Leaf className="text-green-600" size={32} />
              </div>
              <span className="font-bold text-slate-700 text-lg">{badge}</span>
            </div>
          ))}
        </div>

        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 mb-8">
          <h3 className="font-bold text-blue-800 mb-4">Statistik Akhir</h3>
          <div className="flex justify-center gap-8 text-slate-700">
            <div>
              <span className="block text-3xl font-bold">{player.ecoCoins}</span>
              <span className="text-sm uppercase font-bold text-slate-400">EcoCoins</span>
            </div>
            <div>
              <span className="block text-3xl font-bold">{player.buildings.length}</span>
              <span className="text-sm uppercase font-bold text-slate-400">Bangunan</span>
            </div>
          </div>
        </div>

        <RobloxButton onClick={handleRestart} variant="primary">
          MAIN LAGI
        </RobloxButton>
      </div>
    </div>
  );

  const renderGameplay = () => {
    const level = LEVELS[currentLevelIndex];
    const question = level.questions[currentQuestionIndex];
    const currentAvatar = AVATARS.find(a => a.id === player.avatar);

    // Dynamic Animation Classes based on Feedback
    const containerAnimation = feedbackType === 'WRONG' ? 'animate-[shake_0.5s_ease-in-out]' : '';
    const feedbackAnimation = feedbackType === 'CORRECT' ? 'scale-110' : '';

    return (
      <div className="w-full max-w-5xl flex flex-col md:flex-row gap-6 p-4">
        {/* Style tag for custom shake animation since Tailwind default doesn't have a strong shake */}
        <style>{`
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-8px) rotate(-5deg); }
            75% { transform: translateX(8px) rotate(5deg); }
          }
          @keyframes width {
            from { width: 0%; }
            to { width: 100%; }
          }
        `}</style>

        {/* Left: Game Status & City View */}
        <div className="w-full md:w-1/3 space-y-4">
          {/* Profile Card */}
          <div className={`bg-white p-4 rounded-xl shadow-lg border-b-4 border-slate-200`}>
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-14 h-14 rounded-full overflow-hidden border-2 border-slate-300 bg-slate-100`}>
                {currentAvatar ? (
                  <img src={currentAvatar.image} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User size={24} className="m-auto mt-2" />
                )}
              </div>
              <div>
                <div className="font-bold text-slate-800 text-lg">{player.name}</div>
                <div className="text-xs text-slate-500 font-bold uppercase">{currentAvatar?.name || 'Wali Kota'}</div>
                <div className="text-xs text-slate-400">Level {level.id}</div>
              </div>
            </div>
            <div className="flex justify-between items-center bg-slate-100 p-2 rounded-lg mt-2">
              <div className="flex items-center gap-1 text-yellow-600 font-bold">
                <div className="w-4 h-4 bg-yellow-400 rounded-full border border-yellow-600"></div>
                {player.ecoCoins}
              </div>
              <div className="text-xs font-bold text-slate-400">{player.mode} MODE</div>
            </div>
          </div>

          {/* City Puzzle Map - NEW JIGSAW IMPLEMENTATION */}
          <div className="bg-emerald-600 p-4 rounded-xl shadow-lg border-b-4 border-emerald-800">
            <h3 className="font-bold text-white mb-3 flex items-center gap-2 drop-shadow-md">
              <Puzzle size={18} /> PUZZLE KOTA SAYA
            </h3>
            
            {/* The Puzzle Container: 4:3 Aspect Ratio for 4 cols x 3 rows grid */}
            <div className="relative w-full pb-[75%] bg-emerald-900 rounded-lg overflow-hidden border-4 border-emerald-700 shadow-inner">
               <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 gap-[1px] bg-emerald-800/50">
                  {/* We map strictly 12 cells for a 4x3 grid */}
                  {Array.from({ length: 12 }).map((_, idx) => {
                     const buildingName = ALL_BUILDINGS[idx] || `Area ${idx+1}`;
                     const isUnlocked = player.buildings.includes(buildingName);
                     
                     // Calculate background position for this specific cell
                     // Grid is 4 cols (0-3), 3 rows (0-2)
                     const col = idx % 4; 
                     const row = Math.floor(idx / 4);
                     
                     return (
                        <div 
                           key={idx}
                           className="relative w-full h-full overflow-hidden group"
                        >
                           {/* The Map Image Segment */}
                           <div 
                              className={`absolute inset-0 transition-all duration-1000 ease-out ${isUnlocked ? 'opacity-100 scale-100 filter-none' : 'opacity-10 scale-90 blur-sm grayscale'}`}
                              style={{
                                 backgroundImage: `url(${cityMapImage})`,
                                 backgroundSize: '400% 300%', // 4x width, 3x height to cover grid
                                 backgroundPosition: `${col * (100/3)}% ${row * (100/2)}%` // Align to specific grid cell
                              }}
                           />
                           
                           {/* Locked State Overlay */}
                           {!isUnlocked && (
                              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                 <Lock size={12} className="text-white/30" />
                              </div>
                           )}

                           {/* Unlocked Hover Effect */}
                           {isUnlocked && (
                              <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white p-1 text-center pointer-events-none z-10">
                                 <div className="text-yellow-400 mb-1 scale-75">
                                   {getBuildingIcon(buildingName)}
                                 </div>
                                 <span className="text-[8px] font-bold uppercase leading-tight">{buildingName}</span>
                              </div>
                           )}
                        </div>
                     );
                  })}
               </div>
            </div>
            
            <div className="text-center mt-3 text-[10px] text-emerald-100 font-bold opacity-80 uppercase tracking-widest flex items-center justify-center gap-2">
               <span>{player.buildings.length} / 12 Keping</span>
               <div className="w-16 h-2 bg-emerald-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-400 transition-all duration-500" 
                    style={{ width: `${(player.buildings.length / 12) * 100}%` }}
                  ></div>
               </div>
            </div>
          </div>

          {/* Navigation Map */}
          <div className="bg-white p-4 rounded-xl shadow-lg border-b-4 border-slate-200">
            <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
              <MapIcon size={18} /> PETA NAVIGASI
            </h3>
            <div className="relative">
              {/* Connector Line */}
              <div className="absolute left-[15px] top-4 bottom-4 w-1 bg-slate-100 z-0"></div>
              
              <div className="space-y-2 relative z-10">
                {LEVELS.map((lvl, idx) => {
                  const isCompleted = idx < currentLevelIndex;
                  const isCurrent = idx === currentLevelIndex;
                  const isLocked = idx > currentLevelIndex;

                  return (
                    <div key={lvl.id} className="flex items-center gap-3">
                      {/* Icon Node */}
                      <div className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all ${
                        isCompleted ? 'bg-green-500 border-green-600 text-white' :
                        isCurrent ? 'bg-blue-500 border-blue-600 text-white shadow-[0_0_10px_rgba(59,130,246,0.4)] scale-110' :
                        'bg-slate-50 border-slate-200 text-slate-300'
                      }`}>
                        {isCompleted ? <Check size={16} strokeWidth={3} /> :
                         isCurrent ? <span className="font-bold text-sm">{lvl.id}</span> :
                         <Lock size={14} />}
                      </div>
                      
                      {/* Label */}
                      <div className={`${isLocked ? 'opacity-40' : 'opacity-100'}`}>
                        <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 leading-none mb-1">
                          {isCompleted ? 'SELESAI' : isCurrent ? 'LOKASI' : 'TERKUNCI'}
                        </div>
                        <div className={`font-bold text-sm leading-tight ${isCurrent ? 'text-blue-600' : 'text-slate-700'}`}>
                          {lvl.title}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Narrative & Quiz */}
        <div className="w-full md:w-2/3">
          <div className={`${getCardStyle()} p-6 md:p-8 min-h-[500px] flex flex-col transition-all duration-300 ${containerAnimation}`}>
            {/* Header */}
            <div className="mb-4 border-b pb-4 border-slate-100">
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Level {level.id}: {level.title}</h2>
                  <p className="text-sm font-bold text-indigo-500 mt-1">{level.verse}</p>
                </div>
                <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold">
                  Q {currentQuestionIndex + 1}/{level.questions.length}
                </div>
              </div>
            </div>

            {/* VISUALIZATION BOX */}
            <div className="bg-purple-50 p-2 rounded-xl border-2 border-purple-200 mb-6 shadow-sm overflow-hidden group relative min-h-[220px]">
               <div className="absolute top-2 left-2 z-10 bg-purple-600 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider flex items-center gap-1 shadow-md">
                 <ImageIcon size={12} /> Visualisasi Soal
               </div>
               
               {/* Render IMAGE instead of text */}
               <div className="aspect-[2/1] bg-slate-200 rounded-lg overflow-hidden relative flex items-center justify-center">
                 {isGeneratingImage ? (
                   <div className="absolute inset-0 bg-slate-800 flex flex-col items-center justify-center space-y-4 text-white p-4 text-center">
                     <div className="relative">
                       <Loader size={48} className="animate-spin text-purple-400" />
                       <Sparkles size={20} className="absolute -top-2 -right-2 text-yellow-400 animate-pulse" />
                     </div>
                     <span className="text-lg font-black tracking-wider animate-bounce">
                       {LOADING_MESSAGES[loadingMsgIndex]}
                     </span>
                     <p className="text-xs text-slate-400 font-mono">Generative AI sedang bekerja...</p>
                   </div>
                 ) : (
                   <>
                    <img 
                      src={generatedImage || question.visualizationImage} 
                      alt={question.visualization}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      onError={(e) => {
                        // Fallback if image fails to load
                        (e.target as HTMLImageElement).src = `https://placehold.co/800x400/e2e8f0/94a3b8?text=${encodeURIComponent("Loading Visual...")}&font=roboto`;
                      }}
                    />
                    
                    {/* Text description on hover */}
                    <div className="absolute bottom-0 left-0 right-0 bg-black/70 p-2 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <p className="text-white text-xs font-medium italic">
                          "{question.visualization}"
                        </p>
                    </div>
                   </>
                 )}
               </div>
            </div>

            {/* Quiz Content */}
            <div className="flex-grow">
              <h3 className="text-lg md:text-xl font-bold text-slate-800 mb-6 leading-relaxed">
                <span className="text-slate-400 mr-2">❓ SOAL {currentQuestionIndex + 1}:</span>
                {question.text}
              </h3>

              {/* Multiple Choice (PG) & True/False */}
              {(question.type === 'PG' || question.type === 'TRUE_FALSE') && (
                <div className="space-y-3">
                  {(question.type === 'PG' ? question.options! : ['true', 'false']).map((opt, idx) => {
                     const label = question.type === 'TRUE_FALSE' ? (opt === 'true' ? 'Benar' : 'Salah') : opt;
                     return (
                      <button
                        key={idx}
                        onClick={() => {
                          playSfx('CLICK');
                          if (!levelFeedback) setSelectedOption(opt);
                        }}
                        className={`w-full text-left p-4 rounded-xl border-2 font-semibold transition-all ${
                          selectedOption === opt 
                            ? 'bg-blue-500 border-blue-600 text-white shadow-lg scale-[1.01]' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        disabled={!!levelFeedback}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Checkboxes (PGK) */}
              {question.type === 'PGK' && (
                <div className="space-y-3">
                  {question.options!.map((opt, idx) => {
                    const isSelected = selectedOptions.includes(opt);
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          playSfx('CLICK');
                          if (levelFeedback) return;
                          if (isSelected) setSelectedOptions(prev => prev.filter(o => o !== opt));
                          else setSelectedOptions(prev => [...prev, opt]);
                        }}
                        className={`w-full text-left p-4 rounded-xl border-2 font-semibold transition-all flex items-center gap-3 ${
                          isSelected
                            ? 'bg-indigo-500 border-indigo-600 text-white shadow-md' 
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                        disabled={!!levelFeedback}
                      >
                        <div className={`w-6 h-6 rounded border-2 flex items-center justify-center ${isSelected ? 'bg-white border-white' : 'border-slate-400'}`}>
                          {isSelected && <CheckCircle size={16} className="text-indigo-600" />}
                        </div>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Matching */}
              {question.type === 'MATCHING' && (
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-3">
                    {question.pairs!.map((pair, i) => {
                      const isMatched = matchedPairs.some(p => p.left === pair.left);
                      const isSelected = selectedLeft === pair.left;
                      return (
                        <button
                          key={i}
                          disabled={isMatched || !!levelFeedback}
                          onClick={() => handleMatchClick('left', pair.left)}
                          className={`w-full p-3 rounded-lg border-2 text-sm font-bold transition-all ${
                            isMatched ? 'bg-green-100 border-green-300 text-green-700 opacity-50' :
                            isSelected ? 'bg-blue-500 border-blue-600 text-white' :
                            'bg-white border-slate-300'
                          }`}
                        >
                          {pair.left}
                        </button>
                      )
                    })}
                  </div>
                  <div className="space-y-3">
                    {/* Shuffle right side for challenge (simple shuffle) */}
                    {[...question.pairs!].sort((a,b) => a.right.localeCompare(b.right)).map((pair, i) => {
                      const isMatched = matchedPairs.some(p => p.right === pair.right);
                      return (
                        <button
                          key={i}
                          disabled={isMatched || !selectedLeft || !!levelFeedback}
                          onClick={() => handleMatchClick('right', pair.right)}
                          className={`w-full p-3 rounded-lg border-2 text-sm font-bold transition-all ${
                            isMatched ? 'bg-green-100 border-green-300 text-green-700 opacity-50' :
                            'bg-white border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {pair.right}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer / Action */}
            <div className="mt-8 pt-4 border-t border-slate-100 min-h-[80px] flex items-center justify-center">
               {levelFeedback ? (
                 <div className={`w-full transform transition-transform duration-300 ${feedbackAnimation}`}>
                   <div className={`p-4 rounded-xl text-center font-black text-white text-xl shadow-xl border-b-4 
                     ${feedbackType === 'CORRECT' ? 'bg-green-500 border-green-700' : 'bg-red-500 border-red-700'}`}>
                     {levelFeedback}
                     {feedbackType === 'CORRECT' && <span className="block text-sm font-normal opacity-90 mt-1">+10 EcoCoins</span>}
                   </div>
                 </div>
               ) : (
                 <RobloxButton 
                   fullWidth 
                   onClick={() => {
                     playSfx('SUBMIT');
                     checkAnswer();
                   }} 
                   disabled={
                     (question.type === 'PG' && !selectedOption) ||
                     (question.type === 'TRUE_FALSE' && !selectedOption) ||
                     (question.type === 'PGK' && selectedOptions.length === 0) ||
                     (question.type === 'MATCHING' && matchedPairs.length !== question.pairs?.length)
                   }
                   className="disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   JAWAB
                 </RobloxButton>
               )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${getContainerStyle()} flex items-center justify-center p-4 transition-colors duration-500`}>
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 pointer-events-none bg-grid-pattern opacity-10"></div>
      
      {/* Audio Control */}
      <button 
        onClick={toggleAudio}
        className="fixed top-4 right-4 z-50 bg-white/80 p-3 rounded-full shadow-lg hover:bg-white transition-all"
      >
        {isMuted ? <VolumeX size={24} className="text-slate-500" /> : <Volume2 size={24} className="text-blue-600" />}
      </button>

      {/* Stage Rendering */}
      {stage === 'SPLASH' && renderSplash()}
      {stage === 'LOGIN' && renderLogin()}
      {stage === 'MODE_SELECTION' && renderModeSelection()}
      {stage === 'VIDEO_INTRO' && renderVideoIntro()}
      {stage === 'MATERIALS' && renderMaterials()}
      {stage === 'OBJECTIVES' && renderObjectives()}
      {stage === 'HOW_TO' && renderHowTo()}
      {stage === 'AVATAR_SELECTION' && renderAvatarSelection()}
      {stage === 'CUTSCENE' && renderCutscene()}
      {stage === 'LEVEL_BRIEFING' && renderLevelBriefing()}
      {stage === 'GAMEPLAY' && renderGameplay()}
      {stage === 'MINIGAME' && renderMinigame()}
      {stage === 'LEVEL_COMPLETE' && renderLevelComplete()}
      {stage === 'GAME_OVER' && renderGameOver()}
      
      {/* Global Loading Overlay */}
      {isLoading && renderLoading()}
    </div>
  );
}