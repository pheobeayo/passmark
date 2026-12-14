// Photos used on the site. All are free to use under the Unsplash License
// (https://unsplash.com/license). They load from Unsplash's own image servers, which
// Unsplash permits, and are credited on the page next to where they appear.

export interface Photo {
  /** images.unsplash.com address, without query parameters. */
  src: string;
  width: number;
  height: number;
  alt: string;
  photographer: string;
  /** The photographer's Unsplash profile. */
  profile: string;
  /** The photo's page on Unsplash. */
  page: string;
  /** CSS object-position, so the crop keeps the people in view. */
  focus: string;
}

const UTM = "utm_source=passmark&utm_medium=referral";

export const PHOTOS = {
  readingClass: {
    src: "https://images.unsplash.com/photo-1632215861513-130b66fe97f4",
    width: 6000,
    height: 4005,
    alt: "A secondary school student in a yellow uniform reads from a book while classmates at wooden desks follow along in a Nigerian classroom.",
    photographer: "Emmanuel Ikwuegbu",
    profile: `https://unsplash.com/@emmages?${UTM}`,
    page: `https://unsplash.com/photos/VC6MGt9ZoBA?${UTM}`,
    focus: "30% 40%",
  },
  deskClass: {
    src: "https://images.unsplash.com/photo-1473649085228-583485e6e4d7",
    width: 5760,
    height: 3240,
    alt: "Students in school uniform sit at wooden desks with exercise books and pens in a classroom in Lagos.",
    photographer: "Doug Linstedt",
    profile: `https://unsplash.com/@douglinstedt?${UTM}`,
    page: `https://unsplash.com/photos/jEEYZsaxbH4?${UTM}`,
    focus: "48% 60%",
  },
} satisfies Record<string, Photo>;
