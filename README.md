# MABO — GitHub Pages (direct upload)

Upload the CONTENTS of this folder to the repository root (not the enclosing folder).
Required files: index.html, admin.html, admin-pat.js, songs.json, images/, .nojekyll.

GitHub Pages: Settings → Pages → Deploy from a branch → main → /(root).

Admin: open /admin.html. Use a Fine-grained PAT limited to this repository with Repository permissions → Contents: Read and write. Keep the token private; it is stored in sessionStorage for the current browser tab/session.

Song cards now open an in-site detail panel. YouTube thumbnails are derived automatically from YouTube URLs. YouTube and Spotify embeds appear in the detail panel when valid links are supplied. Spotify album artwork is not guaranteed to be fetchable as a plain image; Spotify's embedded player provides the official artwork/player.

The admin editor writes the root songs.json via GitHub API. This is a static-site setup; no Cloudflare Worker is used.
