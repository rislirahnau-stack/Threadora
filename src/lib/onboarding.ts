import { supabase } from './supabase'

export type Profile = {
  id: string
  phone: string | null
  email: string | null
  full_name: string | null
  photo_url: string | null
  first_task: string | null
  categories: string[]
  role: string
  area: string | null
  status: 'draft' | 'submitted' | 'approved' | 'rejected'
  submitted_at: string | null
  approved_at: string | null
}

const db = () => {
  if (!supabase) throw new Error('Supabase is not set up')
  return supabase
}

/** Turns Supabase errors into short messages for sales staff. */
export function friendly(e: unknown): string {
  const m = (e as { message?: string })?.message?.toLowerCase() ?? ''
  if (m.includes('expired')) return 'That code has expired. Get a new code to try again.'
  if (m.includes('invalid') || m.includes('token')) return 'That code is wrong. Check the email and try again.'
  if (m.includes('rate') || m.includes('too many') || m.includes('seconds')) return 'An email was sent just now. Open that email and tap Log In, or wait a few minutes and try again.'
  if (m.includes('fetch') || m.includes('network')) return 'No internet. Check your connection and try again.'
  return 'Something went wrong. Try again.'
}

/* ---------------- Auth ---------------- */

/** Emails a login link (and a 6-digit code if the email template has {{ .Token }}). */
export async function sendOtp(email: string) {
  const { error } = await db().auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: window.location.origin } })
  if (error) throw error
}

export async function verifyOtp(email: string, token: string) {
  const { data, error } = await db().auth.verifyOtp({ email, token, type: 'email' })
  if (error) throw error
  return data.user
}

export async function signOut() {
  await db().auth.signOut()
}

export async function currentUserId() {
  const { data } = await db().auth.getSession()
  return data.session?.user.id ?? null
}

/* ---------------- Profile ---------------- */

export async function loadProfile(): Promise<Profile | null> {
  const id = await currentUserId()
  if (!id) return null
  const { data, error } = await db().from('profiles').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data as Profile | null
}

export type DraftPatch = Partial<Pick<Profile, 'full_name' | 'photo_url' | 'first_task' | 'categories' | 'phone' | 'email'>>

/** Saves onboarding answers as they go (status stays "draft"). */
export async function saveProfile(patch: DraftPatch) {
  const id = await currentUserId()
  if (!id) throw new Error('Not signed in')
  const { error } = await db().from('profiles').upsert({ id, ...patch })
  if (error) throw error
}

/** Uploads a profile photo (data URL from the file picker) and returns its public URL. */
export async function uploadPhoto(dataUrl: string): Promise<string> {
  const id = await currentUserId()
  if (!id) throw new Error('Not signed in')
  const blob = await (await fetch(dataUrl)).blob()
  const ext = blob.type.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg'
  const path = `${id}/avatar-${Date.now()}.${ext}`
  const { error } = await db().storage.from('avatars').upload(path, blob, { contentType: blob.type, upsert: true })
  if (error) throw error
  return db().storage.from('avatars').getPublicUrl(path).data.publicUrl
}

/** Final step: sends everything to the office for approval. */
export async function submitForReview(patch: DraftPatch) {
  await saveProfile({ ...patch })
  const id = (await currentUserId())!
  const { data, error } = await db()
    .from('profiles')
    .update({ status: 'submitted', submitted_at: new Date().toISOString() })
    .eq('id', id)
    .select('*')
    .single()
  if (error) throw error
  return data as Profile
}
