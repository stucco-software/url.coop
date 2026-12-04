import { parseActor, readAtprotoProfile } from '$lib/atproto'
import { qrify } from '$lib/qr'

export const load = async ({ fetch, params }) => {
  const actor = parseActor(params.actor)
  const here = `https://url.coop/at/${actor}`
  const qr = await qrify(here)

  const profile = await readAtprotoProfile({ actor, f: fetch })

  return {
    actor,
    webId: profile.webId,
    profile,
    here,
    qr
  }
}
