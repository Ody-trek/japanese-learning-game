import { SCENES } from '../data/scenes.js';

export default function SceneSelector({ onSelectScene }) {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Header */}
      <div className="text-center pt-12 pb-8 px-4">
        <div className="text-5xl mb-4">🗾</div>
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
          日本語会話シミュレーター
        </h1>
        <p className="text-gray-400 text-lg">Japanese Conversation Simulator</p>
        <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
          Choose a scene and practice real Japanese conversations with AI-powered NPCs
        </p>
      </div>

      {/* Scene Grid */}
      <div className="flex-1 px-4 pb-12 max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SCENES.map((scene) => (
            <SceneCard key={scene.id} scene={scene} onSelect={onSelectScene} />
          ))}
        </div>

        {/* Footer note */}
        <p className="text-center text-gray-600 text-xs mt-8">
          Powered by Claude AI · Practice real Japanese in everyday situations
        </p>
      </div>
    </div>
  );
}

function SceneCard({ scene, onSelect }) {
  return (
    <button
      onClick={() => onSelect(scene)}
      className={`
        group text-left rounded-2xl border p-5 transition-all duration-200
        ${scene.theme.cardBg} ${scene.theme.cardBorder} ${scene.theme.cardHover}
        hover:scale-[1.02] hover:shadow-xl hover:shadow-black/40
        focus:outline-none focus:ring-2 focus:ring-white/20
      `}
    >
      {/* Icon + Difficulty */}
      <div className="flex items-start justify-between mb-3">
        <span className="text-4xl">{scene.icon}</span>
        <span
          className={`
            text-xs font-medium px-2 py-0.5 rounded-full
            ${scene.theme.badge}
          `}
        >
          {scene.difficulty}
        </span>
      </div>

      {/* Scene name */}
      <div className="mb-1">
        <h2 className="text-xl font-bold text-white">{scene.name}</h2>
        <p className={`text-sm font-medium ${scene.theme.accent}`}>{scene.nameEn}</p>
      </div>

      {/* Description */}
      <p className="text-gray-400 text-sm mt-2 mb-3">{scene.description}</p>

      {/* NPC info */}
      <div className="flex items-center gap-2 text-gray-500 text-xs">
        <span className="text-base">{scene.npcEmoji}</span>
        <span>{scene.npcName}（{scene.npcRole}）</span>
      </div>

      {/* Hover arrow */}
      <div className={`mt-3 flex items-center gap-1 text-xs font-medium ${scene.theme.accent} opacity-0 group-hover:opacity-100 transition-opacity`}>
        <span>Start conversation</span>
        <span>→</span>
      </div>
    </button>
  );
}
