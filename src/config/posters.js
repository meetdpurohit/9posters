const bwGlob = import.meta.glob('../assets/posters b&w/*.png', {
  query: '?w=400&format=jpg',
  import: 'default',
  eager: true
});

const colorGlob = import.meta.glob('../assets/posters hover and preview/*.png', {
  query: '?w=800&format=jpg',
  import: 'default',
  eager: true
});

const mockupGlob = import.meta.glob('../assets/posters hover and preview/*.png', {
  query: '?w=1200&format=jpg',
  import: 'default',
  eager: true
});

const artworkGlob = import.meta.glob('../assets/posters hover and preview/*.png', {
  query: '?w=1200&format=jpg',
  import: 'default',
  eager: true
});

export const posters = [
  {
    id: 1,
    title: "Poster 1",
    description: "A composition that explores isolation and the emotional weight of anticipation, using scale and negative space to emphasize the distance between an individual and their destination.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 1.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 1.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 1-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 1.png']
    }
  },
  {
    id: 2,
    title: "Poster 2",
    description: "An expressive portrait that combines vibrant color, geometric elements, and movement to capture confidence, individuality, and contemporary culture.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 2.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 2.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 2-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 2.png']
    }
  },
  {
    id: 3,
    title: "Poster 3",
    description: "An experimental study of beauty and distortion, where intense color treatments transform a familiar face into an almost surreal visual experience.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 3.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 3.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 3-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 3.png']
    }
  },
  {
    id: 4,
    title: "Poster 4",
    description: "An abstract exploration of how reality changes through perspective, blending photography and graphic elements to question what is seen and what is interpreted.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 4.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 4.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 4-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 4.png']
    }
  },
  {
    id: 5,
    title: "Poster 5",
    description: "A typographic portrait examining identity and masculinity, using contrast and repetition to communicate strength, complexity, and introspection.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 5.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 5.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 5-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 5.png']
    }
  },
  {
    id: 6,
    title: "Poster 6",
    description: "A commemorative poster that visualizes transformation and intensity, symbolizing the energy, challenges, and moments that defined a significant period.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 6.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 6.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 6-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 6.png']
    }
  },
  {
    id: 7,
    title: "Poster 7",
    description: "An investigation into uniqueness and individuality, where organic forms and layered textures create an object that feels both familiar and impossible to replicate.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 7.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 7.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 7-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 7.png']
    }
  },
  {
    id: 8,
    title: "Poster 8",
    description: "A fragmented portrait that studies the relationship between identity and memory, revealing how different layers of self coexist within a single composition.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 8.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 8.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 8-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 8.png']
    }
  },
  {
    id: 9,
    title: "Poster 9",
    description: "A dynamic composition centered on ideas and ambition, portraying the human drive to transform imagination into opportunity.",
    images: {
      bw: bwGlob['../assets/posters b&w/Poster 9.png'],
      color: colorGlob['../assets/posters hover and preview/Poster 9.png'],
      mockup: mockupGlob['../assets/posters hover and preview/Poster 9-1.png'],
      artwork: artworkGlob['../assets/posters hover and preview/Poster 9.png']
    }
  }
];
