export default function FeedbackPanel({ feedback, scene }) {
  const { naturalness, tip, english, furigana } = feedback;

  return (
    <div
      className={`
        mt-2 rounded-xl border p-3 text-sm space-y-2.5 animate-slide-up
        bg-gray-900/80 border-gray-700/60
      `}
    >
      {/* Naturalness rating */}
      <div className="flex items-center gap-2">
        <span className="text-gray-500 text-xs w-24 flex-shrink-0">Naturalness</span>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`text-base ${i <= naturalness ? 'star-filled' : 'star-empty'}`}
            >
              ★
            </span>
          ))}
          <span className="ml-1 text-xs text-gray-400">
            {naturalness}/5 — {naturalnessLabel(naturalness)}
          </span>
        </div>
      </div>

      {/* NPC reply with furigana */}
      {furigana && (
        <div>
          <span className="text-gray-500 text-xs block mb-1">NPC's reply (ふりがな)</span>
          <p className="text-gray-200 leading-loose text-sm">{furigana}</p>
        </div>
      )}

      {/* English translation */}
      {english && (
        <div>
          <span className="text-gray-500 text-xs block mb-1">English</span>
          <p className="text-gray-300 text-sm italic">{english}</p>
        </div>
      )}

      {/* Tip */}
      {tip && (
        <div className={`rounded-lg px-3 py-2 ${scene.theme.cardBg} border ${scene.theme.cardBorder}`}>
          <span className={`text-xs font-semibold ${scene.theme.accent} block mb-0.5`}>
            💡 Tip
          </span>
          <p className="text-gray-300 text-sm">{tip}</p>
        </div>
      )}
    </div>
  );
}

function naturalnessLabel(score) {
  const labels = {
    1: 'Try Japanese!',
    2: 'Keep practicing',
    3: 'Getting there',
    4: 'Natural!',
    5: 'Perfect! 🎉',
  };
  return labels[score] ?? '';
}
