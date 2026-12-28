// ---------------------------------------------------------------
//  This is the only file you need to edit to change the map.
//  Dates are year-month-day. Keep the quotes and the commas.
//
//  Symbols you can use for icon:
//  palmbeach  laketemple  fireworks  carnival  pin  city  van
//  mushroom  desert  forest  mountain  fullmoon  bigtop  soundsystem
//
//  Photos: put the files in a folder called "photos" and write
//  photos: ['photos/my-photo.jpg']
//  Instagram: posts: ['https://www.instagram.com/p/XXXXXXXX/']
// ---------------------------------------------------------------

// where: 'auto' follows the dates, 'hidden' shows "Off the radar",
// or write a location's id (for example 'idanha') to place him there.
export const SETTINGS = { where: 'auto' };

export const LOCATIONS = [
  {
    id: 'pratigi', name: 'Praia de Pratigi, Ituberá, Bahia', country: 'BR', lat: -13.74, lng: -38.98,
    events: [
      { name: 'Universo Paralello', icon: 'palmbeach', start: '2024-12-27', end: '2025-01-03', photos: [], posts: [] },
      { name: 'Universo Paralello', icon: 'palmbeach', start: '2026-12-27', end: '2027-01-04', photos: [], posts: [],
        about: 'More than a week of trance, art and ocean under the coconut palms. It comes back every two years, over New Year.' },
    ],
  },
  {
    id: 'idanha', name: 'Idanha-a-Nova', country: 'PT', lat: 39.96, lng: -7.16,
    events: [
      { name: 'Boom Festival', icon: 'laketemple', start: '2025-07-17', end: '2025-07-24', photos: [], posts: [],
        about: 'A lakeside gathering in the middle of the Portuguese summer, every two years. Very hot and very much in need of a sprayer.' },
    ],
  },
  {
    id: 'aldeia-outro-mundo', name: 'Aldeia Outro Mundo, Lagoinha, SP', country: 'BR', lat: -23.09, lng: -45.19,
    events: [
      { name: 'Adhana Festival', icon: 'fireworks', start: '2025-12-28', end: '2026-01-03', photos: [], posts: [],
        about: 'New Year in the hills of São Paulo state, with psytrance until the year is properly over.' },
      { name: 'Aldeia 28', icon: 'carnival', start: '2026-02-13', end: '2026-02-18', photos: [], posts: [],
        about: 'Carnival the psychedelic way, at the same farm as Adhana.' },
    ],
  },

  // A simple location, with no festival. Remove the // in front of each line to use it.
  // { id: 'lisbon', name: 'Lisbon', country: 'PT', lat: 38.72, lng: -9.14, icon: 'city', start: '2025-07-10', end: '2025-07-14', about: '' },
];
