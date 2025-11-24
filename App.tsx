
import React, { useState, useCallback, useEffect } from 'react';
import { SetupScreen } from './components/SetupScreen';
import { GameScreen } from './components/GameScreen';
import { rpgService } from './services/geminiService';
import { AppState, GameContext, Message, Sender, PlayerStats, DiceRoll, ImageSize } from './types';
import { v4 as uuidv4 } from 'uuid';

const INITIAL_STATS: PlayerStats = { 
    factions: [], 
    characters: [], 
    skills: [], 
    inventory: [], 
    quests: [],
    codex: [],
    health: { current: 100, max: 100 },
    energy: { current: 100, max: 100, label: "Energy" }
};

const SAVE_KEY = 'grimoire_save_data';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.SETUP);
  const [gameContext, setGameContext] = useState<GameContext | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [playerStats, setPlayerStats] = useState<PlayerStats>(INITIAL_STATS);
  const [latestDiceRoll, setLatestDiceRoll] = useState<DiceRoll | null>(null);
  const [hasSave, setHasSave] = useState(false);

  // Check for save on mount
  useEffect(() => {
      const savedData = localStorage.getItem(SAVE_KEY);
      if (savedData) {
          setHasSave(true);
      }
  }, []);

  // Auto-Save logic
  useEffect(() => {
      if (appState === AppState.PLAYING && messages.length > 0 && gameContext) {
          const saveData = {
              context: gameContext,
              messages,
              stats: playerStats
          };
          localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
          setHasSave(true);
      }
  }, [messages, playerStats, gameContext, appState]);

  const handleError = (error: any) => {
    let errorMessage = "אירעה שגיאה לא צפויה. אנא נסה שוב.";
    
    const errorStr = error?.toString() || "";
    if (errorStr.includes('429') || errorStr.includes('quota') || errorStr.includes('RESOURCE_EXHAUSTED')) {
      errorMessage = "הרוחות עייפות (עומס על השרתים). אנא המתן כדקה ונסה שוב.";
    }
    
    alert(errorMessage);
  };

  const handleStartGame = useCallback(async (context: GameContext) => {
    setGameContext(context);
    setIsProcessing(true);
    try {
      const initialResponse = await rpgService.initializeGame(context);
      
      const notifications = initialResponse.notifications || [];
      const notificationMessages: Message[] = notifications.map(note => ({
        id: uuidv4(),
        sender: Sender.SYSTEM,
        text: note,
        timestamp: Date.now()
      }));

      const gmMsg: Message = {
        id: uuidv4(),
        sender: Sender.GM,
        text: initialResponse.narrative,
        timestamp: Date.now()
      };
      
      setMessages([...notificationMessages, gmMsg]);
      setPlayerStats(initialResponse.stats);
      setAppState(AppState.PLAYING);
    } catch (error) {
      console.error(error);
      handleError(error);
      setAppState(AppState.SETUP);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleContinueGame = useCallback(async () => {
    const savedDataStr = localStorage.getItem(SAVE_KEY);
    if (!savedDataStr) return;

    try {
        setIsProcessing(true);
        const savedData = JSON.parse(savedDataStr);
        setGameContext(savedData.context);
        setMessages(savedData.messages);
        setPlayerStats(savedData.stats);
        
        // Resume AI session with history
        await rpgService.resumeGame(savedData.context, savedData.messages);
        
        setAppState(AppState.PLAYING);
    } catch (error) {
        console.error("Failed to load save:", error);
        alert("Failed to load saved game. Starting fresh.");
        localStorage.removeItem(SAVE_KEY);
        setHasSave(false);
    } finally {
        setIsProcessing(false);
    }
  }, []);

  // MANUAL SAVE HANDLER
  const handleManualSave = useCallback(() => {
    if (appState === AppState.PLAYING && messages.length > 0 && gameContext) {
        const saveData = {
            context: gameContext,
            messages,
            stats: playerStats
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
        setHasSave(true);
    }
  }, [appState, messages, gameContext, playerStats]);

  // DELETE SAVE HANDLER
  const handleDeleteSave = useCallback(() => {
    localStorage.removeItem(SAVE_KEY);
    setHasSave(false);
  }, []);

  // EXIT HANDLER (Returns to Menu, doesn't delete save)
  const handleExitToMenu = useCallback(() => {
    setAppState(AppState.SETUP);
    // State is preserved in variables but not reset, so Next Start needs to be clean or Continue logic used.
    // We leave state as is, but on SetupScreen only "Continue" or "Start New" are options.
    // If "Start New" is clicked, it overwrites.
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    const userMsg: Message = {
      id: uuidv4(),
      sender: Sender.USER,
      text: text,
      timestamp: Date.now()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setIsProcessing(true);
    setLatestDiceRoll(null); // Reset dice roll

    try {
      const gameResponse = await rpgService.sendMessage(text);
      
      // Update Dice Roll if present
      if (gameResponse.diceRoll) {
          setLatestDiceRoll(gameResponse.diceRoll);
      }

      if (gameResponse.notifications && gameResponse.notifications.length > 0) {
        const newNotifications: Message[] = gameResponse.notifications.map(note => ({
          id: uuidv4(),
          sender: Sender.SYSTEM,
          text: note,
          timestamp: Date.now()
        }));
        setMessages(prev => [...prev, ...newNotifications]);
      }

      const gmMsg: Message = {
        id: uuidv4(),
        sender: Sender.GM,
        text: gameResponse.narrative,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, gmMsg]);
      setPlayerStats(gameResponse.stats);

    } catch (error) {
      console.error("Error getting response", error);
      handleError(error);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  const handleEditMessage = useCallback((id: string, newText: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === id ? { ...msg, text: newText } : msg
    ));
  }, []);

  const handleRegenerate = useCallback(async (msgId: string) => {
    const msgIndex = messages.findIndex(m => m.id === msgId);
    if (msgIndex === -1) return;
    
    const userMsg = messages[msgIndex];
    if (userMsg.sender !== Sender.USER) return;

    setIsProcessing(true);
    setLatestDiceRoll(null);

    try {
      const retryPrompt = `[SYSTEM DIRECTIVE: The player requested a REGENERATE for the last action: "${userMsg.text}". Disregard the immediately preceding narrative output and generate a new, different outcome based on this action.]`;
      
      const gameResponse = await rpgService.sendMessage(retryPrompt);
      
       if (gameResponse.diceRoll) {
          setLatestDiceRoll(gameResponse.diceRoll);
      }

      setMessages(prev => {
        const upToUser = prev.slice(0, msgIndex + 1);
        const gmMsg: Message = {
          id: uuidv4(),
          sender: Sender.GM,
          text: gameResponse.narrative,
          timestamp: Date.now()
        };
        return [...upToUser, gmMsg];
      });
      
      setPlayerStats(gameResponse.stats);

    } catch (error) {
       console.error("Regenerate failed", error);
       handleError(error);
    } finally {
      setIsProcessing(false);
    }
  }, [messages]);

  const handleGenerateImage = useCallback(async (size: ImageSize) => {
      // Find the last GM message for context
      const lastGmMessage = [...messages].reverse().find(m => m.sender === Sender.GM);
      const narrativeContext = lastGmMessage ? lastGmMessage.text : "A mysterious scene";

      setIsProcessing(true);
      try {
          const base64Image = await rpgService.generateSceneImage(narrativeContext, size);
          
          const imgMsg: Message = {
              id: uuidv4(),
              sender: Sender.GM,
              text: base64Image, // We store the Base64 URL in text field for simplicity in this structure
              type: 'image',
              timestamp: Date.now()
          };
          setMessages(prev => [...prev, imgMsg]);

      } catch (error) {
          console.error("Image generation failed", error);
          const errorMsg: Message = {
            id: uuidv4(),
            sender: Sender.SYSTEM,
            text: "Failed to conjure the image. The vision is clouded.",
            timestamp: Date.now()
          };
          setMessages(prev => [...prev, errorMsg]);
      } finally {
          setIsProcessing(false);
      }
  }, [messages]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans" dir="rtl">
      {appState === AppState.SETUP && (
        <SetupScreen 
            onStartGame={handleStartGame} 
            onContinueGame={handleContinueGame}
            onDeleteSave={handleDeleteSave}
            hasSave={hasSave}
            isLoading={isProcessing} 
        />
      )}
      
      {appState === AppState.PLAYING && gameContext && (
        <GameScreen 
          messages={messages} 
          onSendMessage={handleSendMessage} 
          isProcessing={isProcessing}
          worldName={gameContext.worldName}
          playerStats={playerStats}
          onExit={handleExitToMenu}
          onManualSave={handleManualSave}
          onEditMessage={handleEditMessage}
          onRegenerate={handleRegenerate}
          onGenerateImage={handleGenerateImage}
          latestDiceRoll={latestDiceRoll}
        />
      )}
    </div>
  );
}
