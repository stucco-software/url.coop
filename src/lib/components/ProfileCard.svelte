<script>
  let { profile, qr } = $props()
  const prop = (key) => profile[key] ? profile[key] : null

  const imageUrl = $derived(
    profile?.image
    || 'https://stucco.software/favicon.png'
  )

  const urlifyMastodon = (handle) => {
    const arr = handle.split('@')
    return `https://${arr[2]}/@${arr[1]}`
  }

  const urlifyBluesky = (handle) => {
    return `https://bsky.app/profile/${handle.replace('@', '')}`
  }

  // readers may name the identity themselves (an atproto handle for a DID);
  // otherwise show the WebID's host
  const idLabel = $derived.by(() => {
    if (profile.idLabel) return profile.idLabel
    try { return new URL(profile.webId).host } catch { return profile.webId }
  })
  const idHref = $derived(profile.idHref || profile.webId)

  const links = profile.links.filter(l => l.linkType === 'Website' || l.linkType === 'Custom')

  const socials = profile.links.filter(l => l.linkType !== 'Website' &&  l.linkType !== 'Custom')


  function faviconURL(pageUrl) {
    return `https://www.google.com/s2/favicons?domain=${new URL(pageUrl).hostname}&sz=48`;
  }
</script>

<svelte:head>
  <title>{prop('displayName')} @ url.coop</title>
  <meta name="description" content={prop('introduction')}>
</svelte:head>

<div class="bg">
  <div class="card">
    <figure>
      <img
        alt="Profile Image for {prop('displayName')}"
        src={imageUrl}>
    </figure>

   <header>
      <h1>{prop('displayName')}</h1>
      <p class="webid">
        <a href={idHref}>{idLabel}</a>
      </p>
      {#if prop('introduction')}
        <p class="description">
          {prop('introduction')}
        </p>
      {/if}

    </header>

    {#each links as link}
      <a class="panel-link" href="{link.href}">
        <div class="panel">
          <figure class="icon">
            <img src="{link.icon || faviconURL(link.href)}" alt="">
          </figure>
          <div class="label-zone">
            <span class="label">
              {link.label}
            </span>
            <span class="href">
              {link.href.split('//')[1]}
            </span>
          </div>

        </div>
      </a>
    {/each}

    {#each socials as link}
      {#if link.linkType === 'Email'}
        <a
          class="panel-link"
          href="mailto:{link.mbox}">
          <div class="panel">
            <figure class="icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-envelope" viewBox="0 0 16 16">
                <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z"/>
              </svg>
            </figure>
            <div class="label-zone">
              <span class="label">
                {link.label}
              </span>
              <span class="href">
                {link.mbox}
              </span>
            </div>
          </div>
        </a>
      {/if}

      {#if link.linkType === 'Mastodon'}
        <a
          class="panel-link"
          href="{urlifyMastodon(link.handle)}">
          <div class="panel">
            <figure class="icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-mastodon" viewBox="0 0 16 16">
                    <path d="M11.19 12.195c2.016-.24 3.77-1.475 3.99-2.603.348-1.778.32-4.339.32-4.339 0-3.47-2.286-4.488-2.286-4.488C12.062.238 10.083.017 8.027 0h-.05C5.92.017 3.942.238 2.79.765c0 0-2.285 1.017-2.285 4.488l-.002.662c-.004.64-.007 1.35.011 2.091.083 3.394.626 6.74 3.78 7.57 1.454.383 2.703.463 3.709.408 1.823-.1 2.847-.647 2.847-.647l-.06-1.317s-1.303.41-2.767.36c-1.45-.05-2.98-.156-3.215-1.928a4 4 0 0 1-.033-.496s1.424.346 3.228.428c1.103.05 2.137-.064 3.188-.189zm1.613-2.47H11.13v-4.08c0-.859-.364-1.295-1.091-1.295-.804 0-1.207.517-1.207 1.541v2.233H7.168V5.89c0-1.024-.403-1.541-1.207-1.541-.727 0-1.091.436-1.091 1.296v4.079H3.197V5.522q0-1.288.66-2.046c.456-.505 1.052-.764 1.793-.764.856 0 1.504.328 1.933.983L8 4.39l.417-.695c.429-.655 1.077-.983 1.934-.983.74 0 1.336.259 1.791.764q.662.757.661 2.046z"/>
                  </svg>
            </figure>
            <div class="label-zone">
              <span class="label">
                {link.label}
              </span>
              <span class="href">
                {link.handle}
              </span>
            </div>
          </div>
        </a>
      {/if}

      {#if link.linkType === 'Bluesky'}
        <a
          class="panel-link"
          href="{urlifyBluesky(link.handle)}">
          <div class="panel">
            <figure class="icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-bluesky" viewBox="0 0 16 16">
                <path d="M3.468 1.948C5.303 3.325 7.276 6.118 8 7.616c.725-1.498 2.698-4.29 4.532-5.668C13.855.955 16 .186 16 2.632c0 .489-.28 4.105-.444 4.692-.572 2.04-2.653 2.561-4.504 2.246 3.236.551 4.06 2.375 2.281 4.2-3.376 3.464-4.852-.87-5.23-1.98-.07-.204-.103-.3-.103-.218 0-.081-.033.014-.102.218-.379 1.11-1.855 5.444-5.231 1.98-1.778-1.825-.955-3.65 2.28-4.2-1.85.315-3.932-.205-4.503-2.246C.28 6.737 0 3.12 0 2.632 0 .186 2.145.955 3.468 1.948"/>
              </svg>
            </figure>
            <div class="label-zone">
              <span class="label">
                {link.label}
              </span>
              <span class="href">
                {link.handle}
              </span>
            </div>
          </div>
        </a>
      {/if}
    {/each}

    <footer>
      <img src={qr} alt="QR code linking to this page">
      <a href="https://url.coop">url.coop</a>
    </footer>
  </div>




</div>

<style>
 .bg {
    position: fixed;
    display: grid;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: var(--dark-gray);
    padding: var(--lead-1);
    overflow-y: scroll;
  }

  .card {
    border: 1px solid var(--txt-color);
    background-color: var(--white);
    max-width: 22rem;
    margin: auto;
    margin-block-start: var(--lead-2);
    padding: var(--lead-1);
    border-radius: var(--lead-quarter);
    box-shadow: rgba(0, 0, 0, 0.56) 0px 22px 70px 4px;
  }

  figure {
    width: 7rem;
    aspect-ratio: 1;
    /*margin: auto;*/
    margin-block-end: var(--lead-1);
    border: 1px solid black;
    border-radius: 100%;
    overflow: clip;
  }

  figure img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  h1 {
    font-family: var(--sans-stack);
    font-size: var(--txt-1);
    margin: 0;
  }

  .webid {
    font-family: var(--mono-stack, monospace);
    font-size: var(--txt--1);
    margin-block-end: var(--lead-half);
  }
  .webid a {
    color: var(--dark-gray);
  }

  .description {
    font-family: var(--sans-stack);
    font-size: var(--txt-0);
    line-height: 1.45;
  }

  .icon-link:hover {
    outline: none;
    background: none;
  }


  .button-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    /*font-size: var(--label);
    font-weight: var(--weight-medium);
    line-height: var(--lead-none);*/
    /*letter-spacing: 0.01em;*/
    padding: 0.125rem 0.5rem;
    /*padding: var(--btn-padding-block) var(--btn-padding-inline);*/
    border-radius: 0.25rem;
    border: 1px solid black;
    text-decoration: none;
    cursor: pointer;
    background: var(--primary);
    color: var(--primary-fg);
    outline: none;
  }

  .panel-link {
    text-decoration: none;
    color: var(--txt-color);
  }
  .panel {
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
    display: flex;
    margin: 0;
    gap: var(--lead-half);
    margin-block-end: var(--lead-1);
    background-color: var(--off-white);
    border: 2px solid var(--light-gray);
    border-radius: 0.25rem;
  }
  .label-zone {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  span.label {
    line-height: 1.35;
    font-family: var(--sans-stack);
    font-weight: 400;
    display: block;
    padding-inline-end: var(--lead-quarter);
  }
  span.href {
    line-height: 1.35;
    display: block;
    padding-inline-end: var(--lead-quarter);
    font-size: var(--txt--2);
    font-family: var(--mono-stack);
    color: var(--dark-gray);
    text-decoration: underline;
  }

  figure.icon {
    display: grid;
    align-items: center;
    justify-content: center;
    aspect-ratio: 1/1;
    width: 3.33rem;
    height: 3.33rem;
    border-radius: 0;
    border: 0;
    margin: 0;
    background-color: var(--light-gray);
  }

  figure.icon img {
    height: 24px;
    width: 24px;
  }

  footer {
    margin-block-start: var(--lead-2);
    display: flex;
    flex-direction: column;
    align-items: center;
  }

</style>
