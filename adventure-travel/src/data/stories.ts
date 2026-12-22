export interface Story {
  id: string;
  title: string;
  excerpt: string;
  author: string;
  category: string;
  image: string;
  href: string;
}

/** The home page's reading list. Each card opens a page that really holds what its title says. */
export const stories: Story[] = [
  {
    id: "kuari-guide",
    title: "Kuari Pass: when to go, what it costs, what to pack",
    excerpt: "Day by day over the pass above Joshimath, the snow months, how hard it is and the packing list.",
    author: "Himalayan Arc team",
    category: "Trek guide",
    image: "/assets/kuari-pass-trek/017bfe93-d6e9-4c29-841d-e55ba276be2b.jpeg",
    href: "/guides/kuari-pass-trek-guide",
  },
  {
    id: "reach-joshimath",
    title: "How to reach Joshimath and Auli",
    excerpt: "The nearest airport and railhead, the road up from Rishikesh, and when to choose our pickup.",
    author: "Himalayan Arc team",
    category: "Getting here",
    image: "/assets/tours/auli/IMG_3961.jpg",
    href: "/guides/how-to-reach-joshimath",
  },
  {
    id: "winter-treks",
    title: "Which Uttarakhand treks run in winter",
    excerpt: "The routes that stay open under snow, compared by height, days, grade and price.",
    author: "Himalayan Arc team",
    category: "Compare",
    image: "/assets/kedarkantha-trek/IMG_4137.JPG.jpeg",
    href: "/winter-treks-uttarakhand",
  },
];
