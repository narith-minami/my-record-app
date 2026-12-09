import { ChevronRight, History, Music2, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Screen } from '../components/Screen'
import { Card, EmptyState } from '../components/ui'
import { useApp } from '../context/AppContext'
import { relativeDate } from '../lib/format'

const CONFIDENCE_LABEL: Record<string, string> = {
  high: '高',
  medium: '中',
  low: '低',
}

type SortKey = 'newest' | 'oldest' | 'artist' | 'title' | 'bpm'

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'newest', label: '新しい順' },
  { key: 'oldest', label: '古い順' },
  { key: 'artist', label: 'アーティスト名順' },
  { key: 'title', label: 'タイトル順' },
  { key: 'bpm', label: 'BPM順' },
]

export function ScanHistory() {
  const { scanHistory, removeScanHistoryEntry } = useApp()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('newest')

  const visible = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
    const filtered = scanHistory.filter((e) => {
      const hay = [e.artist, e.title, e.genre, e.releaseYear, e.label, e.producer, e.bpm, e.notes, e.artistInfo]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
    const bpmNum = (b: string) => parseFloat(b) || 0
    return [...filtered].sort((a, b) => {
      switch (sort) {
        case 'oldest':
          return a.scannedAt.localeCompare(b.scannedAt)
        case 'artist':
          return a.artist.localeCompare(b.artist, 'ja')
        case 'title':
          return a.title.localeCompare(b.title, 'ja')
        case 'bpm':
          return bpmNum(a.bpm) - bpmNum(b.bpm)
        default:
          return b.scannedAt.localeCompare(a.scannedAt)
      }
    })
  }, [scanHistory, query, sort])

  const handleDelete = (id: string, label: string) => {
    if (window.confirm(`「${label}」をスキャン履歴から削除しますか？`)) removeScanHistoryEntry(id)
  }

  return (
    <Screen title="スキャン履歴" subtitle="ジャケットスキャンで認識したレコード">
      {scanHistory.length === 0 ? (
        <EmptyState
          icon={<History className="size-8 text-white/25" />}
          title="まだスキャン履歴がありません"
          hint="ジャケットをスキャンすると、ここに一覧が表示されます"
        />
      ) : (
        <>
        <div className="mb-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-white/30" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="アーティスト・タイトル・ジャンルなどで検索"
              className="w-full rounded-xl border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-sm outline-none placeholder:text-white/30 focus:border-fuchsia-400/50"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            aria-label="並び替え"
            className="rounded-xl border border-white/10 bg-neutral-900 px-2 text-xs outline-none focus:border-fuchsia-400/50"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        {visible.length === 0 && <p className="py-8 text-center text-sm text-white/40">該当する履歴がありません</p>}
        <div className="space-y-3">
          {visible.map((entry) => (
            <div key={entry.id} className="relative">
            <Link to={`/scan-history/${entry.id}`} className="block">
            <Card>
              <div className="flex items-center gap-3">
                {entry.thumbnail ? (
                  <img src={entry.thumbnail} alt={`${entry.artist} - ${entry.title}`} className="size-16 shrink-0 rounded-lg object-cover" />
                ) : (
                  <div className="flex size-16 shrink-0 items-center justify-center rounded-lg bg-white/5">
                    <Music2 className="size-6 text-white/25" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] text-white/40">{relativeDate(entry.scannedAt.slice(0, 10))}</p>
                  <p className="truncate text-sm font-semibold">{entry.artist}</p>
                  <p className="truncate text-xs text-white/55">{entry.title}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <span className="rounded-full bg-fuchsia-500/15 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-300">
                      BPM {entry.bpm}
                    </span>
                    {entry.releaseYear && entry.releaseYear !== '不明' && (
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">
                        {entry.releaseYear}
                      </span>
                    )}
                    {entry.genre && entry.genre !== '不明' && (
                      <span className="rounded-full border border-white/10 px-2 py-0.5 text-[10px] text-white/50">
                        {entry.genre}
                      </span>
                    )}
                  </div>
                </div>
                <span className="shrink-0 text-[10px] text-white/30">確信度{CONFIDENCE_LABEL[entry.confidence]}</span>
                <ChevronRight className="size-4 shrink-0 text-white/25" />
                <span className="size-8 shrink-0" aria-hidden />
              </div>
            </Card>
            </Link>
            <button
              type="button"
              onClick={() => handleDelete(entry.id, `${entry.artist} - ${entry.title}`)}
              aria-label={`${entry.artist} - ${entry.title} を削除`}
              className="absolute right-3 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-white/40 hover:bg-white/10 hover:text-red-400"
            >
              <Trash2 className="size-4" />
            </button>
            </div>
          ))}
        </div>
        </>
      )}
    </Screen>
  )
}
