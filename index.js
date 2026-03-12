import { useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:8000";

const TONES = ["professional", "casual", "persuasive", "educational", "inspirational"];
const LENGTHS = [
  { value: "short",  label: "Short  (400-600 words)" },
  { value: "medium", label: "Medium (800-1000 words)" },
  { value: "long",   label: "Long   (1200-1500 words)" },
];
const SAMPLE_TOPICS = [
  "The Future of AI in Healthcare",
  "Why Remote Work is Here to Stay",
  "How to Build a Personal Brand in 2025",
  "The Rise of Edge Computing",
  "Sustainable Tech: Green Software Engineering",
];

function Tag({ label }) {
  return (
    <span className="inline-block bg-blue-50 text-blue-600 border border-blue-100 text-xs px-2 py-0.5 rounded-full">
      {label}
    </span>
  );
}

function ArticleCard({ item, onClick, onDelete }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden group"
      onClick={() => onClick(item)}>
      {item.image_url ? (
        <img src={item.image_url} alt={item.title}
          className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform duration-300" />
      ) : (
        <div className="w-full h-44 bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <span className="text-4xl">✍️</span>
        </div>
      )}
      <div className="p-4">
        <p className="font-bold text-gray-900 text-sm leading-snug mb-1 line-clamp-2">{item.title}</p>
        <p className="text-xs text-gray-400 mb-2">{item.read_time_minutes} min read · {item.tone}</p>
        <p className="text-xs text-gray-500 line-clamp-2 mb-3">{item.meta_description}</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {(item.tags || []).slice(0, 3).map((t, i) => <Tag key={i} label={t} />)}
        </div>
        <button onClick={e => { e.stopPropagation(); onDelete(item.id); }}
          className="text-xs text-gray-300 hover:text-red-400 transition-colors">
          🗑 Delete
        </button>
      </div>
    </div>
  );
}

function ArticleModal({ item, onClose }) {
  if (!item) return null;
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-start justify-center overflow-y-auto py-8 px-4"
      onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl" onClick={e => e.stopPropagation()}>
        {item.image_url && (
          <img src={item.image_url} alt={item.title} className="w-full h-64 object-cover rounded-t-2xl" />
        )}
        <div className="p-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex flex-wrap gap-1">
              {(item.tags || []).map((t, i) => <Tag key={i} label={t} />)}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{item.title}</h1>
          <p className="text-sm text-gray-400 mb-6">{item.read_time_minutes} min read · {item.tone} · {item.length}</p>
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
            {item.body}
          </div>
          {item.meta_description && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-xs font-semibold text-gray-500 mb-1">SEO Meta Description</p>
              <p className="text-sm text-gray-600">{item.meta_description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [length, setLength] = useState("medium");
  const [withImage, setWithImage] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("gallery"); // gallery | generate

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    const [c, s] = await Promise.all([
      axios.get(`${API}/content`).then(r => r.data.items).catch(() => []),
      axios.get(`${API}/stats`).then(r => r.data).catch(() => ({})),
    ]);
    setItems(c);
    setStats(s);
  };

  const handleGenerate = async () => {
    if (!topic.trim()) return alert("Please enter a topic.");
    setGenerating(true);
    try {
      const res = await axios.post(`${API}/content/generate`, {
        topic, tone, length, generate_image: withImage,
      }, { timeout: 90000 });
      setItems(prev => [res.data, ...prev]);
      setSelected(res.data);
      setView("gallery");
      await fetchData();
    } catch (e) {
      alert("Error: " + (e.response?.data?.detail || e.message));
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id) => {
    await axios.delete(`${API}/content/${id}`);
    setItems(prev => prev.filter(i => i.id !== id));
    await fetchData();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-white text-lg">✍️</div>
          <div>
            <p className="font-bold text-gray-900">AI Content Dashboard</p>
            <p className="text-xs text-gray-400">GPT-4o · DALL-E 3 · Supabase</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setView("gallery")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${view === "gallery" ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"}`}>
            Gallery ({items.length})
          </button>
          <button onClick={() => setView("generate")}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${view === "generate" ? "bg-blue-600 text-white" : "text-gray-500 hover:bg-gray-100"}`}>
            + Generate
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Total Articles", value: stats.total || 0 },
            { label: "With AI Image", value: stats.with_image || 0 },
            { label: "Most Used Tone", value: Object.entries(stats.tones || {}).sort((a,b) => b[1]-a[1])[0]?.[0] || "—" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
              <p className="text-3xl font-bold text-blue-600">{s.value}</p>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {view === "generate" ? (
          /* ── Generate Form ── */
          <div className="bg-white rounded-2xl border border-gray-100 p-6 max-w-2xl mx-auto">
            <h2 className="font-bold text-gray-900 text-lg mb-4">Generate New Article</h2>

            <div className="mb-4">
              <label className="text-sm font-medium text-gray-600 block mb-1">Topic *</label>
              <input
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="e.g. The Future of AI in Healthcare"
                value={topic}
                onChange={e => setTopic(e.target.value)}
              />
              <div className="flex flex-wrap gap-2 mt-2">
                {SAMPLE_TOPICS.map((t, i) => (
                  <button key={i} onClick={() => setTopic(t)}
                    className="text-xs bg-gray-50 border border-gray-200 hover:border-blue-300 hover:bg-blue-50 px-2 py-1 rounded-lg text-gray-500 transition-colors">
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-sm font-medium text-gray-600 block mb-1">Tone</label>
                <select value={tone} onChange={e => setTone(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300">
                  {TONES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 block mb-1">Length</label>
                <select value={length} onChange={e => setLength(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300">
                  {LENGTHS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 mb-5">
              <input type="checkbox" id="img" checked={withImage}
                onChange={e => setWithImage(e.target.checked)}
                className="w-4 h-4 accent-blue-600" />
              <label htmlFor="img" className="text-sm text-gray-600">
                Generate cover image with DALL-E 3 <span className="text-gray-400">(adds ~10s)</span>
              </label>
            </div>

            <button onClick={handleGenerate} disabled={generating}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 text-white py-3 rounded-xl font-medium text-sm transition-colors flex items-center justify-center gap-2">
              {generating ? (
                <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                  Generating article + image…</>
              ) : "✨ Generate Article"}
            </button>
            {generating && (
              <p className="text-xs text-gray-400 text-center mt-2">
                GPT-4o is writing + DALL-E 3 is painting… this takes 15-30 seconds
              </p>
            )}
          </div>
        ) : (
          /* ── Gallery ── */
          <>
            {items.length === 0 ? (
              <div className="text-center py-24">
                <p className="text-5xl mb-4">✍️</p>
                <p className="text-gray-500">No articles yet. Generate your first one!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {items.map(item => (
                  <ArticleCard key={item.id} item={item}
                    onClick={setSelected} onDelete={handleDelete} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ArticleModal item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
