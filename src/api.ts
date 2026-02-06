const getBaseUrl = () => {
  const url = import.meta.env.VITE_GOOGLE_SCRIPT_URL
  if (!url) {
    console.warn('VITE_GOOGLE_SCRIPT_URL chưa cấu hình. Dùng mock.')
    return ''
  }
  return url.replace(/\/$/, '')
}

export type SheetEntry = { name: string; number: number; team?: string }

export type GetResponse =
  | { ok: true; data: SheetEntry[] }
  | { ok: false; error: string }

export type PostResponse =
  | { ok: true; data: SheetEntry[] }
  | { ok: false; error: string }

export async function fetchEntries(): Promise<GetResponse> {
  const base = getBaseUrl()
  if (!base) {
    return { ok: true, data: [] }
  }
  try {
    const res = await fetch(`${base}?action=get`)
    const json = await res.json()
    if (!res.ok) return { ok: false, error: json?.error ?? 'Lỗi tải dữ liệu' }
    return { ok: true, data: json.data ?? [] }
  } catch (e) {
    return { ok: false, error: (e as Error).message }
  }
}

export async function submitEntry(name: string, team: string, number: number): Promise<PostResponse> {
  const base = getBaseUrl()
  if (!base) {
    return { ok: false, error: 'Chưa cấu hình URL Google Sheet' }
  }
  try {
    const res = await fetch(base, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ name: name.trim(), team: team.trim(), number }),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok || json?.ok === false) return { ok: false, error: json?.error ?? 'Gửi thất bại' }
    return { ok: true, data: json.data ?? [] }
  } catch (e) {
    return { ok: false, error: (e as Error).message }
  }
}
