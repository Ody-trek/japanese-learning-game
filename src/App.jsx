import { useState, useCallback } from 'react';
import SceneSelector from './components/SceneSelector.jsx';
import ChatInterface from './components/ChatInterface.jsx';
import SessionSummary from './components/SessionSummary.jsx';

export default function App() {
  const [screen, setScreen] = useState('selector'); // 'selector' | 'chat' | 'summary'
  const [currentScene, setCurrentScene] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [showTranslation, setShowTranslation] = useState(false);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const handleSceneSelect = useCallback((scene) => {
    setCurrentScene(scene);
    setMessages([
      {
        id: crypto.randomUUID(),
        role: 'npc',
        text: scene.initialMessage,
        feedback: null,
        isLoading: false,
      },
    ]);
    setSummary(null);
    setScreen('chat');
  }, []);

  const handleSendMessage = useCallback(
    async (userText) => {
      if (!userText.trim() || isLoading) return;

      const userMsg = {
        id: crypto.randomUUID(),
        role: 'user',
        text: userText.trim(),
        feedback: null,
        isLoading: false,
      };
      const npcId = crypto.randomUUID();
      const npcMsg = {
        id: npcId,
        role: 'npc',
        text: '',
        feedback: null,
        isLoading: true,
      };

      setMessages((prev) => [...prev, userMsg, npcMsg]);
      setIsLoading(true);

      try {
        // Build conversation history for NPC
        const history = [...messages, userMsg].map((m) => ({
          role: m.role,
          text: m.text,
        }));

        // 1. Get NPC response first
        const npcRes = await fetch('/api/npc-response', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sceneId: currentScene.id, history }),
        });
        const { reply } = await npcRes.json();

        // 2. Get feedback with the actual NPC reply
        const feedbackRes = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userText: userText.trim(),
            npcReply: reply,
            sceneContext: currentScene.nameEn,
          }),
        });
        const feedback = await feedbackRes.json();

        setMessages((prev) =>
          prev.map((m) =>
            m.id === npcId ? { ...m, text: reply, feedback, isLoading: false } : m
          )
        );
      } catch (err) {
        console.error(err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === npcId
              ? {
                  ...m,
                  text: 'すみません、エラーが発生しました。もう一度お試しください。',
                  feedback: null,
                  isLoading: false,
                }
              : m
          )
        );
      } finally {
        setIsLoading(false);
      }
    },
    [messages, currentScene, isLoading]
  );

  const handleEndSession = useCallback(async () => {
    if (messages.length < 2) return;
    setSummaryLoading(true);
    try {
      const res = await fetch('/api/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneId: currentScene.id,
          messages: messages.filter((m) => !m.isLoading),
        }),
      });
      const data = await res.json();
      setSummary(data);
      setScreen('summary');
    } catch (err) {
      console.error(err);
    } finally {
      setSummaryLoading(false);
    }
  }, [messages, currentScene]);

  const handleRestart = useCallback(() => {
    if (currentScene) {
      handleSceneSelect(currentScene);
    }
  }, [currentScene, handleSceneSelect]);

  const handleChangeScene = useCallback(() => {
    setScreen('selector');
    setCurrentScene(null);
    setMessages([]);
    setSummary(null);
  }, []);

  const handlePlayAgain = useCallback(() => {
    setScreen('selector');
    setSummary(null);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {screen === 'selector' && (
        <SceneSelector onSelectScene={handleSceneSelect} />
      )}
      {screen === 'chat' && currentScene && (
        <ChatInterface
          scene={currentScene}
          messages={messages}
          isLoading={isLoading}
          summaryLoading={summaryLoading}
          showFurigana={showFurigana}
          showTranslation={showTranslation}
          onToggleFurigana={() => setShowFurigana((v) => !v)}
          onToggleTranslation={() => setShowTranslation((v) => !v)}
          onSendMessage={handleSendMessage}
          onRestart={handleRestart}
          onChangeScene={handleChangeScene}
          onEndSession={handleEndSession}
        />
      )}
      {screen === 'summary' && summary && currentScene && (
        <SessionSummary
          summary={summary}
          scene={currentScene}
          onPlayAgain={handlePlayAgain}
          onSameScene={() => handleSceneSelect(currentScene)}
        />
      )}
    </div>
  );
}
