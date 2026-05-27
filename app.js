const { useEffect, useMemo, useState } = React;

const DIMS = ["疾走感", "治愈感", "孤独感", "温柔", "悲伤", "热血"];

const EXAMPLES = [
  { song: "夜に駆ける", artist: "YOASOBI" },
  { song: "紅蓮華", artist: "LiSA" },
  { song: "愛にできることはまだあるかい", artist: "RADWIMPS" },
  { song: "ノーダウト", artist: "Official髭男dism" },
];

const PRESET_RESULTS = {
  "夜に駆ける": {
    emotions: { 疾走感: 88, 治愈感: 22, 孤独感: 74, 温柔: 36, 悲伤: 69, 热血: 46 },
    palette: ["#6ee7ff", "#f472b6", "#facc15"],
    aura: "夜色里疾驰的心",
    interpretation: "以奔向夜色的意象为依据，情绪快速推进，孤独与决意并存。",
    lyric: "二人だけの空が広がる夜に",
    lyric_zh: "只属于两人的夜空",
  },
  "紅蓮華": {
    emotions: { 疾走感: 84, 治愈感: 18, 孤独感: 42, 温柔: 20, 悲伤: 48, 热血: 94 },
    palette: ["#ff4d4d", "#ffb703", "#38bdf8"],
    aura: "燃烧也要向前",
    interpretation: "歌词强调变强与守护，热血感最强，悲伤被转化为爆发力。",
    lyric: "強くなれる理由を知った",
    lyric_zh: "我知道变强的理由",
  },
  "愛にできることはまだあるかい": {
    emotions: { 疾走感: 34, 治愈感: 68, 孤独感: 64, 温柔: 82, 悲伤: 58, 热血: 30 },
    palette: ["#7dd3fc", "#a7f3d0", "#f9a8d4"],
    aura: "雨后仍有微光",
    interpretation: "围绕爱还能做到什么的追问，温柔里带着无力感和希望。",
    lyric: "愛にできることはまだあるかい",
    lyric_zh: "爱还能做些什么",
  },
  "ノーダウト": {
    emotions: { 疾走感: 76, 治愈感: 24, 孤独感: 40, 温柔: 34, 悲伤: 35, 热血: 72 },
    palette: ["#22d3ee", "#fb7185", "#a3e635"],
    aura: "霓虹下的反击",
    interpretation: "旋律和歌词都带有戏剧化推进，轻快外壳下藏着锋利态度。",
    lyric: "まるで魔法のように簡単に",
    lyric_zh: "像魔法般轻易地",
  },
};

function clampScore(value) {
  return Math.max(8, Math.min(96, value));
}

function makeDemoResult(song, artist) {
  if (PRESET_RESULTS[song]) return PRESET_RESULTS[song];

  const seed = Array.from(`${song}${artist}`).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const emotions = Object.fromEntries(
    DIMS.map((dim, index) => [dim, clampScore(28 + ((seed + index * 19) % 68))])
  );

  const palettes = [
    ["#5eead4", "#f97316", "#e879f9"],
    ["#60a5fa", "#facc15", "#fb7185"],
    ["#34d399", "#f472b6", "#fbbf24"],
  ];

  return {
    emotions,
    palette: palettes[seed % palettes.length],
    aura: "旋律里的微光",
    interpretation: "根据曲名与歌手信息生成演示分析，正式版可接入后端 AI 接口。",
    lyric: "心の奥でまだ響いている",
    lyric_zh: "仍在心底回响",
  };
}

function RadarChart({ scores, color, accent }) {
  const count = DIMS.length;
  const centerX = 140;
  const centerY = 140;
  const radius = 92;
  const angles = DIMS.map((_, i) => (i / count) * 2 * Math.PI - Math.PI / 2);
  const toXY = (angle, ratio) => ({
    x: centerX + radius * ratio * Math.cos(angle),
    y: centerY + radius * ratio * Math.sin(angle),
  });
  const points = angles.map((angle, i) => toXY(angle, Math.min((scores[DIMS[i]] || 0) / 100, 1)));
  const polygon = points.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");

  return (
    <svg viewBox="0 0 280 280" width="240" height="240" className="radar-chart">
      {[0.25, 0.5, 0.75, 1].map((grid) => (
        <polygon
          key={grid}
          points={angles.map((angle) => {
            const point = toXY(angle, grid);
            return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
          }).join(" ")}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />
      ))}
      {angles.map((angle, i) => {
        const end = toXY(angle, 1);
        return (
          <line
            key={i}
            x1={centerX}
            y1={centerY}
            x2={end.x.toFixed(2)}
            y2={end.y.toFixed(2)}
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
          />
        );
      })}
      <polygon points={polygon} fill={`${color}30`} stroke={color} strokeWidth="2" strokeLinejoin="round" />
      {points.map((point, i) => (
        <g key={i}>
          <circle cx={point.x} cy={point.y} r="8" fill={accent} fillOpacity="0.18" />
          <circle cx={point.x} cy={point.y} r="4" fill={accent} />
        </g>
      ))}
      {angles.map((angle, i) => {
        const label = toXY(angle, 1.28);
        return (
          <text
            key={DIMS[i]}
            x={label.x.toFixed(2)}
            y={label.y.toFixed(2)}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="10"
            fill="rgba(255,255,255,0.55)"
          >
            {DIMS[i]}
          </text>
        );
      })}
    </svg>
  );
}

function App() {
  const [song, setSong] = useState("");
  const [artist, setArtist] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [barsReady, setBarsReady] = useState(false);

  const colors = useMemo(() => {
    const palette = result?.palette || ["#5eead4", "#f97316", "#facc15"];
    return { main: palette[0], secondary: palette[1], accent: palette[2] };
  }, [result]);

  useEffect(() => {
    if (!result) {
      setBarsReady(false);
      return;
    }
    const timer = setTimeout(() => setBarsReady(true), 180);
    return () => clearTimeout(timer);
  }, [result]);

  function analyze(nextSong = song, nextArtist = artist) {
    if (!nextSong.trim() || loading) return;

    setSong(nextSong);
    setArtist(nextArtist);
    setLoading(true);
    setResult(null);

    window.setTimeout(() => {
      setResult(makeDemoResult(nextSong.trim(), nextArtist.trim()));
      setLoading(false);
    }, 720);
  }

  function reset() {
    setResult(null);
    setSong("");
    setArtist("");
  }

  return (
    <main className="app" style={{ "--main": colors.main, "--secondary": colors.secondary, "--accent": colors.accent }}>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">J-Music Emotion Universe</p>
          <h1>日音情感宇宙</h1>
          <p className="subtitle">输入一首日语歌，为它绘制专属情感星图</p>
        </div>
      </section>

      <section className="search-panel">
        <div className="input-row">
          <input
            className="song-input"
            placeholder="歌名（如：夜に駆ける）"
            value={song}
            onChange={(event) => setSong(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && analyze()}
          />
          <input
            className="song-input artist-input"
            placeholder="歌手（选填）"
            value={artist}
            onChange={(event) => setArtist(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && analyze()}
          />
        </div>

        <button className="primary-button" onClick={() => analyze()} disabled={loading || !song.trim()}>
          {loading ? "正在感受这首歌的情绪..." : "解析情感宇宙"}
        </button>

        {!result && !loading && (
          <div className="chips">
            <span>试试</span>
            {EXAMPLES.map((example) => (
              <button
                key={example.song}
                className="chip"
                onClick={() => analyze(example.song, example.artist)}
              >
                {example.song}
              </button>
            ))}
          </div>
        )}
      </section>

      {loading && (
        <section className="loading-panel">
          <div className="spinner" />
          <p>AI 正在感受这首歌的情绪...</p>
        </section>
      )}

      {result && (
        <section className="result">
          <article className="aura-panel">
            <p className="result-kicker">{song}{artist ? ` · ${artist}` : ""}</p>
            <h2>{result.aura}</h2>
            <blockquote style={{ borderColor: `${colors.main}88` }}>
              <p>{result.lyric}</p>
              <cite>{result.lyric_zh}</cite>
            </blockquote>
            <p className="interpretation">{result.interpretation}</p>
            <div className="palette-row" aria-label="情绪配色">
              {result.palette.map((color) => (
                <span key={color} className="palette-dot" style={{ background: color }} title={color} />
              ))}
            </div>
          </article>

          <div className="visual-grid">
            <div className="radar-wrap">
              <RadarChart scores={result.emotions} color={colors.main} accent={colors.secondary} />
            </div>

            <div className="bars">
              {DIMS.map((dim) => {
                const value = result.emotions[dim] || 0;
                return (
                  <div key={dim} className="bar-row">
                    <div className="bar-label">
                      <span>{dim}</span>
                      <strong>{value}</strong>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: barsReady ? `${value}%` : "0%" }} />
                    </div>
                  </div>
                );
              })}
              <button className="reset-button" onClick={reset}>再试一首</button>
            </div>
          </div>
        </section>
      )}

      <footer>Powered by Claude AI · Tencent CSIG Campus Demo</footer>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
