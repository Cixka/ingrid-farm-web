export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  author: string;
  date: string;
  readTime: number;
}

export const blogPosts: BlogPost[] = [
  {
    id: '1',
    slug: 'health-benefits-of-spinach',
    title: 'Why Fresh Spinach Should Be in Every Kenyan Kitchen',
    excerpt: 'Spinach is one of the most nutrient-dense vegetables available. Discover why Limuru-grown spinach from INGRIDGREEN is a must-have for your family.',
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=800&q=80',
    category: 'Vegetables',
    author: 'INGRIDGREEN Team',
    date: 'March 10, 2026',
    readTime: 4,
    content: `Fresh spinach is packed with iron, calcium, vitamins A, C, and K. It is one of the most powerful leafy greens you can add to your diet.

## Why Kenyan-Grown Spinach is Special

Spinach grown in the cool highlands of Limuru and Kinangop benefits from rich volcanic soil and clean mountain water. This gives it a deeper green colour and higher nutrient density compared to imported alternatives.

## Health Benefits

- **Iron-rich**: Supports healthy blood and energy levels, especially important for growing children and pregnant women.
- **Vitamin K**: Essential for bone health and blood clotting.
- **Antioxidants**: Lutein and zeaxanthin protect your eyes from damage.
- **Low calorie**: A full bunch has under 50 calories, great for weight management.

## How to Use It

Spinach works in almost everything: stir-fries, soups, smoothies, omelettes, and even chapati dough. Blanch it quickly to preserve nutrients, or eat it raw in salads.

## Order Fresh Spinach Today

INGRIDGREEN sources spinach directly from certified farms and delivers it to your door within 24 to 48 hours. At just KSh 50 per bunch, it is one of the best-value superfoods on the market.`,
  },
  {
    id: '2',
    slug: 'guide-to-chinese-sauces',
    title: 'A Beginner\'s Guide to Chinese Sauces & How to Use Them',
    excerpt: 'Soy sauce, oyster sauce, hoisin, black bean. Chinese cooking relies on bold sauces. Here is how to use each one in your everyday cooking.',
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=80',
    category: 'Chinese Food',
    author: 'INGRIDGREEN Team',
    date: 'March 8, 2026',
    readTime: 6,
    content: `Chinese cuisine is built on a foundation of bold, complex sauces. If you have ever wondered what makes a stir-fry taste restaurant-quality, the answer is almost always the sauce.

## The Essential Chinese Sauces

### Soy Sauce (酱油)
The backbone of Chinese cooking. Light soy sauce adds saltiness and umami. Dark soy sauce adds colour and a slightly sweet depth. Use light for marinades and dipping; dark for braising and fried rice.

### Oyster Sauce (蚝油)
Thick, rich, and slightly sweet. Perfect for stir-fried vegetables, beef dishes, and noodles. A tablespoon transforms plain greens into something special.

### Hoisin Sauce (海鲜酱)
Sweet and fragrant. Think of it as Chinese BBQ sauce. Use it as a glaze for roasted meats, in Peking duck wraps, or as a dipping sauce.

### Black Bean Sauce (豆豉酱)
Fermented black beans give this sauce a deep, salty, earthy flavour. Excellent with fish, pork ribs, and tofu.

### Sesame Oil (芝麻油)
Not a cooking oil but a finishing oil. A few drops at the end of cooking adds a nutty aroma that elevates any dish.

## Stocking Your Pantry

You do not need all of them at once. Start with soy sauce and oyster sauce. Those two alone will cover 80% of Chinese recipes. INGRIDGREEN stocks all major brands at competitive prices, delivered to your door.`,
  },
  {
    id: '3',
    slug: 'our-farm-in-limuru',
    title: 'Meet Our Farm in Limuru, Where It All Begins',
    excerpt: 'Nestled in the cool green highlands of Limuru, the INGRIDGREEN farm is where we grow the fresh produce that reaches your table. Here is a look inside.',
    image: '/ingrid-farm.png',
    category: 'Farm Life',
    author: 'INGRIDGREEN Team',
    date: 'March 5, 2026',
    readTime: 3,
    content: `Limuru sits at over 2,200 metres above sea level in Kiambu County. That altitude makes all the difference. The cool temperatures, reliable rainfall, and rich volcanic soil create some of the best growing conditions in East Africa. This is where INGRIDGREEN's farm calls home.

## What We Grow

Our farm produces a wide variety of crops throughout the year. You will find rows of fresh spinach, kale, and sukuma wiki alongside tomatoes, carrots, capsicum, and spring onions. We also grow herbs like dhania (coriander), parsley, and mint, all harvested by hand at peak freshness.

Seasonal crops include cabbages, broccoli, cauliflower, and French beans, which thrive in Limuru's cool climate. We rotate our crops carefully to keep the soil healthy and productive season after season.

## From Farm to Your Door

Everything grown on our farm is harvested in the early morning and packed the same day. Orders placed before noon are typically delivered to Nairobi and surrounding areas within 24 hours. The spinach on your plate was still in the ground yesterday.

## Our Farming Approach

We use minimal chemical inputs and prioritise natural composting and crop rotation. Our goal is to grow food the way it should be grown, with care for the soil, the environment, and the people who eat it.

## Come Visit Us

We welcome visits from customers, schools, and community groups who want to see where their food comes from. Get in touch at info@ingridgreen.co.ke to arrange a farm visit.`,
  },
  {
    id: '4',
    slug: 'how-to-cook-perfect-noodles',
    title: 'How to Cook Perfect Chinese Noodles Every Time',
    excerpt: 'Soggy or clumped noodles are a thing of the past. Master the technique for perfectly cooked egg noodles, rice noodles, and glass noodles.',
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80',
    category: 'Chinese Food',
    author: 'INGRIDGREEN Team',
    date: 'March 2, 2026',
    readTime: 5,
    content: `Noodles are the heart of Chinese cuisine but cooking them perfectly requires knowing a few key techniques that most recipes skip over.

## Types of Noodles and Their Cooking Times

### Egg Noodles (鸡蛋面)
Fresh: 2 to 3 minutes in boiling water. Dried: 4 to 5 minutes. They should be tender but still have a slight bite.

### Rice Noodles (米粉)
Thin rice noodles: soak in warm water for 20 minutes, then stir-fry directly. Thick rice noodles (like for Pad Thai): boil 6 to 8 minutes.

### Glass Noodles / Vermicelli (粉丝)
Soak in cold water for 15 minutes. They cook very quickly in hot dishes, just 1 to 2 minutes in a wok.

### Instant Noodles
Follow the packet, but always discard the flavour sachet and make your own broth. It is healthier and tastier.

## The Golden Rules

1. **Use a large pot** with plenty of water. Noodles need room to move.
2. **Salt the water** generously before adding noodles.
3. **Stir immediately** after adding to prevent clumping.
4. **Rinse with cold water** after draining if you are stir-frying. This stops cooking and removes excess starch.
5. **Toss with a little oil** if not using immediately.

## Shop Noodles at INGRIDGREEN

We stock over 15 varieties of Chinese noodles, from premium egg noodles to glass vermicelli, all at great prices with fast delivery.`,
  },
  {
    id: '5',
    slug: 'seasonal-fruits-kenya',
    title: 'Kenya\'s Best Seasonal Fruits and When to Buy Them',
    excerpt: 'Mangoes in January, avocados in April, passion fruit year-round. Knowing Kenya\'s fruit seasons means better taste and lower prices.',
    image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?w=800&q=80',
    category: 'Fruits',
    author: 'INGRIDGREEN Team',
    date: 'February 28, 2026',
    readTime: 4,
    content: `Kenya's diverse climate zones mean that different fruits peak at different times of year. Buying in season means better flavour, higher nutrition, and lower prices.

## Kenya's Fruit Calendar

### January to March: Mango Season
This is the best time for mangoes. Apple mangoes from Embu and Machakos are at their sweetest. Prices drop significantly during peak season.

### April to June: Avocado Season
Hass avocados from Murang'a and Kiambu are at their creamiest. This is also when passion fruit is most abundant.

### July to September: Citrus Season
Oranges, lemons, and tangerines from the Coast and Rift Valley are at their best. Great for juicing and vitamin C boosts during the cold months.

### October to December: Pineapple and Watermelon
Pineapples from Thika and watermelons from Kajiado are at peak sweetness heading into the festive season.

## Year-Round Fruits

Bananas, passion fruit, and pawpaw are available throughout the year in Kenya, making them reliable staples for your weekly shop.

## INGRIDGREEN Fruit Guarantee

We source fruits at peak ripeness and deliver within 24 hours. If your fruit arrives damaged or unripe, we will replace it with no questions asked.`,
  },
  {
    id: '6',
    slug: 'spices-for-kenyan-cooking',
    title: '10 Essential Spices for Kenyan and Chinese Cooking',
    excerpt: 'From pilau masala to five-spice powder, these 10 spices will transform your cooking. Stock your pantry right and every meal becomes an adventure.',
    image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=800&q=80',
    category: 'Spices',
    author: 'INGRIDGREEN Team',
    date: 'February 25, 2026',
    readTime: 5,
    content: `A well-stocked spice rack is the difference between a good cook and a great one. Here are the 10 spices that bridge Kenyan and Chinese cooking beautifully.

## For Kenyan Cooking

### 1. Pilau Masala
The soul of Kenyan pilau. A blend of cumin, coriander, cardamom, cloves, and black pepper. Buy whole and grind fresh for the best flavour.

### 2. Turmeric (Manjano)
Used in curries, rice, and stews. Anti-inflammatory properties make it a health powerhouse. A little goes a long way.

### 3. Coriander Seeds
Toasted and ground, coriander adds a citrusy warmth to meat dishes and vegetable stews.

### 4. Cumin (Jeera)
Essential for nyama choma marinades and bean dishes. Works equally well in Chinese cooking.

### 5. Cardamom (Iliki)
Used in chai, pilau, and biryani. Green cardamom is milder; black is smokier and more intense.

## For Chinese Cooking

### 6. Five-Spice Powder (五香粉)
Star anise, cloves, cinnamon, Sichuan pepper, and fennel seeds. The defining spice blend of Chinese cuisine.

### 7. Sichuan Peppercorns (花椒)
Not actually pepper. Creates a unique numbing, tingly sensation. Essential for mapo tofu and kung pao dishes.

### 8. Star Anise (八角)
Used in braised meats, soups, and spiced teas. Also a key ingredient in pilau masala.

### 9. White Pepper (白胡椒)
Milder and more floral than black pepper. Used in soups, dumplings, and marinades.

### 10. Dried Chilli Flakes
Both cuisines love heat. Kenyan-style uses whole dried chillies; Chinese cooking uses chilli oil and flakes.

All 10 are available at INGRIDGREEN with same-day delivery in Nairobi.`,
  },
  {
    id: '7',
    slug: 'mpesa-online-shopping-guide',
    title: 'How to Shop Online and Pay with M-Pesa in Kenya',
    excerpt: 'M-Pesa makes online shopping simple and safe. Here\'s a step-by-step guide to placing your first order on INGRIDGREEN using M-Pesa.',
    image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&q=80',
    category: 'Shopping Guide',
    author: 'INGRIDGREEN Team',
    date: 'February 20, 2026',
    readTime: 3,
    content: `M-Pesa is Kenya's most trusted payment method and INGRIDGREEN makes it the easiest way to pay for your groceries online.

## Step-by-Step: Ordering on INGRIDGREEN

### Step 1: Browse and Add to Cart
Visit ingridgreen.co.ke and browse over 500 products. Click "Add to Cart" on anything you want. Your cart saves automatically.

### Step 2: Go to Checkout
Click the cart icon and then "Proceed to Checkout". No account needed, just enter your delivery details.

### Step 3: Enter Delivery Info
Fill in your name, phone number, and delivery address. We deliver to all major towns in Kenya.

### Step 4: Select M-Pesa
Choose "M-Pesa" as your payment method. Enter your M-Pesa registered phone number (07XX or 01XX format).

### Step 5: Confirm the STK Push
You will receive an M-Pesa prompt on your phone. Enter your M-Pesa PIN to confirm. The payment is processed instantly.

### Step 6: Order Confirmed
You will see an order confirmation with your order number. You will also receive an SMS confirmation.

## Is It Safe?

Yes. INGRIDGREEN uses Safaricom's official Daraja API for all M-Pesa transactions. We never store your PIN or M-Pesa credentials.

## Other Payment Options

We also accept Airtel Money, debit/credit cards (Visa, Mastercard), and bank transfer for larger orders.`,
  },
  {
    id: '8',
    slug: 'dairy-eggs-nutrition-guide',
    title: 'Fresh Eggs and Dairy: What to Look for When Buying',
    excerpt: 'Not all eggs and dairy are equal. Learn how to spot the freshest eggs, best milk, and quality yoghurt, and why farm-fresh always wins.',
    image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&q=80',
    category: 'Dairy & Eggs',
    author: 'INGRIDGREEN Team',
    date: 'February 15, 2026',
    readTime: 4,
    content: `Eggs and dairy are kitchen staples but quality varies enormously. Here is how to make sure you are getting the best.

## How to Tell if Eggs Are Fresh

### The Float Test
Place an egg in a bowl of water. Fresh eggs sink and lie flat. Older eggs stand upright. Eggs that float should be discarded.

### The Crack Test
Fresh eggs have a firm, round yolk that sits high. The white is thick and does not spread much. Old eggs have flat yolks and watery whites.

### Shell Appearance
Farm-fresh eggs often have slight imperfections and varying colours. That is normal and actually a good sign. Perfectly uniform eggs are usually from battery farms.

## Free-Range vs. Caged Eggs

Free-range hens produce eggs with deeper orange yolks, higher omega-3 content, and better flavour. INGRIDGREEN sources exclusively from free-range farms in Kiambu and Nakuru.

## Fresh Milk vs. UHT

Fresh (pasteurised) milk tastes better and retains more nutrients, but has a shorter shelf life of 3 to 5 days. UHT lasts months but loses some vitamins in the heat treatment process.

For daily use, fresh milk is the better choice. INGRIDGREEN delivers fresh milk from Brookside and local dairy cooperatives every morning.

## Yoghurt Quality

Look for yoghurt with live cultures (it will say "contains live cultures" on the label). Avoid products with more than 5 ingredients. The simpler, the better.`,
  },
  {
    id: '9',
    slug: 'grains-legumes-kenyan-diet',
    title: 'Grains & Legumes: The Backbone of the Kenyan Diet',
    excerpt: 'Ugali, githeri, lentil soup. Grains and legumes have fed Kenya for generations. Here is why they deserve a bigger place in your modern diet.',
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=800&q=80',
    category: 'Grains',
    author: 'INGRIDGREEN Team',
    date: 'February 10, 2026',
    readTime: 5,
    content: `Long before superfoods became a trend, Kenyan grandmothers were cooking some of the most nutritionally complete meals on the planet, built on grains and legumes.

## The Kenyan Grain Staples

### Maize (Mahindi)
The foundation of ugali, Kenya's national dish. White maize flour (unga) is a daily staple for millions. Whole maize is also used in githeri and roasted as a snack.

### Millet (Wimbi)
One of the most nutritious grains available. High in iron, calcium, and fibre. Wimbi porridge is a traditional breakfast that is making a comeback for good reason.

### Sorghum (Mtama)
Drought-resistant and highly nutritious. Used in porridge, traditional beer, and increasingly in health foods. Gluten-free and great for people with wheat sensitivity.

## The Legume Powerhouses

### Beans (Maharagwe)
Red kidney beans, black-eyed peas, and borlotti beans are protein powerhouses. Combined with ugali, they form a complete protein with no meat needed.

### Lentils (Dengu)
Fast-cooking and incredibly versatile. Green grams (ndengu) are a Kenyan favourite, stewed with coconut milk and spices. Both delicious and nutritious.

### Chickpeas (Dengu la Kihindi)
Growing in popularity in Kenya. High in protein and fibre, great in curries, salads, and roasted as a snack.

## Why They're Better Than You Think

Grains and legumes are cheap, filling, high in fibre, and have a low glycaemic index. They keep you full longer and do not spike blood sugar. They are also incredibly sustainable to grow.

INGRIDGREEN stocks over 20 varieties of grains and legumes, sourced directly from farms in the Rift Valley and Eastern Kenya.`,
  },
  {
    id: '10',
    slug: 'meal-prep-tips-busy-families',
    title: '5 Meal Prep Tips for Busy Kenyan Families',
    excerpt: 'Between work, school runs, and traffic, cooking every day is tough. These 5 meal prep strategies will save you time and money every week.',
    image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&q=80',
    category: 'Cooking Tips',
    author: 'INGRIDGREEN Team',
    date: 'February 5, 2026',
    readTime: 4,
    content: `Life in Nairobi moves fast. Between the morning commute, school runs, and evening traffic, finding time to cook a fresh meal every day is a real challenge. Meal prep is the solution.

## Tip 1: Batch Cook Your Grains

Cook a large pot of rice, ugali, or boiled potatoes on Sunday. These keep well in the fridge for 4 to 5 days and form the base of multiple meals throughout the week.

## Tip 2: Pre-Chop Your Vegetables

Spend 30 minutes on Sunday washing, peeling, and chopping onions, tomatoes, carrots, and greens. Store in airtight containers. This alone cuts weeknight cooking time in half.

## Tip 3: Make a Big Batch of Beans

Beans take time to cook but keep well. Cook a large pot, portion into containers, and freeze half. Defrost as needed and they taste just as good.

## Tip 4: Marinate Meat in Advance

Marinate chicken, beef, or fish on Sunday and store in the fridge. By Monday evening, it is ready to cook in under 15 minutes. Soy sauce, garlic, ginger, and a little oil is all you need.

## Tip 5: Order Smart with INGRIDGREEN

Plan your week's meals before ordering. INGRIDGREEN's category pages make it easy to shop by meal type. Order once, cook all week. We deliver to your door so you skip the market entirely.

## Sample Weekly Meal Plan

- **Monday**: Stir-fried vegetables with egg noodles
- **Tuesday**: Beans and ugali with sukuma wiki
- **Wednesday**: Chicken stew with rice (using Sunday's marinated chicken)
- **Thursday**: Lentil soup with chapati
- **Friday**: Fried rice with mixed vegetables and soy sauce
- **Weekend**: Try something new from our Chinese food range

Order everything you need for the week in one go at INGRIDGREEN.`,
  },
];

export const getBlogPost = (slug: string) => blogPosts.find((p) => p.slug === slug);
