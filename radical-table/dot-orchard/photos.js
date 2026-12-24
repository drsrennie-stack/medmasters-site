const CHAPTERS = [
  { id: "people",   name: "People" },
  { id: "seniors",  name: "Seniors" },
  { id: "weddings", name: "Family" },
  { id: "events",   name: "Events" },
  { id: "community", name: "Community" },
  { id: "pets",     name: "Pets" },
  { id: "country",  name: "Country Life" },
  { id: "nature",   name: "Nature" }
];
const SHOW_EMPTY = false;
const PHOTOS = [
  { file: "woman-in-sunflowers", w: 1200, h: 799, in: "people", alt: "Smiling woman holding up an empty picture frame in a field of sunflowers" },
  { file: "toddler-pointing", w: 1200, h: 800, in: "people", alt: "Smiling toddler with curly hair pointing at the camera in golden woods" },
  { file: "boy-with-horses", w: 1200, h: 800, in: "people", alt: "Laughing boy leaning on a fence with two horses behind him" },
  { file: "graduate-in-cap", w: 799, h: 1200, in: "seniors", focus: "62% 32%", alt: "Smiling graduate in a maroon cap and gown beside a painted wall" },
  { file: "graduate-in-scrubs", w: 799, h: 1200, in: "seniors", alt: "Nursing graduate in navy scrubs sitting on a metal staircase" },
  { file: "man-and-child", w: 1200, h: 799, in: "weddings", focus: "32% 40%", alt: "Man in a plaid shirt smiling down at a baby in a matching shirt" },
  { file: "truck-in-sunflowers", w: 1200, h: 800, in: "country", focus: "50% 50%", alt: "Weathered gray GMC pickup with a hay bale in front of a field of sunflowers" },
  { file: "fire-truck-in-snow", w: 1200, h: 800, in: "country", alt: "Vintage fire truck with a holiday wreath on the front, covered in snow at sunset" },
  { file: "green-gmc-truck", w: 1200, h: 800, in: "country", alt: "Rusted mint green GMC pickup parked in tall greenery" },
  { file: "white-horse-in-pasture", w: 1200, h: 800, in: "country", alt: "White horse standing in a golden pasture with rows of fences behind it" },
  { file: "calf-in-wildflowers", w: 1200, h: 800, in: "country", alt: "Brown and white calf looking at the camera from a field of wildflowers" },
  { file: "pony-black-and-white", w: 1200, h: 800, in: "country", alt: "Black and white photo of a shaggy pony walking toward the camera" },
  { file: "hummingbird-on-canna", w: 1200, h: 801, in: "nature", focus: "36% 50%", alt: "Green hummingbird with its beak open in front of a bright red flower" },
  { file: "red-fox-resting", w: 1200, h: 800, in: "nature", alt: "Young red fox lying on pine needles and looking to the side" },
  { file: "buck-in-autumn-light", w: 1200, h: 800, in: "nature", alt: "White-tailed buck with tall antlers looking at the camera in warm autumn light" },
  { file: "blue-jay-in-autumn", w: 1200, h: 800, in: "nature", alt: "Blue jay on a branch with orange and yellow leaves behind it" },
  { file: "owl-in-grass", w: 1200, h: 801, in: "nature", alt: "Owl with bright yellow eyes sitting in tall dry grass" },
  { file: "sunflower-opening", w: 1200, h: 799, in: "nature", alt: "Sunflower just starting to open in a field of blooms" },
  { file: "two-women-in-woods", w: 1035, h: 1200, in: "weddings", alt: "Two smiling women holding hands in the autumn woods" },
  { file: "woman-with-flowers", w: 1200, h: 799, in: "people", alt: "Smiling woman in a black shirt behind an arrangement of dried and silk flowers" },
  { file: "boy-leaning-on-rail", w: 800, h: 1200, in: "people", alt: "Black and white portrait of a young boy resting his head on his hand" },
];
