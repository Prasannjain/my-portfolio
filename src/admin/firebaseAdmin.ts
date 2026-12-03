import { getApp, getApps, initializeApp } from 'firebase/app'
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  query,
  where,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
}

export const adminUid = import.meta.env.VITE_FIREBASE_ADMIN_UID ?? ''
export const firebaseConfigured =
  Boolean(adminUid) && Object.values(config).every(Boolean)

const app = firebaseConfigured
  ? getApps().length
    ? getApp()
    : initializeApp(config)
  : null

export const auth = app ? getAuth(app) : null
const db = app ? getFirestore(app) : null

export type CollectionKey =
  | 'certificates'
  | 'projects'
  | 'achievements'
  | 'skills'
  | 'profile'
  | 'album'
  | 'experience'

export type ContentRecord = {
  id: string
  title?: string
  name?: string
  description?: string
  published?: boolean
  updatedAt?: unknown
  [key: string]: unknown
}

export type AdminUser = Pick<User, 'uid' | 'email'>

const timestampMillis = (value: unknown) => {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof value.toDate === 'function'
  ) {
    return (value.toDate() as Date).getTime()
  }

  const parsed = Date.parse(String(value ?? ''))
  return Number.isFinite(parsed) ? parsed : 0
}

export const watchAuth = (callback: (user: User | null) => void) =>
  auth ? onAuthStateChanged(auth, callback) : () => undefined

export async function login(email: string, password: string) {
  if (!auth || !firebaseConfigured) {
    throw new Error(
      'Add your Firebase settings to .env.local before logging in.',
    )
  }

  const credential = await signInWithEmailAndPassword(auth, email, password)

  if (credential.user.uid !== adminUid) {
    await signOut(auth)
    throw new Error('This account is not authorized to manage this portfolio.')
  }

  return credential.user
}

export async function logout() {
  if (auth) await signOut(auth)
}

function firestore() {
  if (!db) {
    throw new Error('Firebase is not configured. See ADMIN_SETUP.md.')
  }

  return db
}

export async function listRecords(
  name: CollectionKey,
): Promise<ContentRecord[]> {
  const snapshot = await getDocs(collection(firestore(), name))

  return snapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }) as ContentRecord)
    .sort(
      (a, b) => timestampMillis(b.updatedAt) - timestampMillis(a.updatedAt),
    )
}

export async function listPublishedProjects(): Promise<ContentRecord[]> {
  if (!db) return []

  const snapshot = await getDocs(
    query(collection(db, 'projects'), where('published', '==', true)),
  )

  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as ContentRecord,
  )
}

export async function listPublishedCertificates(): Promise<ContentRecord[]> {
  if (!db) return []

  const snapshot = await getDocs(
    query(collection(db, 'certificates'), where('published', '==', true)),
  )

  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as ContentRecord,
  )
}

export async function listPublishedProfile(): Promise<ContentRecord[]> {
  if (!db) return []

  const snapshot = await getDocs(
    query(collection(db, 'profile'), where('published', '==', true)),
  )

  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as ContentRecord,
  )
}

export async function listPublishedAlbum(): Promise<ContentRecord[]> {
  if (!db) return []

  const snapshot = await getDocs(
    query(collection(db, 'album'), where('published', '==', true)),
  )

  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as ContentRecord,
  )
}

export async function listPublishedExperience(): Promise<ContentRecord[]> {
  if (!db) return []

  const snapshot = await getDocs(
    query(collection(db, 'experience'), where('published', '==', true)),
  )

  return snapshot.docs.map(
    (item) => ({ id: item.id, ...item.data() }) as ContentRecord,
  )
}

export async function saveRecord(
  name: CollectionKey,
  id: string | null,
  data: Record<string, unknown>,
) {
  const clean = { ...data, updatedAt: serverTimestamp() }

  if (id) {
    await updateDoc(doc(firestore(), name, id), clean)
  } else {
    await addDoc(collection(firestore(), name), {
      ...clean,
      createdAt: serverTimestamp(),
    })
  }
}

export async function deleteRecord(name: CollectionKey, id: string) {
  await deleteDoc(doc(firestore(), name, id))
}

export async function uploadAdminFile(
  file: File,
  name: CollectionKey,
  itemId: string,
  published: boolean,
) {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim()

  if (!cloudName) {
    throw new Error(
      'Set VITE_CLOUDINARY_CLOUD_NAME before uploading files.',
    )
  }

  const allowedTypes = new Set([
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
  ])
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  const allowedExtensions = new Set(['pdf', 'jpg', 'jpeg', 'png', 'webp'])

  if (
    !allowedTypes.has(file.type) &&
    !(file.type === '' && allowedExtensions.has(extension))
  ) {
    throw new Error('Use a PDF, JPG, JPEG, PNG, or WebP file.')
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Files must be 10 MB or smaller.')
  }

  const form = new FormData()
  form.append('file', file)
  form.append('upload_preset', 'portfolio_certificates')
  form.append('folder', `admin/${name}/${itemId}`)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/auto/upload`,
    {
      method: 'POST',
      body: form,
    },
  )

  const result = (await response.json()) as {
    secure_url?: string
    public_id?: string
    asset_id?: string
    resource_type?: string
    format?: string
    bytes?: number
    original_filename?: string
    error?: { message?: string }
  }

  if (!response.ok) {
    throw new Error(
      result.error?.message ??
        `Cloudinary upload failed (${response.status}).`,
    )
  }

  if (!result.secure_url || !result.public_id) {
    throw new Error(
      'Cloudinary did not return the uploaded file URL and public ID.',
    )
  }

  const contentType =
    file.type ||
    (extension === 'pdf'
      ? 'application/pdf'
      : `image/${
          extension === 'jpg' || extension === 'jpeg' ? 'jpeg' : extension
        }`)

  // `path` remains available for existing callers and contains Cloudinary's public_id.
  return {
    path: result.public_id,
    url: result.secure_url,
    secureUrl: result.secure_url,
    public_id: result.public_id,
    asset_id: result.asset_id,
    resourceType: result.resource_type,
    resource_type: result.resource_type,
    format: result.format,
    bytes: result.bytes,
    originalFilename: result.original_filename,
    contentType,
    fileType: contentType,
    published,
  }
}

export async function setAdminFilePublished(
  path: string,
  published: boolean,
) {
  // Cloudinary does not support Firebase-style custom metadata updates.
  // Firestore's `published` field continues to control content listing visibility.
  void path
  void published
}

export async function deleteAdminFile(path: string) {
  // Cloudinary deletion requires a signed Admin API request. Keep the API secret
  // server-side and replace this with a call to an authenticated server endpoint.
  void path
  throw new Error(
    'Cloudinary deletion requires an authenticated server-side endpoint.',
  )
}
