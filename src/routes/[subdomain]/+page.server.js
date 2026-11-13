import { readProfile } from '$lib/profile'
import { qrify } from '$lib/qr'

// The brolly-server instance that holds Stucco profiles.
const PROFILE_HOST = 'id.stucco.software'

export const load = async ({ fetch, params }) => {
  let webid = `https://${params.subdomain}.${PROFILE_HOST}/profile#me`
  let here = `https://url.coop/${params.subdomain}`
  let qr = await qrify(here)

  const profile = await readProfile({ webid, f: fetch })

  return {
    subdomain: params.subdomain,
    webId: webid,
    profile,
    here,
    qr
  }
}
