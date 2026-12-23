/**
 * The whole plugin on a fake playhound and a DOM (happy-dom): activate() as
 * playhound calls it, the page mounted as the stage does, and the buttons
 * pressed as the user would. The forum is the fake's; its pace is set to
 * nothing so a run takes no time.
 */

import assert from 'node:assert/strict'
import { before, describe, it } from 'node:test'
import { Window } from 'happy-dom'
import { PACE } from '../src/forum.ts'
import activate from '../src/index.ts'
import { fakeCtx } from './fakectx.ts'

const win = new Window()
const g = globalThis as any
g.document = win.document
g.getComputedStyle = win.getComputedStyle.bind(win)
g.requestAnimationFrame = (fn: () => void) => setTimeout(fn, 0)
g.cancelAnimationFrame = (id: number) => clearTimeout(id)

const tick = () => new Promise(r => setTimeout(r, 0))
async function until(what: string, ok: () => boolean) {
  for (let i = 0; i < 400; i++) {
    if (ok())
      return
    await tick()
  }
  assert.fail(`waited in vain for: ${what}`)
}

const URL_OF = (slug: string, id: number) => `https://discuss.eroscripts.com/t/${slug}/${id}`

/** The plugin started and its page on the stage. */
function open(f: ReturnType<typeof fakeCtx>) {
  activate(f.ctx)
  return show(f)
}

/** The page put on the stage (again): what playhound does each time its view is picked. */
function show(f: ReturnType<typeof fakeCtx>) {
  const el = document.createElement('div')
  document.body.append(el)
  const leave = f.page().mount(el) as () => void
  const all = (sel: string) => [...el.querySelectorAll<HTMLElement>(sel)]
  const one = <T extends HTMLElement = HTMLElement>(sel: string) => el.querySelector<T>(sel)!
  const rowOf = (title: string) => all('.pht-row').find(r => r.querySelector('.pht-name')!.textContent === title)!
  const press = (root: HTMLElement, text: string) => {
    const b = [...root.querySelectorAll('button')].find(x => x.textContent!.startsWith(text))
    assert.ok(b, `no "${text}" button`)
    assert.equal(b.disabled, false, `"${text}" is disabled`)
    b.click()
  }
  return {
    el,
    all,
    one,
    rowOf,
    press,
    leave() {
      leave()
      el.remove()
    },
    names: () => all('.pht-row .pht-name').map(n => n.textContent),
    pills: (title: string) => [...rowOf(title).querySelectorAll('.pht-pill')].map(p => p.textContent),
    tab: () => one('.pht-tab[aria-pressed="true"]').textContent!.replace(/ \d+$/, ''),
    list: () => one<HTMLUListElement>('.pht-list'),
    search: () => one<HTMLInputElement>('.pht-search'),
    status: () => one('.pht-status-text').textContent,
    /** No run going, and the page drawn after it. */
    idle: () => until('the run to end', () => one('[data-act="stop"]').hidden && !one('.pht-row button:disabled')),
    type(input: HTMLInputElement, text: string) {
      input.value = text
      input.dispatchEvent(new win.Event('input', { bubbles: true }) as unknown as Event)
    },
  }
}

const LIBRARY = [
  { id: 'alpha.mp4', title: 'Alpha Sunrise' },
  { id: 'beta.mp4', title: 'Beta Harbour' },
  { id: 'gamma.mp4', title: 'Gamma Lantern' },
  { id: 'delta.mp4', title: 'Delta Orchard' },
]
const FORUM = [
  { id: 111, slug: 'alpha-sunrise', title: 'Alpha Sunrise', tags: ['pov'], by: 'Scripter', files: ['alpha.funscript'] },
  { id: 222, slug: 'beta-harbour', title: 'Beta Harbour', tags: ['cowgirl'] },
  { id: 333, slug: 'gamma-lantern-one', title: 'Gamma Lantern one' },
  { id: 334, slug: 'gamma-lantern-two', title: 'Gamma Lantern two' },
]

describe('Threads on a fake playhound', () => {
  before(() => {
    PACE.gap = 0
    PACE.backoff = 0
  })

  describe('the page keeps its place between visits', () => {
    it('comes back on the same tab, with the same search and the list where it was', async () => {
      const f = fakeCtx({ videos: LIBRARY, topics: FORUM })
      let p = open(f)
      await until('the library', () => p.names().length === 4)
      assert.equal(p.tab(), 'All')
      p.press(p.el, 'Find threads for 4')
      await p.idle()
      assert.deepEqual(p.pills('Alpha Sunrise'), ['matched'])
      assert.deepEqual(p.pills('Gamma Lantern'), ['pick one'])

      p.press(p.one('.pht-tabs'), 'Matched')
      p.type(p.search(), 'har')
      assert.deepEqual(p.names(), ['Beta Harbour'])
      p.list().scrollTop = 240
      p.list().dispatchEvent(new win.Event('scroll') as unknown as Event)

      // Another view, then back: playhound unmounts the page and mounts a new one.
      p.leave()
      p = show(f)
      assert.equal(p.tab(), 'Matched')
      assert.equal(p.search().value, 'har')
      assert.deepEqual(p.names(), ['Beta Harbour'])
      assert.equal(p.list().scrollTop, 240)
      // Still there once the library has been read again.
      await tick()
      await tick()
      assert.deepEqual(p.names(), ['Beta Harbour'])
      assert.equal(p.list().scrollTop, 240)
      p.leave()
    })

    it('starts the list from its top when the tab or the search changes', async () => {
      const f = fakeCtx({ videos: LIBRARY, topics: FORUM })
      let p = open(f)
      await until('the library', () => p.names().length === 4)
      p.list().scrollTop = 180
      p.list().dispatchEvent(new win.Event('scroll') as unknown as Event)
      p.press(p.one('.pht-tabs'), 'Not looked up')
      assert.equal(p.list().scrollTop, 0)
      p.leave()
      p = show(f)
      assert.equal(p.tab(), 'Not looked up')
      assert.equal(p.list().scrollTop, 0)
      p.leave()
    })
  })

  describe('"Not this thread"', () => {
    it('takes its link off the video, and Find does not come back with the same thread', async () => {
      const f = fakeCtx({ videos: [LIBRARY[0]], topics: FORUM })
      const p = open(f)
      await until('the library', () => p.names().length === 1)
      p.press(p.rowOf('Alpha Sunrise'), 'Find')
      await p.idle()
      assert.deepEqual(p.pills('Alpha Sunrise'), ['matched'])
      assert.equal(f.video('alpha.mp4').url, URL_OF('alpha-sunrise', 111))
      assert.equal(f.video('alpha.mp4').creator, 'Scripter')

      p.press(p.rowOf('Alpha Sunrise'), 'Not this thread')
      await until('the match to go', () => p.pills('Alpha Sunrise').length === 0)
      await until('the link to go', () => f.video('alpha.mp4').url === null)
      assert.deepEqual(f.sources.at(-1), ['alpha.mp4', null])
      assert.equal(f.video('alpha.mp4').creator, null)
      assert.deepEqual(f.store.get('rejected'), { 'alpha.mp4': [111] })
      assert.deepEqual(f.store.get('matches'), {})

      // The next Find searches, is offered the same thread, and passes it by.
      f.asked.length = 0
      p.press(p.rowOf('Alpha Sunrise'), 'Find')
      await p.idle()
      assert.deepEqual(p.pills('Alpha Sunrise'), ['not found'])
      assert.ok(f.asked.some(a => a.startsWith('/search.json')))
      assert.ok(!f.asked.includes('/t/111.json'), f.asked.join(' '))
      assert.equal(f.video('alpha.mp4').url, null)
      p.leave()
    })

    it('holds after a restart, and for a link an older version left behind', async () => {
      // 0.3.1 removed the match but left the link it had written on the video.
      const f = fakeCtx({ videos: [{ ...LIBRARY[0], url: URL_OF('alpha-sunrise', 111) }], topics: FORUM })
      let p = open(f)
      await until('the library', () => p.names().length === 1)
      p.press(p.rowOf('Alpha Sunrise'), 'Find')
      await p.idle()
      assert.deepEqual(p.pills('Alpha Sunrise'), ['linked'])
      p.press(p.rowOf('Alpha Sunrise'), 'Not this thread')
      await until('the link to go', () => f.video('alpha.mp4').url === null)
      p.leave()

      // playhound started again: the same storage, a new plugin.
      const again = fakeCtx({ videos: f.videos, topics: FORUM, store: Object.fromEntries(f.store) })
      p = open(again)
      await until('the library', () => p.names().length === 1)
      p.press(p.el, 'Find threads for 1')
      await p.idle()
      assert.deepEqual(p.pills('Alpha Sunrise'), ['not found'])
      assert.equal(again.sources.length, 0)
      p.leave()
    })

    it('does not link again a thread the script itself names', async () => {
      const f = fakeCtx({ videos: [{ ...LIBRARY[1], scriptUrl: URL_OF('beta-harbour', 222) }], topics: FORUM })
      const p = open(f)
      await until('the library', () => p.names().length === 1)
      p.press(p.rowOf('Beta Harbour'), 'Find')
      await p.idle()
      assert.deepEqual(p.pills('Beta Harbour'), ['linked'])
      p.press(p.rowOf('Beta Harbour'), 'Not this thread')
      await until('the match to go', () => p.pills('Beta Harbour').length === 0)
      p.press(p.rowOf('Beta Harbour'), 'Find')
      await p.idle()
      assert.deepEqual(p.pills('Beta Harbour'), ['not found'])
      p.leave()
    })

    it('puts back the link the video had before, and leaves alone one changed by hand since', async () => {
      const own = 'https://example.com/watch/alpha'
      const f = fakeCtx({ videos: [{ ...LIBRARY[0], url: own, creator: 'Someone' }, LIBRARY[1]], topics: FORUM })
      const p = open(f)
      await until('the library', () => p.names().length === 2)
      p.press(p.el, 'Find threads for 2')
      await p.idle()
      assert.equal(f.video('alpha.mp4').url, URL_OF('alpha-sunrise', 111))
      assert.equal(f.video('beta.mp4').url, URL_OF('beta-harbour', 222))

      p.press(p.rowOf('Alpha Sunrise'), 'Not this thread')
      await until('the old link back', () => f.video('alpha.mp4').url === own)
      // A creator the match did not give stays.
      assert.equal(f.video('alpha.mp4').creator, 'Someone')

      // The user gave Beta another link in its info meanwhile.
      f.video('beta.mp4').url = 'https://example.com/beta'
      const calls = f.sources.length
      p.press(p.rowOf('Beta Harbour'), 'Not this thread')
      await until('the match to go', () => p.pills('Beta Harbour').length === 0)
      await tick()
      assert.equal(f.sources.length, calls)
      assert.equal(f.video('beta.mp4').url, 'https://example.com/beta')
      p.leave()
    })

    it('gives way when the thread is pasted by hand after all', async () => {
      const f = fakeCtx({ videos: [LIBRARY[0]], topics: FORUM })
      const p = open(f)
      await until('the library', () => p.names().length === 1)
      p.press(p.rowOf('Alpha Sunrise'), 'Find')
      await p.idle()
      p.press(p.rowOf('Alpha Sunrise'), 'Not this thread')
      await until('the match to go', () => p.pills('Alpha Sunrise').length === 0)
      p.press(p.rowOf('Alpha Sunrise'), 'Find')
      await p.idle()
      p.type(p.rowOf('Alpha Sunrise').querySelector('input')!, URL_OF('alpha-sunrise', 111))
      p.press(p.rowOf('Alpha Sunrise'), 'Use it')
      await p.idle()
      assert.deepEqual(p.pills('Alpha Sunrise'), ['matched'])
      assert.equal(f.video('alpha.mp4').url, URL_OF('alpha-sunrise', 111))
      assert.deepEqual(f.store.get('rejected'), {})
      p.leave()
    })
  })

  describe('a run', () => {
    it('redraws the rows it changes and leaves the others as they are', async () => {
      const f = fakeCtx({ videos: LIBRARY, topics: FORUM })
      const p = open(f)
      await until('the library', () => p.names().length === 4)
      // Gamma and Delta looked up first: Gamma has two threads to pick from, Delta none.
      p.press(p.rowOf('Gamma Lantern'), 'Find')
      await p.idle()
      p.press(p.rowOf('Delta Orchard'), 'Find')
      await p.idle()
      const gamma = p.rowOf('Gamma Lantern')
      const delta = p.rowOf('Delta Orchard')
      const tabs = p.all('.pht-tab')
      const box = delta.querySelector('input')!
      p.type(box, 'https://discuss.eroscr')

      p.press(p.el, 'Find threads for 2')
      await until('the run to start', () => !p.one('.pht-progress').hidden)
      assert.equal(box.disabled, false)
      assert.equal(gamma.querySelector('button')!.disabled, true)
      await p.idle()
      assert.deepEqual(p.pills('Alpha Sunrise'), ['matched'])
      assert.deepEqual(p.pills('Beta Harbour'), ['matched'])
      // The same elements, the typed text still in its box, the buttons usable again.
      assert.equal(p.rowOf('Gamma Lantern'), gamma)
      assert.equal(p.rowOf('Delta Orchard'), delta)
      assert.equal(box.value, 'https://discuss.eroscr')
      assert.deepEqual(p.all('.pht-tab'), tabs)
      assert.equal(p.one('.pht-progress').hidden, true)
      assert.deepEqual(p.names(), ['Alpha Sunrise', 'Beta Harbour', 'Gamma Lantern', 'Delta Orchard'])
      assert.deepEqual(p.all('.pht-tab').map(t => t.textContent), ['All 4', 'Matched 2', 'To pick 1', 'Not found 1', 'Not looked up 0'])
      p.leave()
    })

    it('shows as the plugin\'s status while it goes, and says what it found at the end', async () => {
      const f = fakeCtx({ videos: LIBRARY, topics: FORUM })
      const p = open(f)
      await until('the library', () => p.names().length === 4)
      p.press(p.el, 'Find threads for 4')
      await p.idle()
      assert.deepEqual(f.statuses[0], { text: 'Finding threads 0/4', tone: 'busy' })
      assert.deepEqual(f.statuses.at(-2), { text: 'Finding threads 4/4', tone: 'busy' })
      assert.equal(f.statuses.at(-1), null)
      assert.deepEqual(f.toasts, ['Matched 2, 1 to pick, 1 not found'])
      p.leave()
    })

    it('stops when the forum says signed out, and offers the way to sign in', async () => {
      const f = fakeCtx({ videos: LIBRARY, topics: FORUM })
      const p = open(f)
      await until('the library', () => p.names().length === 4)
      f.setForumStatus(403)
      p.press(p.el, 'Find threads for 4')
      await p.idle()
      assert.match(p.status()!, /signed out/)
      assert.equal(f.asked.length, 1)
      assert.equal(f.statuses.at(-1), null)
      p.press(p.one('.pht-status'), 'Sign in')
      assert.deepEqual(f.stages, ['eroscripts'])
      p.leave()
    })
  })

  describe('with nothing to list', () => {
    it('says why, for an empty library, a search and a tab', async () => {
      const f = fakeCtx({ videos: [], topics: FORUM })
      let p = open(f)
      await tick()
      assert.equal(p.one('.pht-empty b').textContent, 'No videos here yet')
      p.leave()

      const g = fakeCtx({ videos: LIBRARY, topics: FORUM })
      p = open(g)
      await until('the library', () => p.names().length === 4)
      assert.equal(p.el.querySelector('.pht-empty'), null)
      p.press(p.one('.pht-tabs'), 'To pick')
      assert.equal(p.one('.pht-empty b').textContent, 'Nothing to pick')
      p.press(p.one('.pht-tabs'), 'All')
      p.type(p.search(), 'zzz')
      assert.equal(p.one('.pht-empty b').textContent, 'No videos match')
      p.press(p.one('.pht-empty'), 'Clear the search')
      assert.equal(p.search().value, '')
      assert.equal(p.names().length, 4)
      assert.equal(p.el.querySelector('.pht-empty'), null)
      p.leave()
    })
  })
})
