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
