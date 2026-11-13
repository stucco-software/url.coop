import rdfkv from 'rdf-kv.js'
import { clientSession } from "$lib/session.svelte.js"

const PREFIXES = `
  PREFIX sid: <https://solidid.stucco.software/vocabulary#>
  PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
  PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
  PREFIX foaf: <http://xmlns.com/foaf/0.1/>
  PREFIX vcard: <http://www.w3.org/2006/vcard/ns#>
`

// rdf-kv.js writes values into "…" literals as they are. Escape what would
// end or break the literal.
const escapeLiteral = (value) => typeof value !== 'string' ? value : value
  .replace(/\\/g, '\\\\')
  .replace(/"/g, '\\"')
  .replace(/\n/g, '\\n')
  .replace(/\r/g, '\\r')

const escaped = (formData) => {
  const out = new FormData()
  for (const [key, value] of formData) out.append(key, escapeLiteral(value))
  return out
}

/**
 * Apply a form to the profile in one PATCH. The replace is a
 * `DELETE … WHERE` and the new triples an `INSERT DATA`: a single
 * `delete … insert … where { ?s ?p ?o }` matches nothing on a new member's
 * empty profile and saves nothing. brolly applies the two operations
 * together or not at all.
 * @returns {Promise<Response>}
 */
export const patchProfile = ({subject, formData, fetch: f}) => {
  const update = rdfkv(subject, escaped(formData))
  const operations = []
  if (update.delete.trim()) operations.push(`DELETE { ${update.delete} } WHERE { ${update.delete} }`)
  operations.push(`INSERT DATA { ${update.insert} }`)
  return f(subject, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/sparql-update"
    },
    body: `${PREFIXES}${operations.join(' ;\n')}`
  })
}

export const update = ({subject, formData}) =>
  patchProfile({subject, formData, fetch: clientSession.data.fetch})
