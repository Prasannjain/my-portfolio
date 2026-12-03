import { useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowUpRight,
  Award,
  Boxes,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import {
  adminUid,
  auth,
  firebaseConfigured,
  login,
  logout,
  watchAuth,
  listRecords,
  saveRecord,
  deleteRecord,
  uploadAdminFile,
  type AdminUser,
  type CollectionKey,
  type ContentRecord,
} from './firebaseAdmin'
import { navSections, sections, type FieldSpec } from './contentSchema'
import './admin.css'

const recordTitle = (record: ContentRecord) =>
  String(record.title ?? record.name ?? 'Untitled')

const attachmentUrl = (record: ContentRecord) =>
  String(record.fileUrl ?? record.thumbnailUrl ?? record.imageUrl ?? '')

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Please try again.'

const dateValue = (value: unknown) => {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return (value.toDate() as Date).toLocaleString()
  }

  const date = new Date(String(value ?? ''))
  return Number.isNaN(date.getTime()) ? 'Recently' : date.toLocaleString()
}

const timestampValue = (value: unknown) => {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return (value.toDate() as Date).getTime()
  }

  const time = Date.parse(String(value ?? ''))
  return Number.isFinite(time) ? time : 0
}

export function AdminApp() {
  const [user, setUser] = useState<AdminUser | null>(
    auth?.currentUser
      ? { uid: auth.currentUser.uid, email: auth.currentUser.email }
      : null,
  )
  const [authLoading, setAuthLoading] = useState(firebaseConfigured)
  const [route, setRoute] = useState(window.location.pathname)
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const [content, setContent] = useState<Record<CollectionKey, ContentRecord[]>>({
    profile: [],
    certificates: [],
    projects: [],
    album: [],
    achievements: [],
    skills: [],
    experience: [],
  })
  const [editing, setEditing] = useState<ContentRecord | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState<Record<string, unknown>>({})
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')

  const section = (route.split('/').filter(Boolean)[1] ?? 'dashboard') as
    | CollectionKey
    | 'dashboard'

  const authorized = Boolean(user && adminUid && user.uid === adminUid)

  useEffect(() => {
    const onHistory = () => {
      setRoute(window.location.pathname)
      setEditing(null)
      setFormOpen(false)
    }

    window.addEventListener('popstate', onHistory)
    return () => window.removeEventListener('popstate', onHistory)
  }, [])

  useEffect(() => {
    if (!firebaseConfigured) {
      setAuthLoading(false)
      return
    }

    return watchAuth((next) => {
      setAuthLoading(false)

      if (next && next.uid !== adminUid) {
        setUser(null)
        setError('That Firebase account is not the authorized administrator.')
        void logout()
        return
      }

      setUser(next ? { uid: next.uid, email: next.email ?? '' } : null)
    })
  }, [])

  const refresh = async () => {
    const entries = await Promise.all(
      navSections.map(async (key) => [key, await listRecords(key)] as const),
    )

    setContent(
      Object.fromEntries(entries) as Record<CollectionKey, ContentRecord[]>,
    )
  }

  useEffect(() => {
    if (authorized) {
      void refresh().catch((cause) => setError(errorText(cause)))
    }
  }, [authorized])

  const go = (path: string) => {
    window.history.pushState({}, '', path)
    setRoute(path)
    setMobileNav(false)
    setError('')
    setNotice('')
    setEditing(null)
    setFormOpen(false)
  }

  const beginNew = () => {
    setEditing(null)
    setForm({ published: false, featured: false, technologies: [] })
    setFile(null)
    setPreview('')
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  const beginEdit = (record: ContentRecord) => {
    setEditing(record)
    setForm({
      ...record,
      technologies: Array.isArray(record.technologies)
        ? record.technologies.join('\n')
        : record.technologies ?? '',
      features: Array.isArray(record.features)
        ? record.features.join('\n')
        : record.features ?? '',
    })
    setFile(null)
    setPreview(attachmentUrl(record))
    setError('')
    setNotice('')
    setFormOpen(true)
  }

  const submit = async (publish?: boolean) => {
    if (section === 'dashboard' || !navSections.includes(section)) return

    setBusy(true)
    setError('')
    setNotice('')

    const key = section
    const itemKey = editing?.id ?? crypto.randomUUID()
    let uploadCompleted = false

    try {
      const next = {
        ...form,
        published: publish ? true : Boolean(form.published),
      } as Record<string, unknown>

      if (key === 'projects' && typeof next.technologies === 'string') {
        next.technologies = (next.technologies as string)
          .split(/[\n,]/)
          .map((value) => value.trim())
          .filter(Boolean)
      }

      if (key === 'projects' && typeof next.features === 'string') {
        next.features = (next.features as string)
          .split('\n')
          .map((value) => value.trim())
          .filter(Boolean)
      }

      if (file) {
        setUploading(true)
        const asset = await uploadAdminFile(
          file,
          key,
          itemKey,
          Boolean(next.published),
        )
        uploadCompleted = true
        setUploading(false)

        const urlKey =
          key === 'certificates'
            ? 'fileUrl'
            : key === 'projects'
              ? 'thumbnailUrl'
              : 'imageUrl'

        next[urlKey] = asset.secureUrl ?? asset.url
        next.cloudinaryPublicId = asset.public_id ?? asset.path
        next.cloudinaryAssetId = asset.asset_id ?? null
        next.cloudinaryResourceType =
          asset.resource_type ?? asset.resourceType ?? null
        next.cloudinaryFormat = asset.format ?? null
        next.cloudinaryBytes = asset.bytes ?? null
        next.cloudinaryOriginalFilename =
          asset.originalFilename ?? file.name
        next.fileType = asset.fileType ?? asset.contentType

        // Clear the legacy Storage path when replacing a file.
        next.storagePath = null
      }

      await saveRecord(key, editing?.id ?? null, next)
      await refresh()
      setEditing(null)
      setFile(null)
      setFormOpen(false)

      const replacedExistingFile = Boolean(
        file && (editing?.cloudinaryPublicId || editing?.storagePath),
      )

      setNotice(
        `${publish ? 'Changes saved and published.' : 'Changes saved.'}${
          replacedExistingFile
            ? ' The previous uploaded file was not removed; media deletion needs a server-side endpoint.'
            : ''
        }`,
      )
    } catch (cause) {
      setError(
        `${errorText(cause)}${
          uploadCompleted
            ? ' The file upload succeeded, but the record could not be saved; the uploaded file may remain unlinked in Cloudinary.'
            : ''
        }`,
      )
    } finally {
      setUploading(false)
      setBusy(false)
    }
  }

  const remove = async (record: ContentRecord) => {
    if (
      !window.confirm(
        `Delete “${recordTitle(record)}”? This cannot be undone.`,
      )
    ) {
      return
    }

    setBusy(true)
    setError('')
    setNotice('')

    try {
      await deleteRecord(section as CollectionKey, record.id)
      await refresh()
      setNotice(
        `Item deleted.${
          record.cloudinaryPublicId || record.storagePath
            ? ' Its uploaded file was not removed; media deletion needs a server-side endpoint.'
            : ''
        }`,
      )
    } catch (cause) {
      setError(errorText(cause))
    } finally {
      setBusy(false)
    }
  }

  const doLogin = async (event: FormEvent) => {
    event.preventDefault()
    setLoginBusy(true)
    setError('')

    try {
      await login(loginEmail.trim(), loginPassword)
      setLoginPassword('')
      go('/editor/dashboard')
    } catch (cause) {
      setError(errorText(cause))
    } finally {
      setLoginBusy(false)
    }
  }

  const doLogout = async () => {
    await logout()
    setUser(null)
    setContent({
      profile: [],
      certificates: [],
      projects: [],
      album: [],
      achievements: [],
      skills: [],
      experience: [],
    })
    go('/editor')
  }

  const recent = useMemo(
    () =>
      Object.entries(content)
        .flatMap(([name, rows]) =>
          rows.map((record) => ({
            name,
            label: recordTitle(record),
            updatedAt: record.updatedAt,
          })),
        )
        .sort(
          (a, b) => timestampValue(b.updatedAt) - timestampValue(a.updatedAt),
        )
        .slice(0, 6),
    [content],
  )

  const currentRows = section === 'dashboard' ? [] : content[section] ?? []

  if (authLoading) {
    return (
      <div className="admin-login-screen">
        <div className="admin-login-card">
          <span className="admin-mark">
            PBJ<sup>®</sup>
          </span>
          <p>Restoring your secure session…</p>
        </div>
      </div>
    )
  }

  if (!authorized) {
    return (
      <div className="admin-login-screen">
        <div className="admin-login-card">
          <a className="admin-mark" href="/">
            PBJ<sup>®</sup>
          </a>
          <span className="admin-eyebrow">PRIVATE ADMIN PORTAL</span>
          <h1>Welcome back.</h1>
          <p>Sign in with your Firebase administrator account.</p>

          {!firebaseConfigured && (
            <div className="admin-config-box">
              <strong>Connect Firebase to enable login</strong>
              <span>
                Set the web configuration and your administrator UID in{' '}
                <code>.env.local</code>. See <code>ADMIN_SETUP.md</code>.
              </span>
            </div>
          )}

          {error && (
            <div className="admin-alert error" role="alert">
              {error}
            </div>
          )}

          <form className="admin-login-form" onSubmit={doLogin}>
            <label>
              Email
              <input
                type="email"
                autoComplete="username"
                required
                value={loginEmail}
                onChange={(event: { target: { value: string } }) =>
                  setLoginEmail(event.target.value)
                }
              />
            </label>

            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={loginPassword}
                onChange={(event: { target: { value: string } }) =>
                  setLoginPassword(event.target.value)
                }
              />
            </label>

            <button
              type="submit"
              disabled={!firebaseConfigured || loginBusy}
            >
              {loginBusy ? 'Signing in…' : 'Sign in securely'}
            </button>
          </form>

          <a className="admin-return" href="/">
            ← Return to the portfolio
          </a>
        </div>
      </div>
    )
  }

  const pageTitle =
    section === 'dashboard'
      ? 'Overview'
      : sections[section]?.title ?? 'Overview'

  return (
    <div className="admin-app">
      <aside className={`admin-sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="admin-sidebar-head">
          <a className="admin-mark" href="/">
            PBJ<sup>®</sup>
          </a>
          <button
            className="admin-mobile-close"
            onClick={() => setMobileNav(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <div className="admin-side-label">PORTFOLIO ADMIN</div>

        <nav className="admin-nav">
          <button
            className={section === 'dashboard' ? 'active' : ''}
            onClick={() => go('/editor/dashboard')}
          >
            <LayoutDashboard />
            <span>Overview</span>
          </button>

          {navSections.map((name) => {
            const Icon = sections[name].icon

            return (
              <button
                key={name}
                className={section === name ? 'active' : ''}
                onClick={() => go(`/editor/${name}`)}
              >
                <Icon />
                <span>{sections[name].title}</span>
                <small>{content[name].length}</small>
              </button>
            )
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" rel="noreferrer">
            View public portfolio <ArrowUpRight />
          </a>

          <div className="admin-user">
            <span className="admin-avatar">
              {user?.email?.[0]?.toUpperCase() ?? 'A'}
            </span>
            <span>
              <strong>{user?.email}</strong>
              <small>Authorized administrator</small>
            </span>
          </div>

          <button className="admin-logout" onClick={doLogout}>
            <LogOut /> Sign out
          </button>
        </div>
      </aside>

      {mobileNav && (
        <button
          className="admin-nav-scrim"
          aria-label="Close menu"
          onClick={() => setMobileNav(false)}
        />
      )}

      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="admin-mobile-menu"
            onClick={() => setMobileNav(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>
          <div>
            <span className="admin-eyebrow">YOUR CONTENT WORKSPACE</span>
            <h1>{pageTitle}</h1>
          </div>
          <span className="admin-security">
            <ShieldCheck /> Authenticated
          </span>
        </header>

        {error && (
          <div className="admin-alert error" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="admin-alert success" role="status">
            <Check size={16} />
            {notice}
          </div>
        )}

        {section === 'dashboard' ? (
          <div className="admin-content">
            <section className="admin-welcome">
              <div>
                <span className="admin-eyebrow">CONTENT AT A GLANCE</span>
                <h2>Everything in one place.</h2>
                <p>
                  Manage portfolio content without touching your public site
                  files.
                </p>
              </div>
              <button
                onClick={() =>
                  window.open('/', '_blank', 'noopener,noreferrer')
                }
              >
                Open portfolio <ArrowUpRight />
              </button>
            </section>

            <div className="admin-stat-grid">
              {navSections.map((name) => {
                const Icon = sections[name].icon
                const rows = content[name]

                return (
                  <article className="admin-stat" key={name}>
                    <span>
                      <Icon />
                      {sections[name].title}
                    </span>
                    <strong>{rows.length}</strong>
                    <small>
                      {rows.filter((item) => item.published).length} published ·{' '}
                      {rows.filter((item) => !item.published).length} drafts
                    </small>
                  </article>
                )
              })}
            </div>

            <div className="admin-dashboard-grid">
              <section className="admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <span className="admin-eyebrow">RECENT ACTIVITY</span>
                    <h3>Recently updated</h3>
                  </div>
                  <Activity />
                </div>

                {recent.length ? (
                  <div className="admin-activity-list">
                    {recent.map((item, index) => (
                      <div key={`${item.name}-${item.label}-${index}`}>
                        <i />
                        <span>
                          <strong>{item.label}</strong>
                          <small>
                            {sections[item.name as CollectionKey]?.title} ·{' '}
                            {dateValue(item.updatedAt)}
                          </small>
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="admin-empty-note">
                    No content yet. Choose a section to add your first item.
                  </p>
                )}
              </section>

              <section className="admin-panel admin-shortcuts">
                <span className="admin-eyebrow">QUICK ACTIONS</span>
                <h3>What would you like to update?</h3>

                {navSections.map((name) => {
                  const Icon = sections[name].icon

                  return (
                    <button
                      key={name}
                      onClick={() => go(`/editor/${name}`)}
                    >
                      <Icon />
                      <span>
                        Add or edit {sections[name].title.toLowerCase()}
                      </span>
                      <ChevronRight />
                    </button>
                  )
                })}
              </section>
            </div>
          </div>
        ) : navSections.includes(section) ? (
          <div className="admin-content">
            {formOpen ? (
              <ContentForm
                title={`${editing ? 'Edit' : 'Add'} ${sections[
                  section
                ].singular.toLowerCase()}`}
                fields={sections[section].fields}
                form={form}
                file={file}
                setFile={setFile}
                preview={preview}
                setPreview={setPreview}
                setForm={setForm}
                busy={busy}
                uploading={uploading}
                onCancel={() => {
                  setFormOpen(false)
                  setEditing(null)
                  setFile(null)
                  setPreview('')
                }}
                onSave={submit}
              />
            ) : (
              <>
                <div className="admin-list-head">
                  <p>
                    Manage your {sections[section].title.toLowerCase()} and
                    control what is public.
                  </p>
                  <button onClick={beginNew}>
                    <Plus /> Add {sections[section].singular}
                  </button>
                </div>

                {currentRows.length ? (
                  <div className="admin-record-grid">
                    {currentRows.map((record) => (
                      <article className="admin-record-card" key={record.id}>
                        {attachmentUrl(record) && (
                          <AssetPreview
                            url={attachmentUrl(record)}
                            fileType={String(record.fileType ?? '')}
                          />
                        )}

                        <div className="admin-record-body">
                          <span
                            className={`admin-status ${
                              record.published ? 'published' : 'draft'
                            }`}
                          >
                            {record.published ? 'PUBLISHED' : 'DRAFT'}
                          </span>
                          <h2>{recordTitle(record)}</h2>
                          <p>
                            {String(
                              record.description ??
                                record.organization ??
                                record.category ??
                                '',
                            )}
                          </p>

                          {record.updatedAt && (
                            <small>Updated {dateValue(record.updatedAt)}</small>
                          )}

                          <div className="admin-record-actions">
                            <button onClick={() => beginEdit(record)}>
                              Edit
                            </button>
                            <button
                              className="danger"
                              disabled={busy}
                              onClick={() => void remove(record)}
                            >
                              <Trash2 /> Delete
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="admin-empty">
                    <span>
                      {(() => {
                        const Icon = sections[section].icon
                        return <Icon />
                      })()}
                    </span>
                    <h2>No {sections[section].title.toLowerCase()} yet</h2>
                    <p>
                      Add your first item to start managing this section.
                    </p>
                    <button onClick={beginNew}>
                      <Plus /> Add {sections[section].singular}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="admin-content">
            <p>Choose a section from the sidebar.</p>
          </div>
        )}
      </main>
    </div>
  )
}

function ContentForm({
  title,
  fields,
  form,
  file,
  setFile,
  preview,
  setPreview,
  setForm,
  busy,
  uploading,
  onCancel,
  onSave,
}: {
  title: string
  fields: FieldSpec[]
  form: Record<string, unknown>
  file: File | null
  setFile: (file: File | null) => void
  preview: string
  setPreview: (url: string) => void
  setForm: (record: Record<string, unknown>) => void
  busy: boolean
  uploading: boolean
  onCancel: () => void
  onSave: (publish?: boolean) => void
}) {
  const fieldValue = (key: string) => {
    const value = form[key]
    return Array.isArray(value)
      ? value.map((item) => String(item)).join('\n')
      : String(value ?? '')
  }

  return (
    <section className="admin-form-card">
      <div className="admin-form-heading">
        <span className="admin-eyebrow">CONTENT DETAILS</span>
        <h2>{title}</h2>
        <p>Save as a draft or publish it to your content database.</p>
      </div>

      <form
        onSubmit={(event: FormEvent) => {
          event.preventDefault()
          onSave()
        }}
      >
        <div className="admin-form-grid">
          {fields.map((field) =>
            field.type === 'checkbox' ? (
              <label className="admin-checkbox" key={field.key}>
                <input
                  type="checkbox"
                  checked={Boolean(form[field.key])}
                  onChange={(event: { target: { checked: boolean } }) =>
                    setForm({
                      ...form,
                      [field.key]: event.target.checked,
                    })
                  }
                />
                {field.label}
              </label>
            ) : field.type === 'file' ? (
              <label
                className={`admin-field ${field.wide ? 'wide' : ''}`}
                key={field.key}
              >
                <span>{field.label}</span>
                <span className="admin-upload">
                  <Upload />
                  <strong>{file?.name ?? 'Choose a file'}</strong>
                  <small>
                    {field.hint ?? 'JPG, PNG, WebP · 10 MB max'}
                  </small>
                  <input
                    type="file"
                    accept={field.accept}
                    onChange={(
                      event: { target: { files?: FileList | null } },
                    ) => {
                      const value = event.target.files?.[0]
                      if (value) {
                        setFile(value)
                        setPreview(URL.createObjectURL(value))
                      }
                    }}
                  />
                </span>

                {preview && (
                  <AssetPreview
                    url={preview}
                    fileType={file?.type ?? String(form.fileType ?? '')}
                  />
                )}
              </label>
            ) : (
              <label
                className={`admin-field ${field.wide ? 'wide' : ''}`}
                key={field.key}
              >
                <span>{field.label}</span>
                {field.type === 'textarea' ? (
                  <textarea
                    required={field.required}
                    rows={4}
                    value={fieldValue(field.key)}
                    placeholder={field.hint}
                    onChange={(event: { target: { value: string } }) =>
                      setForm({
                        ...form,
                        [field.key]: event.target.value,
                      })
                    }
                  />
                ) : (
                  <input
                    required={field.required}
                    type={field.type ?? 'text'}
                    value={String(form[field.key] ?? '')}
                    onChange={(event: { target: { value: string } }) =>
                      setForm({
                        ...form,
                        [field.key]: event.target.value,
                      })
                    }
                  />
                )}
              </label>
            ),
          )}
        </div>

        <div className="admin-form-actions">
          <button
            type="button"
            className="secondary"
            onClick={onCancel}
            disabled={busy}
          >
            Cancel
          </button>
          <button type="submit" className="secondary" disabled={busy}>
            <Save />
            {uploading ? 'Uploading…' : busy ? 'Saving…' : 'Save draft'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSave(true)}
          >
            <Check />
            {uploading ? 'Uploading…' : busy ? 'Publishing…' : 'Save & publish'}
          </button>
        </div>
      </form>
    </section>
  )
}

function AssetPreview({
  url,
  fileType,
}: {
  url: string
  fileType: string
}) {
  return (
    <div className="admin-asset-preview">
      {fileType === 'application/pdf' || url.toLowerCase().includes('.pdf') ? (
        <a href={url} target="_blank" rel="noreferrer">
          Preview or download PDF ↗
        </a>
      ) : (
        <img src={url} alt="Uploaded portfolio content preview" />
      )}
    </div>
  )
}
