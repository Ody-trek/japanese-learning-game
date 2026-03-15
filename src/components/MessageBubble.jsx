import { useState } from 'react';
import FeedbackPanel from './FeedbackPanel.jsx';

// Parse furigana format: 日本語(にほんご) → <ruby>日本語<rt>にほんご</rt></ruby>
function FuriganaText({ text }) {
  if (!text) return null;
  const regex = /([^\s(（、。！？「」\n]+)\(([^)）]+)\)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.slice(lastIndex, match.index) });
    }
    parts.push({ type: 'ruby', kanji: match[1], reading: match[2] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.slice(lastIndex) });
  }

  return (
    <span className="chat-text">
      {parts.map((part, i) =>
        part.type === 'ruby' ? (
          <ruby key={i}>
            {part.kanji}
            <rt>{part.reading}</rt>
          </ruby>
        ) : (
          <span key={i}>{part.content}</span>
        )
      )}
    </span>
  );
}

function LoadingBubble() {
  return (
    <div className="flex gap-1 items-center px-1 py-2">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="loading-dot w-2 h-2 bg-gray-400 rounded-full inline-block"
        />
      ))}
    </div>
  );
}

export default function MessageBubble({ message, scene, showFurigana, showTranslation }) {
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const isNPC = message.role === 'npc';

  if (isNPC) {
    return (
      <div className="flex flex-col gap-1 animate-fade-in">
        <div className="flex items-start gap-2">
          {/* NPC Avatar */}
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 border border-gray-600 flex items-center justify-center text-base leading-none mt-0.5">
            {scene.npcEmoji}
          </div>

          {/* NPC Bubble */}
          <div className="flex flex-col max-w-[85%] sm:max-w-[75%]">
            <span className={`text-xs mb-1 ${scene.theme.accent}`}>
              {scene.npcName}
            </span>
            <div
              className={`
                rounded-2xl rounded-tl-sm px-4 py-3
                ${scene.theme.npcBubble}
              `}
            >
              {message.isLoading ? (
                <LoadingBubble />
              ) : showFurigana && message.feedback?.furigana ? (
                <FuriganaText text={message.feedback.furigana} />
              ) : (
                <span className="chat-text">{message.text}</span>
              )}
            </div>

            {/* Translation */}
            {!message.isLoading && showTranslation && message.feedback?.english && (
              <div className="mt-1 px-2 text-xs text-gray-400 italic animate-fade-in">
                {message.feedback.english}
              </div>
            )}

            {/* Feedback toggle */}
            {!message.isLoading && message.feedback && !message.isInitial && (
              <button
                onClick={() => setFeedbackOpen((v) => !v)}
                className={`
                  mt-1.5 self-start flex items-center gap-1 text-xs px-2 py-0.5 rounded-lg
                  transition-colors border
                  ${feedbackOpen
                    ? `${scene.theme.badge}`
                    : 'text-gray-500 border-gray-700 hover:border-gray-600 hover:text-gray-400'}
                `}
              >
                <span>
                  {NaturalnessStarsMini(message.feedback.naturalness)}
                </span>
                <span>{feedbackOpen ? '▲ Hide' : '▼ Feedback'}</span>
              </button>
            )}

            {/* Feedback Panel */}
            {feedbackOpen && message.feedback && (
              <FeedbackPanel feedback={message.feedback} scene={scene} />
            )}
          </div>
        </div>
      </div>
    );
  }

  // User message
  return (
    <div className="flex justify-end animate-fade-in">
      <div className="max-w-[85%] sm:max-w-[75%]">
        <div className="bg-gray-700 border border-gray-600 rounded-2xl rounded-tr-sm px-4 py-3">
          <span className="chat-text text-white">{message.text}</span>
        </div>
      </div>
    </div>
  );
}

function NaturalnessStarsMini(score) {
  const stars = ['★', '★', '★', '★', '★'].map((s, i) => (
    <span key={i} className={i < score ? 'star-filled' : 'star-empty'}>
      {s}
    </span>
  ));
  return <span className="text-xs">{stars}</span>;
}
