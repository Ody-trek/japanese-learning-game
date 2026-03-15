import { useState, useRef, useEffect, useCallback } from 'react';
import MessageBubble from './MessageBubble.jsx';

export default function ChatInterface({
  scene,
  messages,
  isLoading,
  summaryLoading,
  showFurigana,
  showTranslation,
  onToggleFurigana,
  onToggleTranslation,
  onSendMessage,
  onRestart,
  onChangeScene,
  onEndSession,
}) {
  const [inputText, setInputText] = useState('');
  const [hints, setHints] = useState([]);
  const [showHints, setShowHints] = useState(false);
  const [hintsLoading, setHintsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = useCallback(() => {
    if (!inputText.trim() || isLoading) return;
    onSendMessage(inputText.trim());
    setInputText('');
    setShowHints(false);
    setHints([]);
  }, [inputText, isLoading, onSendMessage]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleGetHints = useCallback(async () => {
    if (hintsLoading) return;
    if (showHints && hints.length > 0) {
      setShowHints(false);
      return;
    }
    setHintsLoading(true);
    setShowHints(true);
    try {
      const recentMessages = messages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const res = await fetch('/api/hints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sceneId: scene.id, recentMessages }),
      });
      const data = await res.json();
      setHints(data.hints || []);
    } catch {
      setHints(['すみません。', 'ありがとうございます。', 'わかりました。']);
    } finally {
      setHintsLoading(false);
    }
  }, [hints, showHints, hintsLoading, messages, scene.id]);

  const handleHintSelect = (hint) => {
    setInputText(hint);
    setShowHints(false);
    inputRef.current?.focus();
  };

  const userMessageCount = messages.filter((m) => m.role === 'user').length;

  return (
    <div className="flex flex-col h-screen bg-gray-950">
      {/* ── Header ─────────────────────────────────────────── */}
      <header
        className={`
          flex-shrink-0 px-4 py-3 border-b border-gray-800
          ${scene.theme.headerBg} backdrop-blur-sm
        `}
      >
        {/* Top row: scene + controls */}
        <div className="flex items-center justify-between gap-3 max-w-3xl mx-auto">
          {/* Scene info */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-2xl flex-shrink-0">{scene.icon}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-base">{scene.name}</span>
                <span className={`text-xs px-1.5 py-0.5 rounded ${scene.theme.badge} hidden sm:inline`}>
                  {scene.difficulty}
                </span>
              </div>
              <p className="text-xs text-gray-400 truncate">
                {scene.npcEmoji} {scene.npcName}・{scene.npcRole}
              </p>
            </div>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Furigana toggle */}
            <ToggleButton
              label="ふりがな"
              active={showFurigana}
              onClick={onToggleFurigana}
              activeClass="bg-blue-600"
            />
            {/* Translation toggle */}
            <ToggleButton
              label="EN"
              active={showTranslation}
              onClick={onToggleTranslation}
              activeClass="bg-green-600"
            />
            {/* Menu */}
            <DropdownMenu
              onRestart={onRestart}
              onChangeScene={onChangeScene}
              onEndSession={onEndSession}
              summaryLoading={summaryLoading}
              userMessageCount={userMessageCount}
              accentClass={scene.theme.button}
            />
          </div>
        </div>
      </header>

      {/* ── Messages ────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-1">
        <div className="max-w-3xl mx-auto space-y-2">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              scene={scene}
              showFurigana={showFurigana}
              showTranslation={showTranslation}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* ── Hint Panel ──────────────────────────────────────── */}
      {showHints && (
        <div className="flex-shrink-0 border-t border-gray-800 bg-gray-900/80 px-3 py-2 animate-slide-up">
          <div className="max-w-3xl mx-auto">
            <p className="text-xs text-gray-500 mb-2">💡 Suggested responses:</p>
            {hintsLoading ? (
              <div className="flex gap-1 items-center text-gray-400 text-sm py-1">
                <LoadingDots /> Generating hints...
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2">
                {hints.map((hint, i) => (
                  <button
                    key={i}
                    onClick={() => handleHintSelect(hint)}
                    className={`
                      text-left text-sm px-3 py-2 rounded-lg border transition-all
                      ${scene.theme.cardBg} ${scene.theme.cardBorder}
                      hover:border-opacity-60 hover:scale-[1.01]
                      text-white
                    `}
                  >
                    {hint}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Input Area ──────────────────────────────────────── */}
      <div className="flex-shrink-0 border-t border-gray-800 bg-gray-900/60 px-3 py-3">
        <div className="max-w-3xl mx-auto flex gap-2 items-end">
          {/* Hint button */}
          <button
            onClick={handleGetHints}
            title="Get hints"
            className={`
              flex-shrink-0 px-3 py-2.5 rounded-xl border text-sm font-medium
              transition-all duration-150
              ${showHints
                ? `${scene.theme.button} border-transparent text-white`
                : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-600 hover:bg-gray-750'}
            `}
          >
            💡
          </button>

          {/* Text input */}
          <textarea
            ref={inputRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="日本語を入力してください... (Enter to send)"
            rows={1}
            disabled={isLoading}
            className="
              flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5
              text-white placeholder-gray-500 text-sm resize-none
              focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors max-h-32 scrollbar-thin
            "
            style={{ lineHeight: '1.5' }}
          />

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={!inputText.trim() || isLoading}
            className={`
              flex-shrink-0 px-4 py-2.5 rounded-xl font-medium text-sm
              transition-all duration-150
              ${!inputText.trim() || isLoading
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : `${scene.theme.button} text-white hover:scale-105 active:scale-95`}
            `}
          >
            {isLoading ? (
              <span className="flex items-center gap-1">
                <LoadingDots /> ...
              </span>
            ) : (
              '送信'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function ToggleButton({ label, active, onClick, activeClass }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-2.5 py-1 rounded-lg text-xs font-medium border transition-all
        ${active
          ? `${activeClass} text-white border-transparent`
          : 'bg-gray-800/60 text-gray-400 border-gray-700 hover:border-gray-600'}
      `}
    >
      {label}
    </button>
  );
}

function DropdownMenu({ onRestart, onChangeScene, onEndSession, summaryLoading, userMessageCount, accentClass }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="p-2 rounded-lg bg-gray-800/60 border border-gray-700 hover:border-gray-600 text-gray-400 hover:text-white transition-all"
      >
        ⋯
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-20 bg-gray-800 border border-gray-700 rounded-xl shadow-xl overflow-hidden min-w-[160px]">
            <button
              onClick={() => { onRestart(); setOpen(false); }}
              className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
            >
              🔄 Restart
            </button>
            <button
              onClick={() => { onChangeScene(); setOpen(false); }}
              className="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
            >
              🗺️ Change Scene
            </button>
            <div className="border-t border-gray-700" />
            <button
              onClick={() => { onEndSession(); setOpen(false); }}
              disabled={summaryLoading || userMessageCount < 1}
              className={`
                w-full text-left px-4 py-2.5 text-sm transition-colors
                ${summaryLoading || userMessageCount < 1
                  ? 'text-gray-600 cursor-not-allowed'
                  : `${accentClass} text-white`}
              `}
            >
              {summaryLoading ? '⏳ Generating...' : '📊 End Session'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function LoadingDots() {
  return (
    <span className="flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="loading-dot w-1 h-1 bg-current rounded-full inline-block"
        />
      ))}
    </span>
  );
}
