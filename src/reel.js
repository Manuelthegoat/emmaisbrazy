// Videos I shot and directed, posted on X. Each one plays through X's own
// post embed; the poster is the thumbnail X generated for the video.
const thumb = (path) => `https://pbs.twimg.com/amplify_video_thumb/${path}.jpg`;

export const reel = [
  { id: "2091200697207230558", user: "GRP_Collective", title: "The Group Collective", credit: "posted by @GRP_Collective", date: "2026-08-22", w: 1080, h: 1920, secs: 42, poster: thumb("2091200497705201664/img/W8OUw44fmnb_8fbq") },
  { id: "2075474425860731193", user: "emmaisbrazy", title: "Bryicee", credit: "for @bryicee_", date: "2026-07-10", w: 720, h: 960, secs: 45, poster: thumb("2075474190421954560/img/Y6LADOrIlmJmnj3z") },
  { id: "2074946036888396027", user: "emmaisbrazy", title: "Bryicee", credit: "for @bryicee_", date: "2026-07-08", w: 960, h: 720, secs: 49, poster: thumb("2074945702405320704/img/bwfxfHKfLSyDqRD-") },
  { id: "2043269519439720550", user: "emmaisbrazy", title: "Short film", credit: "with @Daniafterdark__", date: "2026-04-12", w: 640, h: 480, secs: 17, poster: thumb("2043269460757241856/img/dRx_q5xX6pgAo4da") },
  { id: "2005580119964885181", user: "emmaisbrazy", title: "Redden Original", credit: "for @REDDENORIGINAL", date: "2025-12-29", w: 1440, h: 1080, secs: 79, poster: thumb("2005579704439353344/img/cFkB69_1VO3rVlIO") },
  { id: "2003899643294580986", user: "emmaisbrazy", title: "Street Souk", credit: "for @streetsouk", date: "2025-12-24", w: 1280, h: 720, secs: 34, poster: thumb("2003899194159833088/img/izre32qnnms2g0Ys") },
  { id: "2001677083391480111", user: "emmaisbrazy", title: "MAVO Live", credit: "with @mavoswago & @bevshmoney", date: "2025-12-18", w: 1920, h: 1080, secs: 53, poster: thumb("2001676823210389504/img/biQpgPb2CGl7Jmbe") },
  { id: "1984990257859674623", user: "emmaisbrazy", title: "New Age Party", credit: "for @evenintheday", date: "2025-11-02", w: 1080, h: 1920, secs: 22, poster: thumb("1984988071499018240/img/RnccuXLRPZLoHrfQ") },
  { id: "1982398876528333146", user: "emmaisbrazy", title: "Flat8", credit: "for @flat8hq", date: "2025-10-26", w: 1080, h: 1920, secs: 19, poster: thumb("1982398595375468544/img/ajqVu17ey5s4dpXc") },
  { id: "1978373556346986768", user: "emmaisbrazy", title: "Shooting in Lagos", credit: "with @FOLASHOTIT", date: "2025-10-15", w: 1440, h: 1080, secs: 19, poster: thumb("1978372979407867905/img/BR373cTxEffwEhT8") },
  { id: "1977099981707485552", user: "emmaisbrazy", title: "Sophia", credit: "for @Bryicee_", date: "2025-10-11", w: 1080, h: 1440, secs: 48, poster: thumb("1977098224302239744/img/MKy1ZSl0vM2tKNf1") },
];

export const postUrl = (v) => `https://x.com/${v.user}/status/${v.id}`;
