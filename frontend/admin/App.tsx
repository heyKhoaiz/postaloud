import { useEffect, useState } from 'react'
import { __ } from './lib/i18n'
import { config, type Settings } from './lib/config'
import { api } from './lib/api'
import { Voices } from './pages/Voices'
import { Setup } from './pages/Setup'
import { Player } from './pages/Player'
import { Home } from './pages/Home'
import { Icon } from './components/Icon'
import { edition, extraPages } from './lib/extend'
import { radioKeys } from './lib/radio-keys'

type Page = string

// The open page lives in the URL hash (#voices), so reload, bookmarks and the Back button work.
const fromHash = (): Page => decodeURIComponent(window.location.hash.replace(/^#\/?/, '')) || 'home'
const same = (a: Settings, b: Settings) => JSON.stringify(a) === JSON.stringify(b)

// The app shell from the UI design: light sidebar, top bar with pill buttons, cards.
export function App() {
  const cfg = config()
  const brand = cfg.brand?.trim() || 'PostAloud'
  const [page, setPageState] = useState<Page>(fromHash)
  const [settings, setSettings] = useState<Settings>(cfg.settings)
  // The settings as last saved: anything else is an unsaved change.
  const [saved, setSaved] = useState<Settings>(cfg.settings)
  const dirty = !same(settings, saved)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [wizard, setWizard] = useState(!cfg.setupDone)

  const save = async () => {
    setSaving(true)
    setNotice(null)
    try {
      const next = await api<Settings>('settings', { method: 'POST', body: settings })
      setSettings(next)
      setSaved(next)
      setNotice({ kind: 'ok', text: __('Settings saved.', 'postaloud') })
    } catch (e) {
      setNotice({ kind: 'error', text: (e as Error).message })
    } finally {
      setSaving(false)
    }
  }

  const home = { id: 'home', label: __('Home', 'postaloud'), icon: 'home' }
  const nav: { id: Page; label: string; description?: string; icon?: string }[] = [
    { id: 'voices', label: __('Voices', 'postaloud'), description: __('Provider, voice and speed', 'postaloud'), icon: 'voices' },
    { id: 'player', label: __('Player', 'postaloud'), description: __('Where it shows and how it looks', 'postaloud'), icon: 'player' },
  ]
  const extra = extraPages(['home', ...nav.map((n) => n.id)])
  nav.push(...extra.map(({ id, label, description, icon }) => ({ id, label, description, icon })))
  const known = page === 'home' || nav.some((n) => n.id === page)
  const current = known ? page : 'home'
  const extraPage = extra.find((p) => p.id === current)
  const title = [home, ...nav].find((n) => n.id === current)?.label

  const setPage = (id: Page) => {
    setNotice(null)
    setPageState(id)
    const hash = id === 'home' ? '' : `#${id}`
    if (window.location.hash !== hash) window.history.pushState(null, '', `${window.location.pathname}${window.location.search}${hash}`)
  }

  useEffect(() => {
    const follow = () => {
      setNotice(null)
      setPageState(fromHash())
    }
    window.addEventListener('popstate', follow)
    window.addEventListener('hashchange', follow)
    return () => {
      window.removeEventListener('popstate', follow)
      window.removeEventListener('hashchange', follow)
    }
  }, [])

  // Leaving wp-admin with unsaved changes asks first.
  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  if (wizard) {
    return (
      <div onKeyDown={radioKeys}>
        <Setup settings={settings} onChange={setSettings} onSaved={setSaved} onClose={() => { setNotice(null); setWizard(false) }} />
      </div>
    )
  }

  return (
    <div className="lv-frame" onKeyDown={radioKeys}>
      <nav className="lv-side" aria-label={brand}>
        <div className="lv-brand">
          <span className="lv-logo" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 100 100"><path fill="#1C1917" d="M22 0H78A22 22 0 0 1 100 22V78A22 22 0 0 1 78 100H22A22 22 0 0 1 0 78V22A22 22 0 0 1 22 0Z" /><path fill="#FFFFFF" d="M29.7 21H29.7A4.7 4.7 0 0 1 34.4 25.7V74.3A4.7 4.7 0 0 1 29.7 79H29.7A4.7 4.7 0 0 1 25 74.3V25.7A4.7 4.7 0 0 1 29.7 21Z" /><path fill="#FFFFFF" d="M43.2 21H43.2A4.7 4.7 0 0 1 47.9 25.7V51.3A4.7 4.7 0 0 1 43.2 56H43.2A4.7 4.7 0 0 1 38.5 51.3V25.7A4.7 4.7 0 0 1 43.2 21Z" /><path fill="#FFFFFF" d="M56.7 22.5H56.7A4.7 4.7 0 0 1 61.4 27.2V49.8A4.7 4.7 0 0 1 56.7 54.5H56.7A4.7 4.7 0 0 1 52 49.8V27.2A4.7 4.7 0 0 1 56.7 22.5Z" /><path fill="#E8590C" d="M70.2 26.5H70.2A4.7 4.7 0 0 1 74.9 31.2V45.8A4.7 4.7 0 0 1 70.2 50.5H70.2A4.7 4.7 0 0 1 65.5 45.8V31.2A4.7 4.7 0 0 1 70.2 26.5Z" /></svg>
          </span>
          {brand}
        </div>
        <NavItem item={home} current={current} onOpen={setPage} />
        <p className="lv-nav-label">{__('Settings', 'postaloud')}</p>
        {nav.map((item) => (
          <NavItem key={item.id} item={item} current={current} onOpen={setPage} />
        ))}
        {cfg.helpLinks !== false && <div className="lv-help">
          <span className="lv-help-title"><Icon name="help" size={16} />{__('Need a hand?', 'postaloud')}</span>
          <span className="lv-help-text">{__('Answers to common questions, or ask on the forum.', 'postaloud')}</span>
          <span className="lv-help-links">
            <a href="https://wordpress.org/plugins/postaloud/#faq" target="_blank" rel="noreferrer">{__('FAQ', 'postaloud')}</a>
            <a href="https://wordpress.org/support/plugin/postaloud/" target="_blank" rel="noreferrer">{__('Support forum', 'postaloud')}</a>
          </span>
        </div>}
      </nav>
      <div className="lv-main">
        <header className="lv-top">
          {/* Home has its own h1 (the welcome line); every other page is named here. */}
          {current === 'home' ? <span className="lv-title">{title}</span> : <h1 className="lv-title">{title}</h1>}
          <div className="lv-actions">
            <span className="lv-chip">{edition(`${__('Free', 'postaloud')} · v${cfg.version}`)}</span>
            <button type="button" className="lv-btn" onClick={() => setWizard(true)}>
              {__('Run setup', 'postaloud')}
            </button>
            {current !== 'home' && !extraPage?.hideSave && dirty && !saving && (
              <span className="lv-unsaved" role="status">{__('Unsaved changes', 'postaloud')}</span>
            )}
            {current !== 'home' && !extraPage?.hideSave && (
              <button type="button" className="lv-btn lv-btn-dark" onClick={save} disabled={saving}>
                {saving ? __('Saving…', 'postaloud') : __('Save changes', 'postaloud')}
              </button>
            )}
          </div>
        </header>
        <main className="lv-body">
          {notice && (
            <p className={`lv-notice lv-notice-${notice.kind}`} role={notice.kind === 'error' ? 'alert' : 'status'}>
              {notice.text}
            </p>
          )}
          {current === 'home' && <Home settings={settings} tiles={nav} onOpen={setPage} />}
          {current === 'voices' && <Voices settings={settings} onChange={setSettings} />}
          {current === 'player' && <Player settings={settings} onChange={setSettings} />}
          {extraPage?.render({ settings, onChange: setSettings })}
        </main>
      </div>
    </div>
  )
}

type NavEntry = { id: string; label: string; icon?: string }
function NavItem({ item, current, onOpen }: { item: NavEntry; current: string; onOpen: (id: string) => void }) {
  return (
    <button type="button" className="lv-nav" aria-current={current === item.id ? 'page' : undefined} onClick={() => onOpen(item.id)}>
      <Icon name={item.icon ?? 'page'} />
      {item.label}
    </button>
  )
}
