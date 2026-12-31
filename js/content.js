/* ============================================================
   EDIT YOUR WEBSITE HERE
   Change the words between the quotes, save, refresh the page.
   ============================================================ */
window.SITE = {

  /* ---------- How clients reach you ----------
     Empty ones stay hidden.
     whatsapp: country code, numbers only, for example "213XXXXXXXXX"
     hello: the text already written when a client opens WhatsApp */
  contact: {
    instagram: "brf3d",
    email: "raoufbendjemaa@gmail.com",
    whatsapp: "213655368636",
    hello: "Hi Raouf! I have a product and I’d like to see it in 3D."
  },

  /* ---------- Your 3D work ----------
     Put the video (.mp4) and its cover picture in assets/work, then add a line.
     Best shape: 3:4, for example 720 x 960. */
  work: [
    { title: "Diamond ring",        type: "3D animation",        file: "ring" },
    { title: "Gold bracelet",       type: "3D animation",        file: "bracelet" },
    { title: "Calligraphy pendant", type: "3D animation",        file: "pendant" },
    { title: "Gold ring",           type: "3D animation",        file: "cuff", full: "cuff-full" },
    { title: "Mascara stroke",      type: "3D simulation",       file: "mascara" },
    { title: "Heart pendant",       type: "3D animation",        file: "heart", full: "heart-full" },
    { title: "Gemstones, close up", type: "3D rendering",        file: "stones" },
    { title: "Roll-on bottle",      type: "3D product animation", file: "rollon", full: "rollon-full" },
    { title: "Stone setting",       type: "3D rendering",        file: "setting" }
  ],

  /* ---------- From this to this ----------
     photos: two pictures in assets/photos.  render: a file name from assets/work. */
  fromTo: [
    { title: "Calligraphy pendant", photos: ["pendant1", "pendant2"], render: "pendant" },
    { title: "Gold ring",           photos: ["ring1", "ring2"],       render: "cuff" },
    { title: "Mascara",             photos: ["mascara1", "mascara2"], render: "mascara" }
  ],

  /* ---------- Your video editing ----------
     In assets/edits: name.mp4 (the video with sound), name-s.mp4 (short silent loop)
     and name-s.webp (cover picture). Shape: 9:16. */
  edits: [
    { title: "Perfume advice",     type: "Talking video", file: "talking" },
    { title: "Gold pendant",       type: "Product video", file: "pendant" },
    { title: "Rejected diamond",   type: "Story video",   file: "diamond" },
    { title: "Medical lab",        type: "Business ad",   file: "lab" },
    { title: "Filming gold",       type: "Product video", file: "bracelet" },
    { title: "Bottle in the dark", type: "Story video",   file: "bottle" }
  ],

  /* ---------- 3D assets and scenes ----------
     kind: "Asset" or "Scene".  link: add your shop link and the button becomes "Get it". */
  assets: [
    { title: "Dispersion glass shapes", kind: "Asset", text: "Cube, sphere, pyramid, octahedron and cylinder, with the rainbow glass material.", images: ["glass/cube.webp", "glass/sph.webp", "glass/pyr.webp"], link: "" },
    { title: "Perfume bottle",          kind: "Asset", text: "Glass bottle with liquid, metal collar and glass cap, ready for your own label.",   images: ["glass/bottle.webp"], link: "" },
    { title: "Dark glass studio",       kind: "Scene", text: "The light setup behind the glass on this page: black room, eight soft lights.",       images: ["glass/octa.webp", "glass/cyl.webp"], link: "" }
  ],

  /* ---------- Client reviews ----------
     Real words from your clients. Client names stay private.
     { was: "original words", lang: "fr", en: "English" }  switches between the two.
     A quote already in English is just "the words".
     lang: ar = Arabic, fr = French, ja = Japanese */
  reviews: [
    { text: [{ was: "Sincèrement, c’est un très beau travail, bravo à vous.", lang: "fr", en: "Honestly, this is very beautiful work. Well done!" }], name: "Jewelry shop, Algeria", role: "Gold pendant animation", note: "Written in French" },
    { text: [{ was: "معندي منقول ف 3D!", lang: "ar", en: "The 3D? Nothing to add, it’s perfect!" }], name: "Laboratory, Algeria", role: "3D work", note: "Written in Algerian Arabic" },
    { text: [{ was: "完璧です！！", lang: "ja", en: "It’s perfect!!" }, { was: "今年もまた一緒にお仕事できるのを楽しみにしています。", lang: "ja", en: "I’m looking forward to working with you again this year." }], name: "Jewelry brand, Japan", role: "3D images and animations", note: "Written in Japanese and English, on Upwork" }
  ],

  /* ---------- Your other pages ----------
     hire: true  puts a page under "Hire me on a platform" */
  social: [
    { icon: "instagram", name: "Instagram", handle: "@brf3d",         url: "https://www.instagram.com/brf3d/" },
    { icon: "tiktok",    name: "TikTok",    handle: "@brf.3d",        url: "https://www.tiktok.com/@brf.3d" },
    { icon: "youtube",   name: "YouTube",   handle: "@BRF3D",         url: "https://www.youtube.com/@BRF3D" },
    { icon: "linkedin",  name: "LinkedIn",  handle: "My profile",     url: "https://www.linkedin.com/in/ahmed-abd-el-raouf-bendjema-9348a4206" },
    { icon: "facebook",  name: "Facebook",  handle: "BRF3D",          url: "https://www.facebook.com/BRFX3D" },
    { icon: "pinterest", name: "Pinterest", handle: "BRF_3D",         url: "https://www.pinterest.com/BRF_3D/" },
    { icon: "fiverr",    name: "Fiverr",    handle: "bendjemaarf",    url: "https://www.fiverr.com/bendjemaarf", hire: true },
    { icon: "upwork",    name: "Upwork",    handle: "Hire me",        url: "https://www.upwork.com/freelancers/~013c5d8c99733970c7", hire: true },
    { icon: "behance",   name: "Behance",   handle: "bendjemaarf",    url: "https://www.behance.net/bendjemaarf" }
  ]
};
