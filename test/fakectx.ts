/**
 * A stand-in for playhound's ctx, for the harness: a small library with the
 * links and creators playhound keeps per video, a forum behind net.fetch,
 * and a record of what the plugin asked for (links set, toasts, the status,
 * the stage). Only what the plugin uses.
 */

import type { CommandDef, LibraryVideo, PageDef, PluginContext, PluginStatus } from '../src/types.ts'

export interface FakeVideo {
  id: string
  title: string
  tags?: string[]
  /** The link saved with the video (by hand, a download or a plugin). */
  url?: string | null
  /** The thread its script's own metadata names: it stays when the saved link is cleared. */
  scriptUrl?: string | null
  creator?: string | null
}

export interface FakeTopic {
  id: number
  slug: string
  title: string
  tags?: string[]
  by?: string
  /** Script file names in its first post. */
  files?: string[]
}

export function fakeCtx(o: { videos?: FakeVideo[], topics?: FakeTopic[], store?: Record<string, unknown> } = {}) {
  const videos = (o.videos ?? []).map(v => ({ tags: [], url: null, scriptUrl: null, creator: null, ...v }))
  const topics = new Map((o.topics ?? []).map(t => [t.id, t]))
  const store = new Map<string, unknown>(Object.entries(o.store ?? {}))
  const toasts: string[] = []
  const statuses: (PluginStatus | null)[] = []
  const stages: string[] = []
  /** Every forum request, as its path. */
  const asked: string[] = []
  /** Every library.setSource call. */
  const sources: [string, string | null][] = []
  const commands = new Map<string, CommandDef>()
  const onLibrary = new Set<() => void>()
  let page: PageDef | null = null
  /** What the forum answers with instead of 200, while set. */
  let forumStatus = 0

  const find = (id: string) => videos.find(v => v.id === id)
  const asListed = (v: typeof videos[number]) => ({
    id: v.id,
    title: v.title,
    path: `Videos/${v.id}`,
    tags: [...v.tags],
    sourceUrl: v.url ?? v.scriptUrl ?? null,
  } as unknown as LibraryVideo)

  const json = (status: number, body: unknown = {}) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response

  const ctx = {
    storage: {
      get: async (k: string) => structuredClone(store.get(k)),
      set: async (k: string, v: unknown) => void store.set(k, structuredClone(v)),
      del: async (k: string) => void store.delete(k),
    },
    library: {
      list: async () => videos.map(asListed),
      onChange: (fn: () => void) => {
        onLibrary.add(fn)
        return () => onLibrary.delete(fn)
      },
      info: async (id: string) => {
        const v = find(id)
        return v ? { tags: [...v.tags], sourceUrl: v.url ?? v.scriptUrl ?? null, creator: v.creator, scriptFiles: [] } : null
      },
      tag: async (id: string, change: { add?: string[] }) => {
        const v = find(id)
        if (!v)
          return null
        v.tags.push(...(change.add ?? []))
        return [...v.tags]
      },
      setSource: async (id: string, url: string | null) => {
        sources.push([id, url])
        const v = find(id)
        if (!v)
          return false
        v.url = url
        return true
      },
      setCreator: async (id: string, name: string | null) => {
        const v = find(id)
        if (!v)
          return false
        v.creator = name
        return true
      },
    },
    net: {
      fetch: async (url: string) => {
        const u = new URL(url)
        asked.push(u.pathname + u.search)
        if (forumStatus)
          return json(forumStatus)
        if (u.pathname === '/search.json') {
          const words = (u.searchParams.get('q') ?? '').toLowerCase().split(' ')
          const hits = [...topics.values()].filter(t => words.every(w => t.title.toLowerCase().includes(w)))
          return json(200, { topics: hits.map(t => ({ id: t.id, slug: t.slug, title: t.title, tags: t.tags ?? [] })) })
        }
        const t = topics.get(Number(/^\/t\/(\d+)\.json$/.exec(u.pathname)?.[1]))
        if (!t)
          return json(404)
        return json(200, {
          id: t.id,
          slug: t.slug,
          title: t.title,
          tags: t.tags ?? [],
          details: { created_by: { username: t.by ?? '' } },
          post_stream: { posts: [{ cooked: (t.files ?? []).map(f => `<a href="/uploads/${f}">${f}</a>`).join(' '), attachments: [] }] },
        })
      },
    },
    ui: {
      style: () => {},
      page: (def: PageDef) => void (page = def),
      openPage: () => {},
      toast: (t: string) => void toasts.push(t),
      status: (s: PluginStatus | null) => void statuses.push(s),
      showStage: (view: string) => {
        stages.push(view)
        return true
      },
    },
    commands: {
      register: (def: CommandDef) => {
        commands.set(def.id, def)
        return true
      },
    },
    achievements: { define: () => {}, progress: () => {}, unlock: () => {} },
    log: () => {},
  }

  return {
    ctx: ctx as unknown as PluginContext,
    videos,
    store,
    toasts,
    statuses,
    stages,
    asked,
    sources,
    commands,
    page: () => page!,
    video: (id: string) => find(id)!,
    setForumStatus: (s: number) => void (forumStatus = s),
    /** The library was read again (a folder opened, a file added). */
    libraryChanged: () => onLibrary.forEach(fn => fn()),
  }
}
