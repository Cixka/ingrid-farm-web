// INGRIDGREEN LIMITED - Product Catalog (50 products total)
export interface Product {
  id: string;
  name_en: string;
  name_sw: string;
  name_zh: string;
  price: number;
  unit: string;
  category: string;
  stock_quantity: number;
  is_featured: boolean;
  images: string[];
  description_en: string;
}

export const mockProducts: Product[] = [

  // VEGETABLES (8)
  { id:'v001', name_en:'Fresh Spinach', name_sw:'Mchicha Safi', name_zh:'新鲜菠菜', price:50, unit:'bunch', category:'vegetables', stock_quantity:200, is_featured:true, images:['https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80'], description_en:'Tender dark-green leaves grown in Limuru highlands.' },
  { id:'v002', name_en:'Tomatoes', name_sw:'Nyanya', name_zh:'西红柿', price:80, unit:'kg', category:'vegetables', stock_quantity:300, is_featured:true, images:['https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=400&q=80'], description_en:'Firm red tomatoes sourced from Meru and Kirinyaga farms.' },
  { id:'v003', name_en:'Kale (Sukuma Wiki)', name_sw:'Sukuma Wiki', name_zh:'羽衣甘蓝', price:30, unit:'bunch', category:'vegetables', stock_quantity:400, is_featured:true, images:['https://images.unsplash.com/photo-1524179091875-bf99a9a6af57?w=400&q=80'], description_en:'Collard greens known as sukuma wiki, meaning stretch the week in Swahili.' },
  { id:'v004', name_en:'Carrots', name_sw:'Karoti', name_zh:'胡萝卜', price:60, unit:'kg', category:'vegetables', stock_quantity:250, is_featured:false, images:['https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=400&q=80'], description_en:'Crunchy orange carrots from the Kinangop plateau.' },
  { id:'v005', name_en:'Onions', name_sw:'Vitunguu', name_zh:'洋葱', price:90, unit:'kg', category:'vegetables', stock_quantity:500, is_featured:false, images:['https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=400&q=80'], description_en:'Red bulb onions from Kajiado, a cooking essential.' },
  { id:'v006', name_en:'Bok Choy', name_sw:'Bok Choy', name_zh:'小白菜', price:90, unit:'bunch', category:'vegetables', stock_quantity:120, is_featured:true, images:['https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=80'], description_en:'Tender bok choy, a staple in Chinese stir fry cooking.' },
  { id:'v007', name_en:'Moringa Leaves', name_sw:'Majani ya Moringa', name_zh:'辣木叶', price:60, unit:'bunch', category:'vegetables', stock_quantity:300, is_featured:true, images:['https://images.unsplash.com/photo-1556801712-76c8eb07bbc9?w=400&q=80'], description_en:'Moringa leaves packed with iron, calcium and all nine essential amino acids.' },
  { id:'v008', name_en:'Amaranth (Terere)', name_sw:'Terere', name_zh:'苋菜', price:30, unit:'bunch', category:'vegetables', stock_quantity:300, is_featured:false, images:['https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400&q=80'], description_en:'Terere amaranth greens, a traditional Kenyan leafy vegetable high in iron.' },

  // FRUITS (7)
  { id:'f001', name_en:'Mango', name_sw:'Embe', name_zh:'芒果', price:50, unit:'piece', category:'fruits', stock_quantity:300, is_featured:true, images:['https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80'], description_en:'Sweet Ngowe mangoes from the Coast region, juicy and fibre-free.' },
  { id:'f002', name_en:'Avocado', name_sw:'Parachichi', name_zh:'牛油果', price:40, unit:'piece', category:'fruits', stock_quantity:400, is_featured:true, images:['https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&q=80'], description_en:'Creamy Hass avocados from Murang\'a, rich in healthy fats.' },
  { id:'f003', name_en:'Banana', name_sw:'Ndizi', name_zh:'香蕉', price:20, unit:'piece', category:'fruits', stock_quantity:500, is_featured:false, images:['https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400&q=80'], description_en:'Sweet Cavendish bananas from Mt. Elgon region.' },
  { id:'f004', name_en:'Passion Fruit', name_sw:'Matunda ya Passion', name_zh:'百香果', price:15, unit:'piece', category:'fruits', stock_quantity:400, is_featured:true, images:['https://images.unsplash.com/photo-1604495772376-9657f0035efb?w=400&q=80'], description_en:'Purple passion fruit from central Kenya highlands, tart and aromatic.' },
  { id:'f005', name_en:'Watermelon', name_sw:'Tikiti Maji', name_zh:'西瓜', price:200, unit:'piece', category:'fruits', stock_quantity:100, is_featured:false, images:['https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&q=80'], description_en:'Large sweet watermelons from Thika and Makueni farms.' },
  { id:'f006', name_en:'Pineapple', name_sw:'Nanasi', name_zh:'菠萝', price:120, unit:'piece', category:'fruits', stock_quantity:200, is_featured:false, images:['https://images.unsplash.com/photo-1519996529931-28324d5a630e?w=400&q=80'], description_en:'Sweet Smooth Cayenne pineapples from Thika.' },
  { id:'f007', name_en:'Papaya', name_sw:'Papai', name_zh:'木瓜', price:80, unit:'piece', category:'fruits', stock_quantity:250, is_featured:false, images:['https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=400&q=80'], description_en:'Ripe orange-fleshed papaya, rich in vitamin C and digestive enzymes.' },

  // GRAINS & LEGUMES (7)
  { id:'g001', name_en:'Ugali Flour (Maize)', name_sw:'Unga wa Ugali', name_zh:'玉米粉', price:130, unit:'2kg', category:'grains', stock_quantity:500, is_featured:true, images:['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80'], description_en:'Finely milled white maize flour for making ugali, the Kenyan staple.' },
  { id:'g002', name_en:'Dry Beans (Nyayo)', name_sw:'Maharagwe ya Nyayo', name_zh:'花豆', price:150, unit:'kg', category:'grains', stock_quantity:400, is_featured:false, images:['https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&q=80'], description_en:'Nyayo beans, a popular Kenyan variety with a creamy texture when cooked.' },
  { id:'g003', name_en:'Green Grams (Ndengu)', name_sw:'Ndengu', name_zh:'绿豆', price:140, unit:'kg', category:'grains', stock_quantity:350, is_featured:false, images:['https://images.unsplash.com/photo-1515543904379-3d757afe72e4?w=400&q=80'], description_en:'Whole green mung beans, used in stews and sprouted for salads.' },
  { id:'g004', name_en:'Lentils (Dengu)', name_sw:'Dengu', name_zh:'扁豆', price:160, unit:'kg', category:'grains', stock_quantity:300, is_featured:false, images:['https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&q=80'], description_en:'Red and brown lentils, quick to cook and high in protein.' },
  { id:'g005', name_en:'Rice (Pishori)', name_sw:'Mchele wa Pishori', name_zh:'皮绍里香米', price:220, unit:'kg', category:'grains', stock_quantity:400, is_featured:true, images:['https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=400&q=80'], description_en:'Aromatic Pishori rice from Mwea, Kenya\'s most prized rice variety.' },
  { id:'g006', name_en:'Sorghum Flour', name_sw:'Unga wa Mtama', name_zh:'高粱粉', price:120, unit:'kg', category:'grains', stock_quantity:200, is_featured:false, images:['https://images.unsplash.com/photo-1547592180-85f173990554?w=400&q=80'], description_en:'Whole grain sorghum flour, gluten-free and used in traditional porridge.' },
  { id:'g007', name_en:'Chickpeas', name_sw:'Dengu Kubwa', name_zh:'鹰嘴豆', price:180, unit:'kg', category:'grains', stock_quantity:250, is_featured:false, images:['https://images.unsplash.com/photo-1603569283847-aa295f0d016a?w=400&q=80'], description_en:'Dried chickpeas for making hummus, curries and stews.' },

  // CHINESE SAUCES (7)
  { id:'s001', name_en:'Soy Sauce', name_sw:'Mchuzi wa Soya', name_zh:'酱油', price:280, unit:'500ml', category:'sauces', stock_quantity:300, is_featured:true, images:['https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80'], description_en:'Dark soy sauce for marinades, stir fries and dipping.' },
  { id:'s002', name_en:'Oyster Sauce', name_sw:'Mchuzi wa Chaza', name_zh:'蚝油', price:320, unit:'300ml', category:'sauces', stock_quantity:200, is_featured:true, images:['https://images.unsplash.com/photo-1607631568010-a87245c0daf8?w=400&q=80'], description_en:'Rich oyster sauce that adds depth to stir fries and braised dishes.' },
  { id:'s003', name_en:'Hoisin Sauce', name_sw:'Mchuzi wa Hoisin', name_zh:'海鲜酱', price:350, unit:'300ml', category:'sauces', stock_quantity:150, is_featured:false, images:['https://images.unsplash.com/photo-1625944525533-473f1a3d54e7?w=400&q=80'], description_en:'Sweet and savoury hoisin sauce for Peking duck and spring rolls.' },
  { id:'s004', name_en:'Sesame Oil', name_sw:'Mafuta ya Sesame', name_zh:'芝麻油', price:400, unit:'250ml', category:'sauces', stock_quantity:200, is_featured:true, images:['https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=400&q=80'], description_en:'Toasted sesame oil for finishing noodles, soups and salads.' },
  { id:'s005', name_en:'Chili Bean Paste (Doubanjiang)', name_sw:'Pilipili ya Maharagwe', name_zh:'豆瓣酱', price:380, unit:'200g', category:'sauces', stock_quantity:150, is_featured:false, images:['https://images.unsplash.com/photo-1534483509719-3feaee7c30da?w=400&q=80'], description_en:'Spicy fermented bean paste from Sichuan, the base of mapo tofu.' },
  { id:'s006', name_en:'Rice Vinegar', name_sw:'Siki ya Mchele', name_zh:'米醋', price:250, unit:'500ml', category:'sauces', stock_quantity:200, is_featured:false, images:['https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400&q=80'], description_en:'Mild rice vinegar for dressings, dipping sauces and pickling.' },
  { id:'s007', name_en:'Black Bean Sauce', name_sw:'Mchuzi wa Maharagwe Meusi', name_zh:'黑豆酱', price:300, unit:'250ml', category:'sauces', stock_quantity:180, is_featured:false, images:['https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80'], description_en:'Fermented black bean sauce for stir fries and steamed fish.' },

  // NOODLES & PASTA (6)
  { id:'n001', name_en:'Instant Noodles (Indomie)', name_sw:'Noodles za Haraka', name_zh:'方便面', price:25, unit:'pack', category:'noodles', stock_quantity:1000, is_featured:true, images:['https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80'], description_en:'Indomie instant noodles, the most popular brand in Kenya.' },
  { id:'n002', name_en:'Egg Noodles', name_sw:'Noodles za Yai', name_zh:'鸡蛋面', price:180, unit:'400g', category:'noodles', stock_quantity:300, is_featured:false, images:['https://images.unsplash.com/photo-1617093727343-374698b1b08d?w=400&q=80'], description_en:'Dried egg noodles for soups, stir fries and chow mein.' },
  { id:'n003', name_en:'Rice Noodles', name_sw:'Noodles za Mchele', name_zh:'米粉', price:200, unit:'400g', category:'noodles', stock_quantity:250, is_featured:false, images:['https://images.unsplash.com/photo-1555126634-323283e090fa?w=400&q=80'], description_en:'Flat rice noodles for pad thai, pho and stir fries.' },
  { id:'n004', name_en:'Glass Noodles (Vermicelli)', name_sw:'Noodles za Glasi', name_zh:'粉丝', price:160, unit:'200g', category:'noodles', stock_quantity:300, is_featured:false, images:['https://images.unsplash.com/photo-1591814468924-caf88d1232e1?w=400&q=80'], description_en:'Mung bean glass noodles that turn translucent when cooked.' },
  { id:'n005', name_en:'Udon Noodles', name_sw:'Noodles za Udon', name_zh:'乌冬面', price:250, unit:'400g', category:'noodles', stock_quantity:200, is_featured:true, images:['https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400&q=80'], description_en:'Thick chewy Japanese udon noodles for hot soups and stir fries.' },
  { id:'n006', name_en:'Soba Noodles', name_sw:'Noodles za Soba', name_zh:'荞麦面', price:280, unit:'300g', category:'noodles', stock_quantity:150, is_featured:false, images:['https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80'], description_en:'Buckwheat soba noodles served cold with dipping sauce or in hot broth.' },

  // SPICES & HERBS (6)
  { id:'sp001', name_en:'Pilipili Hoho (Chili Powder)', name_sw:'Pilipili Hoho Unga', name_zh:'辣椒粉', price:80, unit:'100g', category:'spices', stock_quantity:400, is_featured:false, images:['https://images.unsplash.com/photo-1583119022894-919a68a3d0e3?w=400&q=80'], description_en:'Ground red chili powder, a staple spice in Kenyan cooking.' },
  { id:'sp002', name_en:'Turmeric', name_sw:'Manjano', name_zh:'姜黄', price:90, unit:'100g', category:'spices', stock_quantity:350, is_featured:false, images:['https://images.unsplash.com/photo-1615485500704-8e990f9900f7?w=400&q=80'], description_en:'Bright yellow turmeric powder for curries, rice and health drinks.' },
  { id:'sp003', name_en:'Cumin Seeds', name_sw:'Bizari ya Cumin', name_zh:'孜然', price:100, unit:'100g', category:'spices', stock_quantity:300, is_featured:false, images:['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80'], description_en:'Whole cumin seeds for tempering in curries and rice dishes.' },
  { id:'sp004', name_en:'Coriander Seeds', name_sw:'Giligilani', name_zh:'香菜籽', price:80, unit:'100g', category:'spices', stock_quantity:300, is_featured:false, images:['https://images.unsplash.com/photo-1506368249639-73a05d6f6488?w=400&q=80'], description_en:'Whole coriander seeds, ground for curries or used whole in pickling.' },
  { id:'sp005', name_en:'Star Anise', name_sw:'Anisi ya Nyota', name_zh:'八角', price:150, unit:'50g', category:'spices', stock_quantity:200, is_featured:true, images:['https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=400&q=80'], description_en:'Whole star anise pods used in Chinese braised meats and spice blends.' },
  { id:'sp006', name_en:'Ginger (Fresh)', name_sw:'Tangawizi', name_zh:'生姜', price:60, unit:'250g', category:'spices', stock_quantity:500, is_featured:true, images:['https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&q=80'], description_en:'Fresh ginger root from coastal Kenya, used in cooking and tea.' },

  // DAIRY & EGGS (5)
  { id:'d001', name_en:'Fresh Milk', name_sw:'Maziwa Safi', name_zh:'鲜牛奶', price:65, unit:'500ml', category:'dairy', stock_quantity:300, is_featured:true, images:['https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80'], description_en:'Fresh whole milk from Limuru dairy farms, pasteurised daily.' },
  { id:'d002', name_en:'Eggs (Tray)', name_sw:'Mayai', name_zh:'鸡蛋', price:480, unit:'tray/30', category:'dairy', stock_quantity:200, is_featured:true, images:['https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&q=80'], description_en:'Free-range eggs from Kiambu farms, 30 per tray.' },
  { id:'d003', name_en:'Yoghurt (Plain)', name_sw:'Mtindi', name_zh:'酸奶', price:120, unit:'500ml', category:'dairy', stock_quantity:200, is_featured:false, images:['https://images.unsplash.com/photo-1559598467-f8b76c8155d0?w=400&q=80'], description_en:'Plain fermented yoghurt, similar to traditional mtindi.' },
  { id:'d004', name_en:'Butter', name_sw:'Siagi', name_zh:'黄油', price:280, unit:'250g', category:'dairy', stock_quantity:150, is_featured:false, images:['https://images.unsplash.com/photo-1587486913049-53fc88980cfc?w=400&q=80'], description_en:'Unsalted butter from Kenyan dairy cooperatives.' },
  { id:'d005', name_en:'Quail Eggs', name_sw:'Mayai ya Kware', name_zh:'鹌鹑蛋', price:200, unit:'24 pack', category:'dairy', stock_quantity:150, is_featured:true, images:['https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=400&q=80'], description_en:'Small speckled quail eggs, popular in Chinese cuisine and salads.' },

  // MEAT & SEAFOOD (4)
  { id:'m001', name_en:'Tilapia (Fresh)', name_sw:'Sato', name_zh:'罗非鱼', price:350, unit:'kg', category:'meat', stock_quantity:150, is_featured:true, images:['https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=400&q=80'], description_en:'Fresh tilapia from Lake Victoria, cleaned and ready to cook.' },
  { id:'m002', name_en:'Chicken (Whole)', name_sw:'Kuku Mzima', name_zh:'整鸡', price:650, unit:'piece', category:'meat', stock_quantity:100, is_featured:true, images:['https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?w=400&q=80'], description_en:'Free-range whole chicken from local Kenyan farms.' },
  { id:'m003', name_en:'Beef (Stewing)', name_sw:'Nyama ya Ng\'ombe', name_zh:'炖牛肉', price:700, unit:'kg', category:'meat', stock_quantity:100, is_featured:false, images:['https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&q=80'], description_en:'Bone-in beef cuts for slow cooking and stews.' },
  { id:'m004', name_en:'Prawns (Frozen)', name_sw:'Kamba', name_zh:'虾', price:900, unit:'500g', category:'meat', stock_quantity:80, is_featured:true, images:['https://images.unsplash.com/photo-1615937657715-bc7b4b7962c1?w=400&q=80'], description_en:'Frozen tiger prawns from the Kenyan coast, deveined and ready to cook.' },

];

export const CATEGORIES = [
  { id: 'vegetables', slug: 'vegetables', icon: '🥬', name_en: 'Vegetables', name_sw: 'Mboga', name_zh: '蔬菜', image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80' },
  { id: 'fruits',     slug: 'fruits',     icon: '🍎', name_en: 'Fruits',     name_sw: 'Matunda', name_zh: '水果', image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=400&q=80' },
  { id: 'grains',     slug: 'grains',     icon: '🌾', name_en: 'Grains & Legumes', name_sw: 'Nafaka', name_zh: '谷物', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80' },
  { id: 'sauces',     slug: 'sauces',     icon: '🫙', name_en: 'Chinese Sauces', name_sw: 'Michuzi', name_zh: '酱料', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&q=80' },
  { id: 'noodles',    slug: 'noodles',    icon: '🍜', name_en: 'Noodles & Pasta', name_sw: 'Noodles', name_zh: '面条', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400&q=80' },
  { id: 'spices',     slug: 'spices',     icon: '🌶️', name_en: 'Spices & Herbs', name_sw: 'Viungo', name_zh: '香料', image: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=400&q=80' },
  { id: 'dairy',      slug: 'dairy',      icon: '🥛', name_en: 'Dairy & Eggs', name_sw: 'Maziwa', name_zh: '乳制品', image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400&q=80' },
  { id: 'meat',       slug: 'meat',       icon: '🥩', name_en: 'Meat & Seafood', name_sw: 'Nyama', name_zh: '肉类', image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=400&q=80' },
];

export const getFeaturedMockProducts = () => mockProducts.filter(p => p.is_featured);

export const getMockProductsByCategory = (category: string) =>
  (!category || category === 'all') ? mockProducts : mockProducts.filter(p => p.category === category);

export const getMockProductById = (id: string) => mockProducts.find(p => p.id === id);
