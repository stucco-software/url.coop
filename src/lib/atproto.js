import { error } from '@sveltejs/kit'

// Bluesky's public AppView: serves app.bsky.actor.getProfile without auth,
// resolving handles and DIDs alike.
const APPVIEW = 'https://public.api.bsky.app'

const FETCH_TIMEOUT_MS = 8000
const CACHE_TTL_MS = 60000
const cache = new Map()

const HANDLE = /^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]([a-z0-9-]{0,61}[a-z0-9])?$/
const DID = /^did:(plc:[a-z2-7]{24}|web:[a-z0-9.-]+)$/

// Accepts a handle ("alice.bsky.social", "@alice.bsky.social") or a DID.
export const parseActor = (raw) => {
  const actor = raw.trim().replace(/^@/, '').toLowerCase()
  if (actor.length > 253) throw error(400, 'Actor too long')
  if (!HANDLE.test(actor) && !DID.test(actor)) throw error(400, 'Not an atproto handle or DID')
  return actor
}

// Accounts can ask not to be shown to logged-out viewers; Bluesky's own
// web client honours this, and so do we.
const hidesFromLoggedOut = (profile) =>
  (profile.labels ?? []).some(label =>
    label.val === '!no-unauthenticated' && label.src === profile.did && !label.neg
  )

// only render web links; a record could carry any URI scheme (javascript:, at:...)
const webUrl = (value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url : null
  } catch {
    return null
  }
}

const HIDDEN_LINK_LABELS = new Set(['!hide', '!takedown', '!warn'])
const isHidden = (link) =>
  (link.labels ?? []).some(label => HIDDEN_LINK_LABELS.has(label.val) && !label.neg)

const normalize = (profile) => {
  const links = []

  // the account's own profile links (app.bsky.actor.link records)
  for (const link of profile.links ?? []) {
    const url = webUrl(link.url)
    if (!url || isHidden(link)) continue
    links.push({
      label: link.title || url.host,
      href: url.href,
      icon: webUrl(link.icon)?.protocol === 'https:' ? link.icon : null,
      handle: null,
      linkType: 'Website',
      mbox: null
    })
  }

  const website = webUrl(profile.website)
  if (website && !links.some(link => link.href === website.href)) {
    links.push({ label: website.host, href: website.href, icon: null, handle: null, linkType: 'Website', mbox: null })
  }

  links.push({
    label: profile.displayName || profile.handle,
    href: null,
    handle: profile.handle,
    linkType: 'Bluesky',
    mbox: null
  })

  return {
    webId: profile.did,
    idLabel: `@${profile.handle}`,
    idHref: `https://bsky.app/profile/${profile.did}`,
    displayName: profile.displayName || profile.handle,
    introduction: profile.description || null,
    image: profile.avatar || null,
    links
  }
}

const readAtprotoProfileUncached = async (actor, f) => {
  let res
  try {
    res = await f(`${APPVIEW}/xrpc/app.bsky.actor.getProfile?actor=${encodeURIComponent(actor)}`, {
      headers: { accept: 'application/json' },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
    })
  } catch {
    throw error(502, 'Bluesky AppView unreachable')
  }

  let body
  try {
    body = await res.json()
  } catch {
    throw error(502, 'Could not read atproto profile')
  }

  // the AppView answers unknown actors with 400 InvalidRequest
  if (res.status === 400 && /not found/i.test(body?.message ?? '')) throw error(404, 'Profile not found')
  if (!res.ok) throw error(502, `Bluesky AppView returned ${res.status}`)
  if (hidesFromLoggedOut(body)) throw error(404, 'This account is only visible to logged-in Bluesky users')

  return normalize(body)
}

export const readAtprotoProfile = ({ actor, f = fetch }) => {
  const hit = cache.get(actor)
  if (hit && hit.expires > Date.now()) return hit.promise

  const promise = readAtprotoProfileUncached(actor, f).catch(err => {
    cache.delete(actor)
    throw err
  })
  cache.set(actor, { promise, expires: Date.now() + CACHE_TTL_MS })
  return promise
}
