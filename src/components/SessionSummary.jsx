export default function SessionSummary({ summary, scene, onPlayAgain, onSameScene }) {
  const { score, level, vocabulary, errors, strengths, encouragement } = summary;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">{scene.icon}</div>
          <h1 className="text-2xl font-bold text-white mb-1">Session Complete!</h1>
          <p className={`text-sm ${scene.theme.accent}`}>
            {scene.name} · {scene.nameEn}
          </p>
        </div>

        {/* Score card */}
        <div
          className={`
            rounded-2xl border p-6 mb-4 text-center
            bg-gradient-to-br ${scene.theme.gradient}
          `}
        >
          <div className="text-6xl font-black text-white mb-1">{score}</div>
          <div className="text-white/70 text-sm">/ 100</div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <ScoreBar score={score} />
          </div>
          <div className="mt-3">
            <span className="inline-block bg-white/20 text-white text-sm px-3 py-1 rounded-full font-medium">
              推定レベル: {level}
            </span>
          </div>
        </div>

        {/* Strengths */}
        {strengths && (
          <div className="rounded-xl border border-green-700/40 bg-green-950/30 p-4 mb-4">
            <h3 className="text-green-400 font-semibold text-sm mb-1">✅ What you did well</h3>
            <p className="text-gray-300 text-sm">{strengths}</p>
          </div>
        )}

        {/* Errors */}
        {errors && errors.length > 0 && (
          <div className="rounded-xl border border-orange-700/40 bg-orange-950/30 p-4 mb-4">
            <h3 className="text-orange-400 font-semibold text-sm mb-2">📝 Points to improve</h3>
            <ul className="space-y-1">
              {errors.map((err, i) => (
                <li key={i} className="text-gray-300 text-sm flex gap-2">
                  <span className="text-orange-500 flex-shrink-0">•</span>
                  <span>{err}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Vocabulary */}
        {vocabulary && vocabulary.length > 0 && (
          <div className="rounded-xl border border-gray-700/60 bg-gray-900/40 p-4 mb-4">
            <h3 className="text-gray-300 font-semibold text-sm mb-3">📚 Vocabulary from this session</h3>
            <div className="space-y-2">
              {vocabulary.map((v, i) => (
                <div
                  key={i}
                  className="flex items-baseline gap-3 py-1.5 border-b border-gray-800 last:border-0"
                >
                  <span className="text-white font-medium text-base min-w-[100px]">
                    {v.word}
                  </span>
                  <span className="text-gray-500 text-xs">{v.reading}</span>
                  <span className="text-gray-400 text-sm ml-auto text-right">{v.meaning}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Encouragement */}
        {encouragement && (
          <div
            className={`
              rounded-xl p-4 mb-6 text-center
              ${scene.theme.cardBg} border ${scene.theme.cardBorder}
            `}
          >
            <p className={`font-medium ${scene.theme.accent}`}>🌟 {encouragement}</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onSameScene}
            className={`
              flex-1 py-3 rounded-xl font-medium text-white transition-all
              ${scene.theme.button} hover:scale-[1.02] active:scale-95
            `}
          >
            {scene.icon} Practice Again ({scene.name})
          </button>
          <button
            onClick={onPlayAgain}
            className="flex-1 py-3 rounded-xl font-medium text-gray-300 bg-gray-800 border border-gray-700 hover:bg-gray-700 hover:text-white transition-all hover:scale-[1.02] active:scale-95"
          >
            🗺️ Choose Different Scene
          </button>
        </div>
      </div>
    </div>
  );
}

function ScoreBar({ score }) {
  const color =
    score >= 80 ? 'bg-green-400' : score >= 60 ? 'bg-yellow-400' : score >= 40 ? 'bg-orange-400' : 'bg-red-400';
  return (
    <div className="w-full max-w-xs bg-white/20 rounded-full h-2">
      <div
        className={`h-2 rounded-full transition-all ${color}`}
        style={{ width: `${score}%` }}
      />
    </div>
  );
}
