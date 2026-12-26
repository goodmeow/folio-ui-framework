import { useEffect, useState } from 'react'
import {
  BodyColumns,
  MastheadBand,
  Page,
  Rule,
  Spread,
  ThemePanel,
  ThemeProvider,
} from '@goodmeow-prj/folio-ui-prj'
import { DEMOS } from './demos'
import {
  PAGES,
  PAGE_GROUPS,
  findPage,
  pageIdFromHash,
  pageKicker,
  type PageId,
} from './pages'

function DocsApp() {
  const [pageId, setPageId] = useState<PageId>(() =>
    pageIdFromHash(window.location.hash),
  )
  const [themePanelOpen, setThemePanelOpen] = useState(false)

  useEffect(() => {
    const handleHashChange = () => {
      setPageId(pageIdFromHash(window.location.hash))
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pageId])

  const page = findPage(pageId) ?? PAGES[0]
  const Demo = DEMOS[page.id]
  const activeGroupIndex = Math.max(
    0,
    PAGE_GROUPS.findIndex((group) => group.id === page.group),
  )

  const navigate = (id: PageId) => {
    setPageId(id)
    window.location.hash = `#/${id}`
  }

  return (
    <>
      <a
        className="folio-docs-skip"
        href="#docs-main"
        onClick={(event) => {
          event.preventDefault()
          document.getElementById('docs-main')?.focus()
        }}
      >
        Skip to content
      </a>
      <MastheadBand
        folio="001"
        title="Folio UI Framework"
        logo={<span>folio | Docs</span>}
        sections={PAGE_GROUPS.map((group) => ({
          id: group.id,
          label: group.label,
        }))}
        activeSection={activeGroupIndex}
        onNavigate={(index) => {
          const group = PAGE_GROUPS[index]
          const firstPage = group?.pages[0]
          if (firstPage) navigate(firstPage.id)
        }}
        actionLabel="Themes"
        onAction={() => setThemePanelOpen(true)}
      />

      <div className="folio-docs-shell">
        <aside className="folio-docs-sidebar">
          <p className="folio-docs-sidebar-title">Documentation</p>
          <nav className="folio-docs-nav" aria-label="Documentation pages">
            <div className="folio-docs-nav-groups">
              {PAGE_GROUPS.map((group) => (
                <div key={group.id} className="folio-docs-nav-group">
                  <h2 className="folio-docs-nav-heading">{group.label}</h2>
                  <ul className="folio-docs-nav-list">
                    {group.pages.map((item) => (
                      <li key={item.id}>
                        <a
                          className="folio-docs-nav-link"
                          href={`#/${item.id}`}
                          aria-current={
                            item.id === page.id ? 'page' : undefined
                          }
                          onClick={(event) => {
                            if (
                              event.button !== 0 ||
                              event.metaKey ||
                              event.ctrlKey ||
                              event.shiftKey ||
                              event.altKey
                            ) {
                              return
                            }
                            setPageId(item.id)
                          }}
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>
        </aside>

        <main className="folio-docs-main" id="docs-main" tabIndex={-1}>
          <Spread>
            <Page side="left" className="folio-docs-page">
              <p className="folio-docs-kicker">{pageKicker(page)}</p>
              <h1 className="folio-docs-title">{page.title}</h1>
              <p className="folio-docs-lede">{page.description}</p>
              <Rule variant="strong" />
              <section
                className="folio-docs-demo"
                aria-label={`${page.title} live demo`}
              >
                <Demo />
              </section>
              <BodyColumns>
                <div>
                  <h2 className="folio-docs-section-title">Usage</h2>
                  <pre className="folio-docs-code">
                    <code>{page.snippet}</code>
                  </pre>
                </div>
                <div>
                  <h2 className="folio-docs-section-title">Accessibility</h2>
                  <p className="folio-docs-prose">{page.accessibility}</p>
                </div>
              </BodyColumns>
              <section className="folio-docs-props">
                <h2 className="folio-docs-section-title">Props</h2>
                <div className="folio-data-table-wrap">
                  <table className="folio-data-table">
                    <caption>Props and exports for {page.title}</caption>
                    <thead>
                      <tr>
                        <th scope="col">Name</th>
                        <th scope="col">Type</th>
                        <th scope="col">Default</th>
                        <th scope="col">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {page.props.map((prop) => (
                        <tr key={prop.name}>
                          <td>
                            <code className="folio-docs-inline-code">
                              {prop.name}
                            </code>
                          </td>
                          <td>
                            <code className="folio-docs-inline-code">
                              {prop.type}
                            </code>
                          </td>
                          <td>
                            {prop.defaultValue ? (
                              <code className="folio-docs-inline-code">
                                {prop.defaultValue}
                              </code>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td>{prop.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              <Rule variant="light" />
              <p className="folio-docs-prose">
                Every example imports from{' '}
                <code className="folio-docs-inline-code">
                  @goodmeow-prj/folio-ui-prj
                </code>{' '}
                and uses only Folio components and tokens. Styles come from{' '}
                <code className="folio-docs-inline-code">
                  @goodmeow-prj/folio-ui-prj/styles.css
                </code>{' '}
                with opt-in page rules from{' '}
                <code className="folio-docs-inline-code">
                  @goodmeow-prj/folio-ui-prj/base.css
                </code>
                .
              </p>
            </Page>
          </Spread>
        </main>
      </div>

      <ThemePanel
        open={themePanelOpen}
        onClose={() => setThemePanelOpen(false)}
      />
    </>
  )
}

export function App() {
  return (
    <ThemeProvider>
      <DocsApp />
    </ThemeProvider>
  )
}
