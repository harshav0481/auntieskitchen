export type Product = {
  name: string;
  category: "Sweets" | "Pickles";
  badge?: "Best Seller" | "Trending" | "Chef Recommended" | "New";
  description: string;
  image: string;
  prices: { label: string; price: number }[];
};

const sweetSizes = (a: number, b: number, c: number) => [
  { label: "250g", price: a },
  { label: "500g", price: b },
  { label: "1kg", price: c },
];
const pickleSizes = (a: number, b: number) => [
  { label: "250g", price: a },
  { label: "500g", price: b },
];

export const sweets: Product[] = [
  { name: "Panchadara Gavvalu", category: "Sweets", badge: "Best Seller", description: "Crisp sugar-glazed shells, a festive Andhra heirloom.", image: "", prices: sweetSizes(120, 230, 450) },
  { name: "Purnam Burelu", category: "Sweets", description: "Lentil-jaggery hearts fried in pure ghee.", image: "", prices: sweetSizes(130, 250, 480) },
  { name: "Janthikalu", category: "Sweets", badge: "Trending", description: "Golden rice-flour spirals, hand-pressed and crisp.", image: "", prices: sweetSizes(130, 250, 480) },
  { name: "Gulabi Poovulu", category: "Sweets", description: "Rose-blossom fritters, delicate and floral.", image: "", prices: sweetSizes(130, 250, 480) },
  { name: "Bellam Gavvalu", category: "Sweets", description: "Jaggery-kissed shells with a slow caramel finish.", image: "", prices: sweetSizes(130, 250, 480) },
  { name: "Panasa Thonalu Sweet", category: "Sweets", description: "Seasonal jackfruit-petal sweet, rare and aromatic.", image: "", prices: sweetSizes(130, 250, 480) },
  { name: "Boondi Laddu", category: "Sweets", badge: "Best Seller", description: "Saffron-laced pearls, bound in cardamom ghee.", image: "", prices: sweetSizes(150, 280, 530) },
  { name: "Rava Laddu", category: "Sweets", description: "Semolina, ghee and cashew — slow roasted.", image: "", prices: sweetSizes(150, 280, 530) },
  { name: "Veru Senaga Undalu", category: "Sweets", description: "Roasted gram and jaggery, wholesome and rustic.", image: "", prices: sweetSizes(160, 300, 580) },
  { name: "Chandra Kanthalu Sweet", category: "Sweets", description: "Moon-shaped delicacy, soft on the bite.", image: "", prices: sweetSizes(160, 300, 580) },
  { name: "Pakundalu", category: "Sweets", description: "Crisp fluted shells dipped in pearly sugar.", image: "", prices: sweetSizes(160, 300, 580) },
  { name: "Nuvvula Undalu", category: "Sweets", description: "Toasted sesame and jaggery — winter warmer.", image: "", prices: sweetSizes(180, 340, 650) },
  { name: "Kobbari Undalu", category: "Sweets", description: "Fresh coconut, ghee, cardamom — pure indulgence.", image: "", prices: sweetSizes(180, 340, 650) },
  { name: "Ragi Laddu", category: "Sweets", badge: "Chef Recommended", description: "Stone-ground finger millet with jaggery & nuts.", image: "", prices: sweetSizes(270, 520, 1000) },
  { name: "Dry Fruit Laddu", category: "Sweets", badge: "Chef Recommended", description: "Almond, cashew, pistachio — no added sugar.", image: "", prices: sweetSizes(300, 580, 1050) },
  { name: "Sunnundallu", category: "Sweets", badge: "Trending", description: "Urad dal & jaggery laddus, our grandma's pride.", image: "", prices: sweetSizes(200, 380, 750) },
  { name: "Kobbari Achu", category: "Sweets", description: "Hand-moulded coconut sweet, melts on the tongue.", image: "", prices: sweetSizes(120, 220, 430) },
];

export const pickles: Product[] = [
  { name: "Boneless Chicken Pickle", category: "Pickles", badge: "Best Seller", description: "Tender boneless chicken slow-cooked in chilli & sesame oil.", image: "", prices: pickleSizes(300, 580) },
  { name: "Bone Chicken Pickle", category: "Pickles", description: "Traditional country-style chicken pickle on the bone.", image: "", prices: pickleSizes(270, 520) },
  { name: "Prawns Pickle", category: "Pickles", badge: "Chef Recommended", description: "Coastal prawns, tempered with mustard and curry leaf.", image: "", prices: pickleSizes(380, 740) },
  { name: "Mutton Boneless Pickle", category: "Pickles", badge: "Trending", description: "Premium mutton, marinated and matured to depth.", image: "", prices: pickleSizes(580, 1100) },
  { name: "Tomato Pickle", category: "Pickles", description: "Sun-ripened tomatoes simmered with red chilli.", image: "", prices: pickleSizes(150, 290) },
  { name: "Kothimeera Pickle", category: "Pickles", description: "Fresh coriander ground into a fragrant relish.", image: "", prices: pickleSizes(160, 300) },
  { name: "Gongura Pickle", category: "Pickles", badge: "Best Seller", description: "The pride of Andhra — tart sorrel leaves in fiery oil.", image: "", prices: pickleSizes(160, 300) },
  { name: "Cabbage Pickle", category: "Pickles", description: "Crunchy cabbage tempered with mustard seeds.", image: "", prices: pickleSizes(160, 300) },
  { name: "Cauliflower Pickle", category: "Pickles", description: "Florets in a slow-cooked spice base.", image: "", prices: pickleSizes(160, 300) },
  { name: "Pudina Pickle", category: "Pickles", description: "Cool mint balanced with warm Andhra spices.", image: "", prices: pickleSizes(170, 320) },
  { name: "Mango Turumu Pickle", category: "Pickles", description: "Grated raw mango — sharp, tangy, addictive.", image: "", prices: pickleSizes(200, 380) },
  { name: "Amla Pickle", category: "Pickles", description: "Indian gooseberry preserved with traditional masalas.", image: "", prices: pickleSizes(200, 380) },
  { name: "Mango Avakaya Pickle", category: "Pickles", badge: "Best Seller", description: "The legendary Andhra avakaya — bold, bright, beloved.", image: "", prices: pickleSizes(200, 380) },
  { name: "Ginger Pickle", category: "Pickles", description: "Fresh ginger steeped in tamarind and jaggery.", image: "", prices: pickleSizes(250, 480) },
];

export const featured: Product[] = [
  sweets[0], pickles[12], sweets[6], pickles[6], sweets[15], pickles[2], sweets[14], pickles[0],
];
