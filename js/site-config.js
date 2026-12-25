/* The few things about the site that change without a redesign.
   Edit this file, push, and every page follows. */
var SB_SITE = {
  /* Launch state. Before launch the page says "Early Access · Dec 25" and the
     button reads "Wishlist". After launch it says "Out now" and "Get it on Steam".
     Either flip `released` to true, or set `releaseAt` to an ISO time and the
     page switches by itself at that moment (e.g. '2026-12-25T18:00:00+11:00'). */
  released: false,
  releaseAt: '2026-12-25T23:59:00+11:00',

  steam: 'https://store.steampowered.com/app/5163770/Sponge_Bridges/',

  /* Social accounts, in the order they appear. An entry with an empty url is
     simply not shown, so fill in what exists and leave the rest. */
  social: [
    { id: 'x',         label: 'X',         url: 'https://x.com/alungames' },
    { id: 'youtube',   label: 'YouTube',   url: 'https://www.youtube.com/@alungames' },
    { id: 'bilibili',  label: 'Bilibili',  url: 'https://space.bilibili.com/1297250' },
    { id: 'instagram', label: 'Instagram', url: 'https://www.instagram.com/alun.games/' },
    { id: 'facebook',  label: 'Facebook',  url: 'https://www.facebook.com/profile.php?id=61597401031496' },
    { id: 'steam',     label: 'Steam community', url: 'https://steamcommunity.com/app/5163770/discussions/' }
  ]
};
