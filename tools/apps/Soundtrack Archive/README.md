# Crossover AU soundtrack archive

Open index.html with library.js beside it. Edit library.js, save and refresh. All visitors see the same data after deployment.

## Portraits
Place WebP files in portraits/ using lowercase first names. Missing images fall back to initials. No separate artwork folder is needed.

## Music
Titles are optional category headings. The embeds display their own song or playlist titles. Group multiple Suno tracks under a heading using `versions` (URL strings or legacy objects with `url`). Individual version titles are not displayed.

```js
{ provider: 'suno', title: 'Theme Song', versions: [
  'https://suno.com/song/SONG-ID-1',
  'https://suno.com/song/SONG-ID-2',
]},
{ provider: 'suno', url: 'https://suno.com/song/SONG-ID' },
{ provider: 'spotify', url: 'https://open.spotify.com/playlist/PLAYLIST-ID' },
{ provider: 'youtube', url: 'https://www.youtube.com/playlist?list=PLAYLIST-ID' },
```
Empty platform sections are hidden. Suno songs are individual native embeds, not auto-advancing playlists.

## Playlist buttons
Set `sunoPlaylist` on a collection to link its full Suno playlist or album. Set `spotifyPlaylist` and `youtubePlaylist` to the full playlist URLs; each automatically creates both an embed and a button. Leave unused fields blank. Extra playlists in `tracks` remain supported, and a matching playlist is not embedded twice. Each playlist remains embedded, and multiple playlists receive numbered buttons in display order. Empty provider sections remain hidden.

## Hosting
Upload index.html, library.js and portraits/ to the root of your GitHub Pages repository. HTTPS is recommended for YouTube (local files may cause error 153). Spotify may provide previews only. Noindex is not access control; public GitHub Pages exposes the files and links to visitors.

## v0.14
The collection browser shows names only, in compact rows (two columns on narrow screens). The selected collection retains its portrait. The `h` field is a hue in degrees used by the fallback portrait gradient; it does not change the whole page theme.

## v0.15
Name rows display the original music-entry count (one per song group or embedded playlist, plus the full Suno collection link if present). The desktop library stays within the viewport and scrolls independently; narrow screens use a stacked layout. YouTube embeds scale at 16:9; source videos may still contain their own letterboxing.

## v0.16
Removed obsolete editor, toggle, and shared-player CSS; consolidated responsive rules. Re-selecting the active collection no longer reloads its players. HTTPS URLs are required for embeds. Library data is unchanged.

## v0.17
Suno players use 100px height on screens up to 600px wide to reduce blank space, and 150px elsewhere. Native player rendering may vary.

## v0.19: pinned player
Click Pin player beside the external link below an embed, then start playback in the header player. It remains mounted while navigating. Pinning a different item or closing it stops that player. Pinning does not transfer an existing playback position. Other inline embeds behave as before.

## v0.20
Pin controls share the external-link row below each embed. The pinned header uses a smaller panel and compact Suno/Spotify heights; YouTube retains 16:9. Pinning still starts a fresh player.

## v0.21
Removed overridden CSS and redundant URL checks; reused the validated embed URL for pinned-player matching. Clicking the active tab no longer rebuilds players. Library and portrait assets are unchanged.

## v0.22
The archive starts with no selected collection. Switching between Characters and Stories also leaves the collection unselected until a name is clicked. A contextual prompt appears in the detail panel, and pinned playback remains mounted during navigation.
