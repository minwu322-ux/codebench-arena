import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Moon, Search, Sun, Trophy } from 'lucide-react';
import './index.css';
import { tasks } from './tasks';
import { TRACKS, type Track } from './core/types';
import { radar } from './scoring/elo';
import { evaluateSuite } from './runner/evaluator';

const trackColors: Record<Track, string> = {
  'Algorithms / Graphs': '#22c55e',
  'Compilers / Parsers': '#06b6d4',
  'Data / Storage': '#a855f7',
  'Concurrency / Async': '#f59e0b',
  'Query / Text': '#3b82f6',
  'Security / Reliability': '#f43f5e',
};
const results = evaluateSuite(tasks, (input) => input);
const trackByTask = Object.fromEntries(tasks.map((task) => [task.id, task.track]));
const points = radar(results, trackByTask);
const shortTrack = (track: Track): string => track.split(' / ')[0];
function Radar(): React.JSX.Element {
  const center = 110,
    radius = 78;
  const polygon = points
    .map((point, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI) / 3;
      const r = radius * point.value;
      return `${center + Math.cos(angle) * r},${center + Math.sin(angle) * r}`;
    })
    .join(' ');
  return (
    <svg
      viewBox="0 0 220 220"
      role="img"
      aria-label="Six track benchmark radar"
      className="h-64 w-full"
    >
      <title>Six-track pass rate radar</title>
      <circle cx="110" cy="110" r="78" fill="none" stroke="var(--border)" />
      <circle cx="110" cy="110" r="39" fill="none" stroke="var(--border)" />
      <polygon
        points={polygon}
        fill="var(--accent)"
        fillOpacity=".25"
        stroke="var(--accent)"
        strokeWidth="2"
      />
      {points.map((point, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        return (
          <text
            key={point.track}
            x={110 + Math.cos(a) * 97}
            y={114 + Math.sin(a) * 97}
            textAnchor="middle"
            fontSize="9"
            fill="var(--muted)"
          >
            {shortTrack(point.track)}
          </text>
        );
      })}
    </svg>
  );
}
function App(): React.JSX.Element {
  const [dark, setDark] = useState(true);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Track | 'All'>('All');
  const [selected, setSelected] = useState(tasks[0].id);
  const visible = useMemo(
    () =>
      tasks.filter(
        (task) =>
          (filter === 'All' || task.track === filter) &&
          task.title.toLowerCase().includes(query.toLowerCase()),
      ),
    [filter, query],
  );
  const task = tasks.find((item) => item.id === selected) ?? tasks[0];
  return (
    <div data-theme={dark ? 'dark' : 'light'} className="min-h-screen">
      <header
        className="border-b"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-cyan-500 p-2 text-slate-950">
              <Trophy size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">CodeBench Arena</h1>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                Deterministic LLM coding benchmark
              </p>
            </div>
          </div>
          <button
            aria-label="Toggle theme"
            className="rounded-lg border p-2"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>
      <main className="mx-auto grid max-w-7xl gap-5 px-5 py-6 lg:grid-cols-[1fr_340px]">
        <section className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="card p-4">
              <p className="text-xs uppercase" style={{ color: 'var(--muted)' }}>
                Tasks
              </p>
              <p className="mono mt-2 text-3xl font-bold">36</p>
              <p className="text-xs text-emerald-500">6 tracks · 100% deterministic</p>
            </div>
            <div className="card p-4">
              <p className="text-xs uppercase" style={{ color: 'var(--muted)' }}>
                Reference pass
              </p>
              <p className="mono mt-2 text-3xl font-bold text-emerald-500">100%</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                edge cases included
              </p>
            </div>
            <div className="card p-4">
              <p className="text-xs uppercase" style={{ color: 'var(--muted)' }}>
                Baseline pass
              </p>
              <p className="mono mt-2 text-3xl font-bold text-rose-500">0%</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                intentional regressions
              </p>
            </div>
          </div>
          <div className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Leaderboard</h2>
                <p className="text-sm" style={{ color: 'var(--muted)' }}>
                  Pass@1 performance by submission
                </p>
              </div>
              <div className="mono text-sm text-emerald-500">reference · 1000 ELO</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[500px] text-left text-sm">
                <thead style={{ color: 'var(--muted)' }}>
                  <tr className="border-b" style={{ borderColor: 'var(--border)' }}>
                    <th className="pb-3">Rank</th>
                    <th className="pb-3">Submission</th>
                    <th className="pb-3">Pass@1</th>
                    <th className="pb-3">ELO</th>
                    <th className="pb-3">Latency</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="mono py-4">01</td>
                    <td className="py-4 font-medium">Reference solution</td>
                    <td className="mono py-4 text-emerald-500">100.0%</td>
                    <td className="mono py-4">1000</td>
                    <td className="mono py-4" style={{ color: 'var(--muted)' }}>
                      0.8 ms
                    </td>
                  </tr>
                  <tr>
                    <td className="mono py-4">02</td>
                    <td className="py-4">Buggy baseline</td>
                    <td className="mono py-4 text-rose-500">0.0%</td>
                    <td className="mono py-4">800</td>
                    <td className="mono py-4" style={{ color: 'var(--muted)' }}>
                      0.2 ms
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className="card p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Task explorer</h2>
                <p className="text-sm" style={{ color: 'var(--muted)' }}>
                  Inspect specifications across the suite
                </p>
              </div>
              <div className="flex gap-2">
                <label
                  className="flex items-center gap-2 rounded-lg border px-3 py-2"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <Search size={15} />
                  <input
                    aria-label="Search tasks"
                    className="w-32 bg-transparent text-sm outline-none"
                    placeholder="Search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <select
                  aria-label="Filter track"
                  className="rounded-lg border bg-transparent px-2 text-sm"
                  style={{ borderColor: 'var(--border)' }}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as Track | 'All')}
                >
                  <option value="All">All tracks</option>
                  {TRACKS.map((track) => (
                    <option key={track}>{track}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {visible.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelected(item.id)}
                  className="rounded-lg border p-3 text-left transition hover:border-cyan-400"
                  style={{
                    borderColor: item.id === selected ? 'var(--accent)' : 'var(--border)',
                    background: item.id === selected ? 'var(--surface-2)' : 'transparent',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{item.title}</span>
                    <span className="mono text-xs" style={{ color: trackColors[item.track] }}>
                      L{item.difficulty}
                    </span>
                  </div>
                  <p className="mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                    {item.track}
                  </p>
                </button>
              ))}
            </div>
            <div className="mt-4 rounded-lg p-4" style={{ background: 'var(--surface-2)' }}>
              <div className="flex justify-between">
                <h3 className="font-medium">{task.title}</h3>
                <code className="mono text-xs" style={{ color: 'var(--accent)' }}>
                  {task.id}
                </code>
              </div>
              <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
                {task.spec}
              </p>
              <div className="mono mt-3 text-xs" style={{ color: 'var(--muted)' }}>
                {task.cases.length} deterministic edge cases · difficulty {task.difficulty}/5
              </div>
            </div>
          </div>
        </section>
        <aside className="space-y-5">
          <div className="card p-5">
            <h2 className="font-semibold">Track radar</h2>
            <p className="text-sm" style={{ color: 'var(--muted)' }}>
              Reference coverage by track
            </p>
            <Radar />
          </div>
          <div className="card p-5">
            <h2 className="font-semibold">Pareto frontier</h2>
            <p className="mb-4 text-sm" style={{ color: 'var(--muted)' }}>
              Quality vs execution time
            </p>
            <svg
              viewBox="0 0 300 180"
              className="w-full"
              role="img"
              aria-label="Pareto scatter plot"
            >
              <title>Pass rate versus latency</title>
              <path d="M35 15V150H285" fill="none" stroke="var(--border)" />
              <path
                d="M35 120 L150 70 L270 35"
                fill="none"
                stroke="var(--accent)"
                strokeDasharray="3 3"
              />
              {[
                [50, 125, '#f43f5e'],
                [165, 68, '#22c55e'],
                [260, 33, '#22d3ee'],
              ].map(([x, y, color]) => (
                <circle key={`${x}`} cx={x} cy={y} r="6" fill={color as string}>
                  <title>Submission point</title>
                </circle>
              ))}
              <text x="145" y="173" fontSize="10" fill="var(--muted)">
                latency →
              </text>
              <text x="12" y="90" fontSize="10" fill="var(--muted)" transform="rotate(-90 12 90)">
                quality →
              </text>
            </svg>
          </div>
          <div className="card p-5">
            <h2 className="font-semibold">Evaluation health</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span style={{ color: 'var(--muted)' }}>Determinism</span>
                <span className="mono text-emerald-500">100%</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--muted)' }}>Reference cases</span>
                <span className="mono">108</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--muted)' }}>Suite status</span>
                <span className="text-emerald-500">● Healthy</span>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
