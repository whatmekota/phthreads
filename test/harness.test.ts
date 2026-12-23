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
})
