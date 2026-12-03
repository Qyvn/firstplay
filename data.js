// Demo data only. Artists and releases are fictional.
const COMMISSION = 0.15; // FIRSTPLAY keeps 15%, artist gets 85%

const ARTISTS = [
  { id: "nandi-sky", name: "Nandi Sky", city: "Durban", genre: "Amapiano", bio: "Log-drum heavy late-night amapiano from the south coast.", colors: ["#ff3d6e", "#6c2bd9"] },
  { id: "thabo-keys", name: "Thabo Keys", city: "Johannesburg", genre: "Deep House", bio: "Soulful deep house with live keys, recorded in Soweto.", colors: ["#00c2a8", "#0b3d91"] },
  { id: "lwazi-m", name: "Lwazi M", city: "Cape Town", genre: "Hip Hop", bio: "isiXhosa and English bars over boom-bap and trap.", colors: ["#ffb400", "#d7263d"] },
  { id: "zee-umoya", name: "Zee Umoya", city: "Pietermaritzburg", genre: "Afro Soul", bio: "Warm vocals, acoustic guitar and stories from home.", colors: ["#7bdff2", "#b388eb"] }
];

const RELEASES = [
  { id: "midnight-umhlanga", artist: "nandi-sky", title: "Midnight in Umhlanga", type: "Album", year: 2026, price: 99, pwyw: false,
    tracks: [["Ocean Drive Log", "5:42", 15], ["Gateway Lights", "6:10", 15], ["Ushaka Sunrise", "5:55", 15], ["Ballito Bound", "6:31", 15], ["Umoya Wolwandle", "7:02", 15]] },
  { id: "yanos-szn", artist: "nandi-sky", title: "Yanos SZN", type: "Single", year: 2026, price: 15, pwyw: true, tracks: [["Yanos SZN", "6:12", 15]] },
  { id: "soweto-keys", artist: "thabo-keys", title: "Soweto Keys", type: "EP", year: 2026, price: 59, pwyw: false,
    tracks: [["Vilakazi Street", "7:20", 15], ["Rhodes Keys", "6:48", 15], ["Orlando Nights", "8:01", 15], ["Home Again", "6:35", 15]] },
  { id: "cape-flats-diaries", artist: "lwazi-m", title: "Cape Flats Diaries", type: "Album", year: 2025, price: 89, pwyw: false,
    tracks: [["Intro: Ekhaya", "1:48", 12], ["Taxi Rank", "3:22", 12], ["Table Mountain Pressure", "3:41", 12], ["Mama's Prayer", "4:05", 12], ["Outro", "2:10", 12]] },
  { id: "first-light", artist: "zee-umoya", title: "First Light", type: "Single", year: 2026, price: 0, pwyw: true, tracks: [["First Light", "4:12", 0]] },
  { id: "imvula", artist: "zee-umoya", title: "Imvula", type: "EP", year: 2026, price: 49, pwyw: false,
    tracks: [["Imvula", "4:30", 15], ["Midlands Road", "3:58", 15], ["Gogo's Kitchen", "4:44", 15]] }
];

// Seeded sales so the Artist Studio has something to show
const SEED_SALES = [
  { release: "midnight-umhlanga", amount: 99, date: "2026-11-28", buyer: "fan from Durban" },
  { release: "yanos-szn", amount: 25, date: "2026-11-29", buyer: "fan from London" },
  { release: "midnight-umhlanga", amount: 99, date: "2026-11-30", buyer: "fan from Joburg" },
  { release: "yanos-szn", amount: 15, date: "2026-12-01", buyer: "fan from Durban" },
  { release: "midnight-umhlanga", amount: 120, date: "2026-12-02", buyer: "fan from Cape Town (paid extra)" }
];
