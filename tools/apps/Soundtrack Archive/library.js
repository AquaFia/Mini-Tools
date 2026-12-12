// Edit this file to update the website for everyone. No browser storage.
// Use full Suno /song/ URLs, Spotify /playlist/ URLs or YouTube playlist URLs.
// Put portraits in portraits/.
// sunoPlaylist: optional full Suno collection URL; leave blank if unavailable.
// Fill spotifyPlaylist and youtubePlaylist for both the embed and playlist button. Leave blank if unavailable.
// Additional playlists can still be added inside tracks.
// Example track (copy inside any tracks array, with a comma between entries):
// { provider: 'suno', url: 'https://suno.com/song/SONG-ID' },
// { provider: 'spotify', url: 'https://open.spotify.com/playlist/PLAYLIST-ID' },
// { provider: 'youtube', url: 'https://www.youtube.com/playlist?list=PLAYLIST-ID' },
window.ARCHIVE_LIBRARY = [
  {
    id: 'aria',
    name: "Aria Matsuda",
    type: 'characters',
    h: 260,
    portrait: 'portraits/aria.webp',
    desc: '',
    sunoPlaylist: 'https://suno.com/playlist/14c25961-06dc-4a47-9bc9-e9ed2cb7d883?sh=XAnJdsVZuQnkrvEb',
    spotifyPlaylist: '',
    youtubePlaylist: 'https://www.youtube.com/playlist?list=PLgYFFEvmLdtgyY2bypV8wcsAIbbxSPv15',
    tracks: [
      { provider: 'suno', title: 'Theme Songs',
        versions:
        [
          'https://suno.com/song/ebfcf745-06e1-49de-a142-650b1ef70c70',
          'https://suno.com/song/3e892772-88ad-4a32-a147-62562aa2e5a8',
        ],
      },
      { provider: 'suno', title: 'Other Songs',
        versions:
        [
          'https://suno.com/song/a4d13fbe-4ce4-4c89-9144-5f92f085d218',
          'https://suno.com/song/3e06ef35-022e-4337-b20e-6ffb55ba7d0d',
          'https://suno.com/song/58eeb4d6-7811-496e-9da3-248cfc0b61cb',
          'https://suno.com/song/da513365-1881-4e08-88df-8a86e11a5e02',
          'https://suno.com/song/ad59e286-e329-465d-b8af-77c54c3e5a4b',
          'https://suno.com/song/b153589f-566e-46de-9a93-185b3c09eafb',
        ],
      },
    ],
  },
  {
    id: 'kouji',
    name: "Kouji Yoshinari",
    type: 'characters',
    h: 301,
    portrait: 'portraits/kouji.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: 'https://www.youtube.com/playlist?list=PLgYFFEvmLdtgA_NJ81ckFhtXulDENuC4J',
    tracks: [
      { provider: 'suno', title: 'Theme Song: Try Again, Lady Luck!',
        versions:
        [
          'https://suno.com/song/375c2c15-3d63-4122-a4c2-ba39a0fa8c72?sh=szXcYGSx2s8JKod4',
          'https://suno.com/song/550552cf-5044-4b5f-9fa6-1e61a12ec967?sh=MO2i5zkNtUkulZ34',
        ],
      },
      { provider: 'suno', title: 'Other Songs',
        versions:
        [
          'https://suno.com/song/93d02fff-ff8a-450c-98a9-3270be9f4a9a?sh=tQ6rAomWhvdBpbaB',
          'https://suno.com/song/9514f0b6-cc5e-4fa8-b02d-c26d916e71f1?sh=uUunM9XViQuZ4skZ',
          'https://suno.com/song/50ce75e2-86d3-481a-9817-21aecdbbeb03?sh=AQVt2YIDnZX5hhlt',
          'https://suno.com/song/fb0bd6d6-e814-4170-87a6-5d2bdc834d62?sh=h57RlRVYqfPpghUw',
        ],
      },
    ],
  },
  {
    id: 'juno',
    name: "Juno Enyo",
    type: 'characters',
    h: 342,
    portrait: 'portraits/juno.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: 'https://youtube.com/playlist?list=PLgYFFEvmLdtiDHUjQduamTPXb2SpNRMD1&si=gyhV9q2ZFKj020MJ',
    tracks: [
      { provider: 'suno', title: 'Theme Song: Phoenix Rising',
        versions:
        [
          'https://suno.com/song/bcc55025-731a-41ce-bdf1-d8b88c2af2a7?sh=zrSPfVOwcx35hG6L',
        ],
      },
      { provider: 'suno', title: 'Other Songs',
        versions:
        [
          'https://suno.com/song/e77bc11d-be4e-4439-992d-2f18eb287612?sh=l5WI7eqTJJ3qu6Vd',
          'https://suno.com/song/fb2dcbbb-1773-4bcd-aa0d-3f3577cd2e7f?sh=qsfjXMzlz8iZNQkO',
        ],
      },
    ],
  },
  {
    id: 'tokiko',
    name: "Tokiko Crowley",
    type: 'characters',
    h: 23,
    portrait: 'portraits/tokiko.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: Get It Right',
        versions:
        [
          'https://suno.com/song/5ed8a737-45d3-4b4b-ae79-ceab32364148?sh=b4vloWDcC9XmvkyU',
          'https://suno.com/song/68d5e935-e80f-440c-9377-52edf0627fa2?sh=B0xGEZfaT8cIa5zI',
        ],
      },
    ],
  },
  {
    id: 'damian',
    name: "Damian Crosse",
    type: 'characters',
    h: 64,
    portrait: 'portraits/damian.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: 85%',
        versions:
        [
          'https://suno.com/song/8599dcd4-b29f-49a7-b9a4-9f30ffc0c10d',
          'https://suno.com/song/2c8f0b9e-9b79-4c4a-823d-094ba3d30835',
        ],
      },
    ],
  },
  {
    id: 'ludo',
    name: "Ludo Ebizuka",
    type: 'characters',
    h: 105,
    portrait: 'portraits/ludo.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: The Quiet Proof',
        versions:
        [
          'https://suno.com/song/1e427076-dc05-46dd-a6ca-0f6b135023cc',
        ],
      },
    ],
  },
  {
    id: 'daika',
    name: "Daika Nori",
    type: 'characters',
    h: 146,
    portrait: 'portraits/daika.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: When Wishes Wake',
        versions:
        [
          'https://suno.com/song/9e4bed21-fa42-4b72-bd45-cee70e54bedd?sh=pNL55Miqg9nSP9UM',
        ],
      },
      { provider: 'suno', title: 'Other Songs',
        versions:
        [
          'https://suno.com/song/3b948c1f-3134-4f25-81af-c0f169498c28?sh=Z5BaXffGSGqZiBeq',
        ],
      },
    ],
  },
  {
    id: 'hikari',
    name: "Hikari Nori",
    type: 'characters',
    h: 187,
    portrait: 'portraits/hikari.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: When Voices Rise',
        versions:
        [
          'https://suno.com/song/14072a55-4785-48b7-9adf-5ec173d2c64b?sh=ktE7FuLQKazybyng',
        ],
      },
      { provider: 'suno', title: 'Other Songs',
        versions:
        [
          'https://suno.com/song/3b948c1f-3134-4f25-81af-c0f169498c28?sh=Z5BaXffGSGqZiBeq',
        ],
      },
    ],
  },
  {
    id: 'luxi',
    name: "Luxi Deathhorn",
    type: 'characters',
    h: 228,
    portrait: 'portraits/luxi.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: ???',
        versions:
        [
          '',
        ],
      },
    ],
  },
  {
    id: 'milo',
    name: "Milo Celestian",
    type: 'characters',
    h: 269,
    portrait: 'portraits/milo.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: A Magic Trick',
        versions:
        [
          'https://suno.com/song/ab76d56c-85f3-4fee-990f-204d6bfb408c?sh=k2dn2mNMrUQBVkrg',
        ],
      },
      { provider: 'suno', title: 'Other Songs',
        versions:
        [
          'https://suno.com/song/50ce75e2-86d3-481a-9817-21aecdbbeb03?sh=AQVt2YIDnZX5hhlt',
          'https://suno.com/song/fb0bd6d6-e814-4170-87a6-5d2bdc834d62?sh=h57RlRVYqfPpghUw',
        ],
      },
    ],
  },
  {
    id: 'meggie',
    name: "Meggie Harmon",
    type: 'characters',
    h: 310,
    portrait: 'portraits/meggie.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: This Is A Harmony',
        versions:
        [
          'https://suno.com/song/c8ace501-229c-4080-a3dd-9d49c06c7a5a?sh=7hUA82HTPE08yuwt',
          'https://suno.com/song/7e96dee0-fed2-4ee2-ac84-6cb31ee7e0ee?sh=HDJvgNgMnNH2yyMZ',
          'https://suno.com/song/797755b1-4afa-4dc6-9089-afffbd8127e2?sh=MP4QON0hmc97YGE3',
        ],
      },
    ],
  },
  {
    id: 'ruby',
    name: "Ruby Meadows",
    type: 'characters',
    h: 351,
    portrait: 'portraits/ruby.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: Red Mist Soliloquy',
        versions:
        [
          'https://suno.com/song/e8c78424-986b-40a0-95b1-a701b75e0ab7?sh=gkEcQpnD2V6LbwMx',
        ],
      },
    ],
  },
  {
    id: 'fate',
    name: "Fate NightLock",
    type: 'characters',
    h: 32,
    portrait: 'portraits/fate.webp',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Theme Song: Shrapnel Truth',
        versions:
        [
          'https://suno.com/song/67733a0b-109b-4aa1-a9fd-ca508f70541a?sh=6tHgbhWOaJJiSIbf',
          'https://suno.com/song/c26fb00f-5697-4e6d-9a20-cb8678635522?sh=MUp5zjsFs7bzfwUJ',
        ],
      },
    ],
  },
  {
    id: 'adair',
    name: "Adair Nexus",
    type: 'characters',
    h: 73,
    portrait: 'portraits/adair.webp',
    desc: '',
    sunoPlaylist: 'https://suno.com/playlist/0afc0b44-a5f8-40b8-9e83-573c980a45a0',
    spotifyPlaylist: '',
    youtubePlaylist: 'https://www.youtube.com/playlist?list=PL74Y05DMfJIrCjKj7GOXh1mDjAXxloubd',
    tracks: [
      { provider: 'suno', title: 'Theme Song: ???',
        versions:
        [
          '',
        ],
      },
    ],
  },
  {
    id: 'tyler',
    name: "Tyler Ezra",
    type: 'characters',
    h: 114,
    portrait: 'portraits/tyler.webp',
    desc: '',
    sunoPlaylist: 'https://suno.com/playlist/692f8a93-49ca-4ca2-bd96-b0788dacd890',
    spotifyPlaylist: '',
    youtubePlaylist: 'https://youtube.com/playlist?list=PL74Y05DMfJIoh6wPvDXURRkdyycl9CzDB&si=SdRYOcJC-_XhOOU1',
    tracks: [
      { provider: 'suno', title: 'Theme Song: One Step Ahead',
        versions:
        [
          'https://suno.com/song/fc1e4c69-564c-4564-b32d-e854591ae24e',
          'https://suno.com/song/d0db9221-3821-4e5f-b157-6ac05359bbf2',
        ],
      },
      { provider: 'suno', title: 'Other Songs',
        versions:
        [
          'https://suno.com/song/c581d233-767f-438a-b73e-998108c6ef71',
          'https://suno.com/song/cf27c72d-cd79-4da4-81c5-82d3d252b04a',
          'https://suno.com/song/b0305adb-7caf-40f1-8691-654ac9d6e5f2',
        ],
      },
      { provider: 'suno', title: 'Instrumentals',
        versions:
        [
          'https://suno.com/song/28600efa-a4f5-44dd-a1f9-ffc6c36b29bd',
          'https://suno.com/song/b5bfc477-f466-4db7-8d6f-43a7e4994f0a',
          'https://suno.com/song/0bccbba2-e3c9-443c-b116-cd40ca2568c4',
          'https://suno.com/song/7abdd59d-2ca4-489b-9163-c42e2b3939c9',
          'https://suno.com/song/172e5542-4f6d-451a-8d84-d119576f97df',
        ],
      },
    ],
  },
  {
    id: 'jacey',
    name: "Jacey Cosmo",
    type: 'characters',
    h: 155,
    portrait: 'portraits/jacey.webp',
    desc: '',
    sunoPlaylist: 'https://suno.com/playlist/6592cbf3-3af5-4e11-b121-4866775dc753',
    spotifyPlaylist: '',
    youtubePlaylist: 'https://youtube.com/playlist?list=PL74Y05DMfJIo-n3aM3-szW5S9cR33_OSo&si=pMmIaaJw_A-4x4kS',
    tracks: [
      { provider: 'suno', title: 'Theme Song: Hidden Clue',
        versions:
        [
          'https://suno.com/song/53bd9b41-6b92-4c7a-8fbb-2bfe8acf534f',
          'https://suno.com/song/d201134a-b911-4f5f-9e6a-20f07615c923',
          'https://suno.com/song/39d60200-ae60-4aa3-8d19-2f5eaec25312',
        ],
      },
      { provider: 'suno', title: 'Instrumentals',
        versions:
        [
          'https://suno.com/song/43896240-f087-441f-be54-a2067d7d9d2b',
          'https://suno.com/song/c73bd865-e28f-4460-82e7-6d8007103cc2',
          'https://suno.com/song/82fa729f-a959-478f-a7a3-251347cd7f45',
        ],
      },
      { provider: 'suno', title: 'Mao Fushimi',
        versions:
        [
          'https://suno.com/song/dff870c7-82b9-484d-bc94-8d4d053baa63',
          'https://suno.com/song/c6f15ff9-3a3a-4d31-a364-0f3dcc1f6175',
          '',
        ],
      },
      { provider: 'suno', title: 'Naoya Takahoshi',
        versions:
        [
          'https://suno.com/song/9d64f0a5-35fd-41f5-b5af-25d0530f4442',
          'https://suno.com/song/d6dfd435-e3bb-4132-b3fd-8be456a3c110',
          '',
        ],
      },
    ],
  },
  {
    id: 'alice',
    name: "Alice Nexus",
    type: 'characters',
    h: 196,
    portrait: 'portraits/alice.webp',
    desc: '',
    sunoPlaylist: 'https://suno.com/playlist/f5360103-3181-4372-8be9-82d00cbb9869',
    spotifyPlaylist: '',
    youtubePlaylist: 'https://www.youtube.com/playlist?list=PL74Y05DMfJIoWPLn2gj-qR5N4gwfqnFEM',
    tracks: [
      { provider: 'suno', title: 'Theme Song: ???',
        versions:
        [
          '',
        ],
      },
      { provider: 'suno', title: 'Instrumentals',
        versions:
        [
          'https://suno.com/song/c25b1d48-237e-480a-94d9-4047be6a21e4',
          'https://suno.com/song/e1a8095f-a907-4730-8e6e-8d74e4276d4c',
          'https://suno.com/song/60662cd5-d681-486a-8ed3-cfbb03ed0ed9',
          'https://suno.com/song/e4e66146-1df5-48b9-9cc5-fe3aaf4609f2',
        ],
      },
    ],
  },
  // Add story collections here, for example:
  // { id: 'book-one', name: 'Book title', type: 'stories', h: 45,
  //   portrait: '', desc: '', sunoPlaylist: '', spotifyPlaylist: '', youtubePlaylist: '', tracks: [] },
  {
    id: 'trials',
    name: "Trial Songs",
    type: 'stories',
    h: 0,
    portrait: '',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Demo Trial',
        versions:
        [
          'https://suno.com/song/68eac8c0-d54c-4c0e-97bf-3277c2c75129?sh=Zz0bvTRZxgNyLZSo',
          'https://suno.com/song/3d6e93a0-d30c-44b9-9b28-87e7cf192a0b?sh=64TrYeTU5no5ZCli',
        ],
      },
      { provider: 'suno', title: 'First Trial',
        versions:
        [
          'https://suno.com/song/8f9848a2-e5ad-497c-931f-384b80056bd9?sh=KSLFxhFq10Q4IUG0',
        ],
      },
    ],
  },
  {
    id: 'bodies',
    name: "Body Discovery Songs",
    type: 'stories',
    h: 0,
    portrait: '',
    desc: '',
    sunoPlaylist: '',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Saya',
        versions:
        [
          'https://suno.com/song/46a8e25d-d579-453b-b903-da2707a88948?sh=Si89wBlbhstxwo0K',
          'https://suno.com/song/a618d9a4-339b-4c28-8a72-34dd8b075eb5?sh=ZQDJKwg2cHtRUdQW',
        ],
      },
    ],
  },
  {
    id: 'kwt',
    name: "Kidnapped With Ty",
    type: 'stories',
    h: 0,
    portrait: 'portraits/kwt.webp',
    desc: '',
    sunoPlaylist: 'https://suno.com/playlist/35101c67-7a97-4f6c-8079-0e1784591d10?sh=VFtvMdACqrsisZ0z',
    spotifyPlaylist: '',
    youtubePlaylist: '',
    tracks: [
      { provider: 'suno', title: 'Jacey',
        versions:
        [
          'https://suno.com/song/d8526798-d348-476e-b108-5af69c930df1',
        ],
      },
      { provider: 'suno', title: 'Kouji',
        versions:
        [
          'https://suno.com/song/6a24489c-2e03-445e-a167-0e25135447dc',
        ],
      },
      { provider: 'suno', title: 'Tyler',
        versions:
        [
          'https://suno.com/song/693d41eb-b0e0-4872-a322-7a8e4a570cfc',
        ],
      },
      { provider: 'suno', title: 'Meggie',
        versions:
        [
          'https://suno.com/song/f5c333b9-562a-45db-a17b-e7ac02efe985',
          'https://suno.com/song/cf549e6d-95ee-4752-835b-57543465a183',
        ],
      },
    ],
  },
];
