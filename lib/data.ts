import type { BlogPost, Product, Testimonial } from "./types";

// Dummy catalog. Replace these helpers with API calls when the backend is ready.
export const products: Product[] = [
  {
    id: "p1",
    slug: "mudcake-milk-chocolate",
    name: "Mudcake Milk Chocolate",
    category: "Milk Chocolate",
    brand: "Choco Chocolate",
    productType: "Cake",
    flavors: ["Rose", "Strawberry", "Coffee"],
    price: 4600,
    compareAt: 5520,
    rating: 4.8,
    reviewCount: 12,
    image: "/images/hero-mudcake.jpg",
    gallery: [
      "/images/hero-mudcake.jpg",
      "/images/cake.jpg",
      "/images/stacked-chocolate.jpg",
      "/images/pink-bar.jpg",
    ],
    badge: "Sale",
    inStock: true,
    onSale: true,
    description:
      "Mudcake flavours. Mudcake is a dense and fudgy cake known for its rich, chocolatey flavor. Mudcake milk chocolate incorporates the essence of mudcake, providing a deep and intense chocolate taste. Creamy Milk Chocolate Coating: The mudcake is coated with a layer of smooth and creamy milk chocolate. The milk chocolate adds a silky texture and a sweet, creamy flavor to the overall taste experience.",
    saleEndsAt: "2027-12-31T23:59:59.000Z",
  },
  {
    id: "p2",
    slug: "salted-caramel-dark-chocolate",
    name: "Salted Caramel Dark Chocolate",
    category: "Dark Chocolate",
    brand: "Chocolate Works",
    productType: "Bar",
    flavors: ["Coffee", "Caramel", "Sea Salt"],
    price: 999,
    compareAt: 1499,
    rating: 4.6,
    reviewCount: 18,
    image: "/images/truffles.jpg",
    gallery: ["/images/truffles.jpg", "/images/dark-round.jpg", "/images/stacked-chocolate.jpg"],
    badge: "Sale",
    inStock: true,
    onSale: true,
    description:
      "A dark chocolate truffle with a molten salted caramel centre. Bittersweet cocoa keeps the sweetness in check.",
    saleEndsAt: "2027-08-01T00:00:00.000Z",
  },
  {
    id: "p3",
    slug: "espresso-dark-chocolate",
    name: "Espresso Dark Chocolate",
    category: "Dark Chocolate",
    brand: "Lindt Chocolate",
    productType: "Bar",
    flavors: ["Coffee", "Espresso", "Dark"],
    price: 830,
    compareAt: 1328,
    rating: 4.7,
    reviewCount: 21,
    image: "/images/pink-bar.jpg",
    gallery: ["/images/pink-bar.jpg", "/images/bars.jpg", "/images/stacked-chocolate.jpg"],
    badge: "Sale",
    inStock: true,
    onSale: true,
    description:
      "Espresso Dark Chocolate blends roasted coffee notes with a smooth dark chocolate square.",
    saleEndsAt: "2027-06-15T00:00:00.000Z",
  },
  {
    id: "p4",
    slug: "bars-choco-chocolate",
    name: "Bars choco chocolate",
    category: "Chocolate Bars",
    brand: "Choco Chocolate",
    productType: "Bar",
    flavors: ["Classic", "Almond", "Hazelnut"],
    price: 722,
    compareAt: 999,
    rating: 4.4,
    reviewCount: 9,
    image: "/images/bars.jpg",
    gallery: ["/images/bars.jpg", "/images/stacked-chocolate.jpg"],
    badge: "New",
    inStock: true,
    onSale: true,
    description: "Crisp chocolate bars with a snap, made for sharing or a quiet evening treat.",
    saleEndsAt: "2027-09-20T00:00:00.000Z",
  },
  {
    id: "p5",
    slug: "choco-balls",
    name: "Choco balls",
    category: "Choco balls",
    brand: "Cacao Bali",
    productType: "Balls",
    flavors: ["Classic", "Mint", "Orange"],
    price: 573,
    rating: 4.3,
    reviewCount: 7,
    image: "/images/truffles.jpg",
    gallery: ["/images/truffles.jpg", "/images/gift.jpg"],
    inStock: true,
    onSale: false,
    description: "Bite-size chocolate balls with a creamy centre and a cocoa-dusted shell.",
  },
  {
    id: "p6",
    slug: "chocolate-cake",
    name: "Chocolate cake",
    category: "Chocolate cake",
    brand: "Chocolate Works",
    productType: "Cake",
    flavors: ["Classic", "Berry", "Coffee"],
    price: 1204,
    rating: 4.9,
    reviewCount: 30,
    image: "/images/hero-mudcake.jpg",
    gallery: ["/images/hero-mudcake.jpg", "/images/cake.jpg"],
    inStock: true,
    onSale: false,
    description: "A celebration cake with ganache drip, chocolate sponge, and whipped frosting.",
  },
  {
    id: "p7",
    slug: "chocolate-chips-dessert",
    name: "Chocolate Chips Dessert",
    category: "Dessert",
    brand: "Lindt Chocolate",
    productType: "Dessert",
    flavors: ["White chocolate", "Milk chocolate", "Dark"],
    price: 764,
    rating: 4.2,
    reviewCount: 5,
    image: "/images/white-choco.jpg",
    gallery: ["/images/white-choco.jpg", "/images/chips.jpg"],
    inStock: false,
    onSale: false,
    description: "A dessert mix of chocolate chips for baking cookies, brownies, and ice cream.",
  },
  {
    id: "p8",
    slug: "chocolate-cup-cake",
    name: "Chocolate Cup Cake",
    category: "Chocolate",
    brand: "Cacao Bali",
    productType: "Cake",
    flavors: ["Classic", "Vanilla", "Coffee"],
    price: 614,
    rating: 4.5,
    reviewCount: 11,
    image: "/images/cake.jpg",
    gallery: ["/images/cake.jpg", "/images/hero-mudcake.jpg"],
    badge: "New",
    inStock: true,
    onSale: false,
    description: "Soft cupcakes with a chocolate crumb and a swirl of cocoa buttercream.",
  },
  {
    id: "p9",
    slug: "chocolate-truffle-cake",
    name: "Chocolate truffle Cake",
    category: "Chocolate",
    brand: "Chocolate Works",
    productType: "Cake",
    flavors: ["Dark", "Milk", "Hazelnut"],
    price: 1394,
    rating: 4.8,
    reviewCount: 14,
    image: "/images/truffles.jpg",
    gallery: ["/images/truffles.jpg", "/images/cake.jpg"],
    inStock: true,
    onSale: false,
    description: "A dense truffle cake finished with cocoa powder and chocolate curls.",
  },
  {
    id: "p10",
    slug: "cappuccino-jelly-chocolate",
    name: "Cappuccino Jelly Chocolate",
    category: "Jelly Chocolate",
    brand: "Choco Chocolate",
    productType: "Jelly",
    flavors: ["Cappuccino", "Mocha", "Vanilla"],
    price: 938,
    rating: 4.1,
    reviewCount: 6,
    image: "/images/jelly.jpg",
    gallery: ["/images/jelly.jpg", "/images/bars.jpg"],
    badge: "Sale",
    inStock: true,
    onSale: true,
    description: "Coffee-kissed jelly chocolate with a light cappuccino finish.",
  },
  {
    id: "p11",
    slug: "butterscotch-milk-chocolate",
    name: "Butterscotch Milk Chocolate",
    category: "Milk Chocolate",
    brand: "Lindt Chocolate",
    productType: "Bar",
    flavors: ["Butterscotch", "Caramel", "Milk"],
    price: 826,
    rating: 4.6,
    reviewCount: 16,
    image: "/images/milk-choco.jpg",
    gallery: ["/images/milk-choco.jpg", "/images/stacked-chocolate.jpg"],
    inStock: true,
    onSale: false,
    description: "Creamy milk chocolate folded with butterscotch pieces.",
  },
  {
    id: "p12",
    slug: "fruit-chocolate-bar",
    name: "Fruit chocolates with nut",
    category: "Fruit Chocolate",
    brand: "Cacao Bali",
    productType: "Bar",
    flavors: ["Strawberry", "Orange", "Berry"],
    price: 685,
    rating: 4.0,
    reviewCount: 4,
    image: "/images/stacked-chocolate.jpg",
    gallery: ["/images/stacked-chocolate.jpg", "/images/pink-bar.jpg"],
    inStock: true,
    onSale: false,
    description: "Fruit-forward chocolate studded with toasted nuts.",
  },
];

export const blogPosts: BlogPost[] = [
  {
    slug: "more-than-just-chocolate",
    title: "It's More than Just a Chocolate with Heart Shape",
    excerpt:
      "Learn about the health benefits of chocolate, its surprising nutritional qualities, and discover guilt-free ways to enjoy this heavenly treat while maintaining a balanced lifestyle.",
    content: [
      "A heart-shaped chocolate is often associated with love, affection, and romance. It can be a sweet gesture to express your feelings to someone special, such as a partner, family member, or close friend. Giving a heart-shaped chocolate can symbolize your love and care for them.",
      "Choosing a heart-shaped chocolate as a gift shows thoughtfulness and attention to detail. It demonstrates that you have taken the time to select a special treat that matches the occasion and conveys your heartfelt sentiments.",
      "Chocolate has long been linked to positive emotions and acts as a mood enhancer. Sharing a heart-shaped chocolate can create a sense of connection and warmth, bringing joy and happiness to both the giver and receiver.",
    ],
    image: "/images/stacked-chocolate.jpg",
    date: "May 26, 2022",
    category: "article",
    comments: 2,
    shares: 2,
  },
  {
    slug: "find-good-and-healthy-ingredients",
    title: "Find Good And Healthy Ingredients",
    excerpt:
      "Indulge in the world of decadent chocolate creations, from rich dark chocolate to creamy milk chocolate, and discover delightful recipes and irresistible treats.",
    content: [
      "Good chocolate starts with cacao, milk or plant milk, and a short list of honest ingredients. Look for cocoa butter, sugar used with care, and flavourings that belong in the recipe.",
      "When you shop, read the label. A shorter ingredient list usually means the chocolate will taste closer to the bean, the milk, and the roast.",
    ],
    image: "/images/blog-melt.jpg",
    date: "May 26, 2022",
    category: "article",
    comments: 1,
    shares: 3,
  },
  {
    slug: "best-chocolate-gift-guide",
    title: "The Best Chocolate Gift Guide",
    excerpt:
      "From boxed truffles to celebration cakes, here is how to pick a chocolate gift that feels personal without overthinking the occasion.",
    content: [
      "A gift box works when you do not know someone's favourite flavour. A cake works when the day itself is the celebration.",
      "Pair dark chocolate with coffee lovers, milk chocolate with people who like a softer finish, and fruit chocolate when you want something brighter.",
    ],
    image: "/images/pink-bar.jpg",
    date: "June 02, 2022",
    category: "guide",
    comments: 0,
    shares: 4,
  },
  {
    slug: "how-to-store-chocolate",
    title: "How To Store Chocolate At Home",
    excerpt:
      "Keep chocolate glossy and snappy. A few storage habits protect flavour, texture, and that first satisfying bite.",
    content: [
      "Store chocolate in a cool, dry place away from sunlight. Heat blooms the cocoa butter and dulls the surface.",
      "If you refrigerate chocolate, wrap it well so it does not pick up other kitchen aromas, then let it come back to room temperature before serving.",
    ],
    image: "/images/bars.jpg",
    date: "June 10, 2022",
    category: "tips",
    comments: 3,
    shares: 1,
  },
];

export const testimonials: Testimonial[] = [
  {
    name: "Isabel Hansen",
    role: "SEO Manager",
    quote:
      "We had several questions and minor issues that we wanted people of how to fix it. Contacted support and they were super quick.",
    rating: 4.5,
    avatar: "/images/avatar-1.jpg",
  },
  {
    name: "Emmi Skyy",
    role: "Developer",
    quote:
      "Great theme with LOTS of options and GREAT support. Their support is awesome, questions and minor issues. Great communication and service!",
    rating: 4.2,
    avatar: "/images/avatar-2.jpg",
  },
];

export const categories = [
  "Dark Chocolate",
  "Milk Chocolate",
  "Chocolate Bars",
  "Choco balls",
  "Chocolate cake",
  "Jelly Chocolate",
];

export const brands = [
  "Choco Chocolate",
  "Chocolate balls",
  "Chocolate Bench",
  "Chocolate Work Co.",
  "Dark Chocolate",
  "Dessert",
  "Donuts",
  "Fruit Chocolate",
  "Jelly Chocolate",
  "Milk Chocolate",
];

export const flavors = [
  "Blueberry",
  "Butterscotch",
  "Coffee",
  "Cream",
  "Dark chocolate",
  "Fruit punch",
  "Nuts",
  "Strawberry",
  "Vanilla",
];

export function getProducts() {
  return products;
}

export function getProductBySlug(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}

export function getBlogPosts() {
  return blogPosts;
}

export function getBlogPostBySlug(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}

export function getRelatedProducts(slug: string, limit = 4) {
  return products.filter((product) => product.slug !== slug).slice(0, limit);
}
