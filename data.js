// Sample data for the Squad Kitty prototype.
// Every restaurant, dish, price, slot, deal and coupon here is INVENTED sample data.
// The shapes follow the documented structuredContent of the Swiggy MCP tools
// (mcp.swiggy.com/builders/docs/reference, read 21 Dec 2026).
window.SAMPLE = {
  // Approximate coordinates of the FORE School of Management area, Qutab Institutional Area, New Delhi.
  // Places students can pick. Coordinates are approximate (to about 300 m) and are only used for demo distances.
  addresses: [
    { id: "addr-sample-pg", kind: "saved", label: "PG, Katwaria Sarai", line: "Lane 3, Katwaria Sarai, New Delhi", latitude: 28.5418, longitude: 77.1854 },
    { id: "addr-sample-gate", kind: "saved", label: "FORE campus gate", line: "B-18, Qutab Institutional Area, New Delhi", latitude: 28.5433, longitude: 77.1866 },
    { id: "addr-sample-rajhans", kind: "saved", label: "Rajhans Hostel", line: "Katwaria Sarai, New Delhi", latitude: 28.5427, longitude: 77.1838 },
    { id: "addr-sample-ber", kind: "saved", label: "Flat, Ber Sarai", line: "Near JNU Old Campus, New Delhi", latitude: 28.5468, longitude: 77.1818 },
    { id: "addr-sample-jia", kind: "saved", label: "PG, Jia Sarai", line: "Near IIT Delhi, New Delhi", latitude: 28.5459, longitude: 77.1912 },
    { id: "area-iit-gate", kind: "area", label: "IIT Delhi Main Gate", line: "Hauz Khas, New Delhi", latitude: 28.5440, longitude: 77.1985 },
    { id: "area-munirka", kind: "area", label: "Munirka", line: "Munirka Village, New Delhi", latitude: 28.5552, longitude: 77.1729 },
    { id: "area-hkv", kind: "area", label: "Hauz Khas Village", line: "Hauz Khas, New Delhi", latitude: 28.5535, longitude: 77.1944 },
    { id: "area-green-park", kind: "area", label: "Green Park", line: "Green Park Market, New Delhi", latitude: 28.5598, longitude: 77.2066 },
    { id: "area-malviya", kind: "area", label: "Malviya Nagar", line: "Malviya Nagar, New Delhi", latitude: 28.5355, longitude: 77.2103 },
    { id: "area-saket", kind: "area", label: "Saket", line: "Saket District Centre, New Delhi", latitude: 28.5285, longitude: 77.2190 },
    { id: "area-mehrauli", kind: "area", label: "Mehrauli", line: "Mehrauli, New Delhi", latitude: 28.5216, longitude: 77.1832 },
    { id: "area-vasant-vihar", kind: "area", label: "Vasant Vihar", line: "Basant Lok Market, New Delhi", latitude: 28.5582, longitude: 77.1606 }
  ],

  // 22 SAMPLE delivery restaurants. Names, menus, prices, ratings and offers are invented so that no real
  // restaurant's menu or prices are misrepresented. Photos are free-licence pictures of the dish type (see photos.js).
  food: (() => {
    const D = { drink: [["Masala Chaas", 39, true, "Drinks"], ["Coke (300 ml)", 40, true, "Drinks"], ["Sweet Lassi", 69, true, "Drinks"], ["Cold Coffee", 89, true, "Drinks"], ["Nimbu Shikanji", 49, true, "Drinks"]],
      sweet: [["Gulab Jamun (2 pcs)", 59, true, "Desserts"], ["Choco Lava Cake", 99, true, "Desserts"], ["Phirni", 69, true, "Desserts"], ["Brownie", 89, true, "Desserts"]] };
    const R = (id, name, photo, cuisines, rating, cost, area, km, eta, offer, tags, menu, extra = {}) => ({
      id: "sim-r-" + id, name, photo, art: { biryani: "biryani", pizza: "pizza", thali: "thali", noodles: "noodles", roll: "rolls", cake: "cake" }[photo] || "thali",
      cuisines, avgRating: rating, totalRatings: ["1K+", "2K+", "3K+", "5K+", "8K+"][id % 5], costForTwo: "₹" + cost + " for two", areaName: area, distanceKm: km, deliveryTimeMinutes: eta,
      veg: false, offer, availabilityStatus: "OPEN", tags, menu: [...menu, D.drink[id % 5], D.drink[(id + 2) % 5], D.sweet[id % 4]], ...extra });
    return [
      R(101, "Hostel Corner Biryani", "biryani", ["Biryani", "Mughlai"], 4.2, 400, "Katwaria Sarai", 0.9, 26, "Sample offer: free dessert above ₹999", ["biryani", "birthday", "farewell"], [["Chicken Dum Biryani", 229, false, "Mains", 1], ["Veg Dum Biryani", 189, true, "Mains", 1], ["Paneer Tikka Biryani", 219, true, "Mains"], ["Chicken 65 (8 pcs)", 199, false, "Starters", 1], ["Burani Raita", 49, true, "Sides"], ["Salan (300 ml)", 39, true, "Sides"]]),
      R(102, "Slice Theory Pizza", "pizza", ["Pizza", "Italian"], 4.1, 500, "Ber Sarai", 1.6, 32, "Sample offer: 20% off on 3+ pizzas", ["pizza", "birthday", "case-prep"], [["Margherita (medium)", 239, true, "Mains", 1], ["Farmhouse (medium)", 299, true, "Mains"], ["Chicken Tikka Pizza (medium)", 339, false, "Mains", 1], ["Garlic Breadsticks", 119, true, "Sides", 1], ["Peri Peri Fries", 109, true, "Sides"]]),
      R(103, "Punjabi Tadka Rasoi", "thali", ["North Indian", "Thalis"], 4.3, 350, "Katwaria Sarai", 0.6, 22, "Sample offer: ₹75 off above ₹599", ["north indian", "farewell", "case-prep"], [["Butter Chicken Thali", 239, false, "Mains", 1], ["Rajma Chawal Bowl", 149, true, "Mains", 1], ["Jain Dal Tadka Thali (no onion, garlic)", 179, true, "Mains"], ["Paneer Butter Masala Thali", 219, true, "Mains"], ["Butter Naan", 45, true, "Sides"]]),
      R(104, "Wok Box Express", "noodles", ["Chinese", "Asian"], 4.0, 300, "Qutab Institutional Area", 1.1, 28, "", ["chinese", "case-prep"], [["Veg Hakka Noodles", 149, true, "Mains", 1], ["Chicken Schezwan Fried Rice", 189, false, "Mains", 1], ["Chilli Paneer Rice Bowl", 199, true, "Mains"], ["Veg Spring Rolls", 119, true, "Starters"]]),
      R(105, "Midnight Rolls Co.", "roll", ["Rolls", "Fast Food"], 3.9, 250, "Ber Sarai", 2.3, 35, "", ["rolls", "case-prep"], [["Paneer Kathi Roll", 119, true, "Mains", 1], ["Chicken Kathi Roll", 139, false, "Mains", 1]], { availabilityStatus: "CLOSED", nextOpenTime: "Opens 7 PM" }),
      R(106, "Dosa Junction", "dosa", ["South Indian"], 4.2, 250, "Jia Sarai", 1.4, 24, "Sample offer: items at ₹99", ["south indian", "case-prep", "north indian"], [["Masala Dosa", 129, true, "Mains", 1], ["Mysore Masala Dosa", 149, true, "Mains"], ["Jain Plain Dosa (no onion, garlic)", 109, true, "Mains"], ["Medu Vada (2 pcs)", 79, true, "Starters"], ["Filter Coffee", 49, true, "Drinks"]]),
      R(107, "Momo Mania Katwaria", "momo", ["Momos", "Tibetan"], 4.1, 250, "Katwaria Sarai", 0.5, 20, "Sample offer: free dip on every plate", ["momos", "chinese", "case-prep"], [["Veg Steamed Momos (8 pcs)", 99, true, "Mains", 1], ["Chicken Steamed Momos (8 pcs)", 129, false, "Mains", 1], ["Paneer Tandoori Momos", 149, true, "Mains"], ["Veg Thukpa", 139, true, "Mains"]]),
      R(108, "Chole Bhature Wala", "chole", ["North Indian", "Street Food"], 4.3, 300, "Ber Sarai", 1.5, 27, "", ["north indian", "farewell"], [["Chole Bhature (2 pcs)", 149, true, "Mains", 1], ["Amritsari Kulcha with Chole", 159, true, "Mains"], ["Paneer Pakora", 99, true, "Starters"]]),
      R(109, "Grill Brothers Burgers", "burger", ["Burgers", "American"], 4.0, 400, "Munirka", 2.6, 34, "Sample offer: 2 burgers + fries at ₹299", ["burgers", "birthday", "case-prep"], [["Classic Veg Burger", 129, true, "Mains", 1], ["Crispy Chicken Burger", 169, false, "Mains", 1], ["Paneer Makhani Burger", 159, true, "Mains"], ["Salted Fries", 89, true, "Sides", 1]]),
      R(110, "Bombay Pav Bhaji Point", "pavbhaji", ["Street Food", "Mumbai"], 4.2, 250, "Jia Sarai", 1.3, 25, "", ["street food", "case-prep"], [["Butter Pav Bhaji", 139, true, "Mains", 1], ["Cheese Pav Bhaji", 169, true, "Mains"], ["Jain Pav Bhaji (no onion, garlic)", 149, true, "Mains"], ["Masala Pav", 79, true, "Sides"]]),
      R(111, "Butter & Naan", "butterchicken", ["North Indian", "Mughlai"], 4.4, 600, "Hauz Khas", 2.0, 33, "Sample offer: ₹100 off above ₹1,199", ["north indian", "farewell", "birthday"], [["Butter Chicken + 2 Naan", 299, false, "Mains", 1], ["Dal Makhani + 2 Naan", 219, true, "Mains", 1], ["Kadhai Paneer + 2 Naan", 259, true, "Mains"], ["Chicken Tikka (6 pcs)", 249, false, "Starters"]]),
      R(112, "Shawarma Street", "shawarma", ["Lebanese", "Rolls"], 4.0, 300, "Ber Sarai", 1.7, 29, "", ["rolls", "case-prep"], [["Chicken Shawarma Roll", 149, false, "Mains", 1], ["Falafel Wrap", 129, true, "Mains", 1], ["Hummus with Pita", 119, true, "Sides"]]),
      R(113, "The Pasta Project", "pasta", ["Italian", "Pasta"], 4.1, 550, "Hauz Khas", 2.2, 31, "", ["italian", "pizza", "birthday"], [["Penne Arrabbiata", 229, true, "Mains", 1], ["Alfredo Penne with Chicken", 279, false, "Mains", 1], ["Pesto Pasta", 249, true, "Mains"], ["Garlic Bread", 99, true, "Sides"]]),
      R(114, "Sweet Tooth Desserts", "cake", ["Desserts", "Bakery"], 4.5, 400, "Green Park", 3.1, 36, "Sample offer: free candles with cakes", ["desserts", "birthday"], [["Chocolate Truffle Cake (500 g)", 499, true, "Mains", 1], ["Red Velvet Pastry", 129, true, "Mains"], ["Brownie Box (4 pcs)", 249, true, "Sides"]]),
      R(115, "Kulhad Chai Adda", "chai", ["Tea", "Snacks"], 4.2, 200, "Katwaria Sarai", 0.4, 18, "", ["tea", "case-prep"], [["Bun Maska + Chai", 79, true, "Mains", 1], ["Veg Maggi", 89, true, "Mains", 1], ["Egg Bhurji Pav", 109, false, "Mains"], ["Samosa (2 pcs)", 49, true, "Starters"]]),
      R(116, "Rajma Chawal House", "rajma", ["North Indian", "Home Style"], 4.3, 250, "Katwaria Sarai", 0.7, 21, "", ["north indian", "case-prep"], [["Rajma Chawal", 139, true, "Mains", 1], ["Kadhi Chawal", 129, true, "Mains"], ["Chicken Curry Chawal", 179, false, "Mains", 1], ["Boondi Raita", 49, true, "Sides"]]),
      R(117, "Idli Express", "idli", ["South Indian", "Healthy"], 4.1, 200, "Qutab Institutional Area", 0.8, 19, "", ["south indian", "case-prep"], [["Idli Sambar (4 pcs)", 99, true, "Mains", 1], ["Rava Idli", 109, true, "Mains"], ["Upma", 89, true, "Mains"], ["Vada (2 pcs)", 69, true, "Starters"]]),
      R(118, "Tikka Junction", "tikka", ["Kebabs", "North Indian"], 4.2, 500, "Munirka", 2.4, 33, "", ["kebabs", "farewell", "north indian"], [["Chicken Tikka Platter", 289, false, "Mains", 1], ["Paneer Tikka Platter", 249, true, "Mains", 1], ["Malai Soya Chaap", 219, true, "Mains"], ["Rumali Roti", 25, true, "Sides"]]),
      R(119, "Shake It Up Lassi Bar", "lassi", ["Beverages", "Desserts"], 4.3, 200, "Ber Sarai", 1.4, 22, "", ["drinks", "desserts", "case-prep"], [["Mango Lassi", 89, true, "Mains", 1], ["Oreo Shake", 129, true, "Mains"], ["Kesar Badam Shake", 119, true, "Mains"]]),
      R(120, "Waffle Wagon", "waffle", ["Desserts", "Waffles"], 4.4, 350, "Hauz Khas", 2.1, 30, "Sample offer: buy 2 get 1", ["desserts", "birthday"], [["Belgian Chocolate Waffle", 159, true, "Mains", 1], ["Nutella Pancakes", 179, true, "Mains"], ["Red Velvet Waffle", 169, true, "Mains"]]),
      R(121, "Thukpa & Co.", "thukpa", ["Tibetan", "Soups"], 4.2, 300, "Munirka", 2.5, 32, "", ["tibetan", "chinese"], [["Veg Thukpa", 149, true, "Mains", 1], ["Chicken Thukpa", 179, false, "Mains", 1], ["Veg Momos (6 pcs)", 89, true, "Starters"]]),
      R(122, "Fried Rice Factory", "friedrice", ["Chinese", "Indo-Chinese"], 3.9, 300, "Jia Sarai", 1.2, 26, "", ["chinese", "case-prep"], [["Veg Fried Rice", 139, true, "Mains", 1], ["Egg Fried Rice", 159, false, "Mains"], ["Chicken Manchurian Rice", 199, false, "Mains", 1], ["Veg Manchurian (dry)", 149, true, "Starters"]])
    ];
  })(),

  // REAL cafés and restaurants, taken from public listings (District by Zomato and LBB, read 21 Dec 2026).
  // Only the name, locality, cuisines and approximate cost for two are real. Coordinates are approximate.
  // Ratings are left out on purpose (they are not Swiggy's). Every deal, slot and table count is SAMPLE data.
  dineout: [
    { id: "real-d-01", art: "cafe", name: "Blue Tokai Coffee Roasters", cuisine: ["Cafe", "Coffee", "Italian"], locality: "Mehrauli", costForTwo: 500, lat: 28.5240, lng: 77.1850, tags: ["cafe", "coffee", "case-prep"], src: "District" },
    { id: "real-d-02", art: "cafe", name: "Old Rose Brew N Bistro", cuisine: ["Cafe", "Italian"], locality: "Lado Sarai", costForTwo: 500, lat: 28.5262, lng: 77.1928, tags: ["cafe", "italian"], src: "District" },
    { id: "real-d-03", art: "cafe", name: "Roastery Coffee House", cuisine: ["Cafe", "Coffee", "Italian"], locality: "Sarvodaya Enclave", costForTwo: 600, lat: 28.5381, lng: 77.2010, tags: ["cafe", "coffee", "case-prep"], src: "District" },
    { id: "real-d-04", art: "chai", name: "Oval Bean Cafe", cuisine: ["Cafe", "Beverages", "North Indian"], locality: "Malviya Nagar", costForTwo: 650, lat: 28.5349, lng: 77.2112, tags: ["cafe", "north indian", "tea"], src: "District" },
    { id: "real-d-05", art: "chai", name: "Got Tea", cuisine: ["Cafe", "Tea"], locality: "DLF Avenue, Saket", costForTwo: 600, lat: 28.5287, lng: 77.2193, tags: ["cafe", "tea", "dessert"], src: "District" },
    { id: "real-d-06", art: "cafe", name: "Canabeans", cuisine: ["Cafe", "North Indian", "Continental"], locality: "DLF Avenue, Saket", costForTwo: 700, lat: 28.5285, lng: 77.2190, tags: ["cafe", "north indian"], src: "District" },
    { id: "real-d-07", art: "pizza", name: "5 Flavours Food Hub", cuisine: ["Italian", "Chinese"], locality: "Munirka", costForTwo: 300, lat: 28.5556, lng: 77.1735, tags: ["italian", "chinese", "case-prep"], src: "District" },
    { id: "real-d-08", art: "chai", name: "The Tea Room From Blossom Kochhar", cuisine: ["Cafe", "Tea", "Sandwiches"], locality: "Hauz Khas Village", costForTwo: 950, lat: 28.5537, lng: 77.1941, tags: ["cafe", "tea", "dessert"], src: "LBB" },
    { id: "real-d-09", art: "rolls", name: "Pete's Deli", cuisine: ["Cafe", "Sandwiches"], locality: "Hauz Khas", costForTwo: 1000, lat: 28.5530, lng: 77.1950, tags: ["cafe", "case-prep"], src: "LBB" },
    { id: "real-d-10", art: "noodles", name: "Lama Kitchen", cuisine: ["Tibetan", "Nepalese"], locality: "Hauz Khas", costForTwo: 1500, lat: 28.5533, lng: 77.1947, tags: ["tibetan", "chinese", "farewell"], src: "LBB" },
    { id: "real-d-11", art: "grill", name: "Imperfecto", cuisine: ["Mediterranean", "Italian", "Spanish"], locality: "Hauz Khas Village", costForTwo: 1500, lat: 28.5539, lng: 77.1939, tags: ["italian", "farewell", "birthday"], src: "LBB" },
    { id: "real-d-12", art: "grill", name: "Saket Social", cuisine: ["North Indian", "Continental", "Fusion"], locality: "DLF Avenue, Saket", costForTwo: 1500, lat: 28.5286, lng: 77.2191, tags: ["north indian", "farewell", "birthday"], src: "District" },
    { id: "real-d-13", art: "cake", name: "Elma's Bakery", cuisine: ["Cafe", "Desserts", "Bakery"], locality: "Hauz Khas Village", costForTwo: 1800, lat: 28.5536, lng: 77.1943, tags: ["cafe", "dessert", "birthday"], src: "LBB" },
    { id: "real-d-15", art: "chai", name: "Tea Bear ! Bubble Tea", cuisine: ["Cafe", "Bubble Tea"], locality: "Basant Lok, Vasant Vihar", costForTwo: 200, lat: 28.5574, lng: 77.1601, tags: ["cafe", "tea", "dessert"], src: "District" },
    { id: "real-d-16", art: "noodles", name: "Teflas", cuisine: ["North Indian", "Chinese"], locality: "JNU", costForTwo: 400, lat: 28.5450, lng: 77.1660, tags: ["north indian", "chinese", "case-prep"], src: "District" },
    { id: "real-d-17", art: "noodles", name: "Asian Chopstick", cuisine: ["Indo-Chinese"], locality: "Munirka", costForTwo: 400, lat: 28.5548, lng: 77.1724, tags: ["chinese", "case-prep"], src: "District" },
    { id: "real-d-18", art: "cafe", name: "The Brown Box", cuisine: ["Cafe", "Italian"], locality: "Panchsheel Park", costForTwo: 850, lat: 28.5430, lng: 77.2160, tags: ["cafe", "italian"], src: "District" },
    { id: "real-d-19", art: "cafe", name: "Kursi Cafe By Spice Deli", cuisine: ["Cafe", "North Indian", "Chinese"], locality: "Basant Lok, Vasant Vihar", costForTwo: 950, lat: 28.5576, lng: 77.1604, tags: ["cafe", "north indian", "chinese"], src: "District" },
    { id: "real-d-20", art: "grill", name: "Coast Cafe", cuisine: ["Cafe", "Kerala", "Continental"], locality: "Hauz Khas Village", costForTwo: 1700, lat: 28.5538, lng: 77.1940, tags: ["cafe", "farewell", "birthday"], src: "LBB" },
    { id: "real-d-21", art: "cafe", name: "Lakeview Bistro", cuisine: ["Cafe", "Continental", "Pasta"], locality: "Hauz Khas Village", costForTwo: 2000, lat: 28.5540, lng: 77.1936, tags: ["cafe", "italian", "birthday"], src: "LBB" },
    { id: "real-d-22", art: "grill", name: "Hauz Khas Social", cuisine: ["North Indian", "Continental", "Fusion"], locality: "Hauz Khas Village", costForTwo: 2500, lat: 28.5536, lng: 77.1945, tags: ["north indian", "farewell", "birthday"], src: "LBB" },
    { id: "real-d-23", art: "pizza", name: "Summer House Cafe", cuisine: ["Italian", "Continental"], locality: "Aurobindo Market", costForTwo: 2500, lat: 28.5505, lng: 77.2007, tags: ["italian", "farewell", "birthday"], src: "District" },
    { id: "real-d-24", art: "noodles", name: "Dear Donna", cuisine: ["Asian", "Continental"], locality: "Qutab Institutional Area", costForTwo: 3900, lat: 28.5425, lng: 77.1880, tags: ["chinese", "farewell", "birthday"], src: "District" },
    { id: "real-d-14", art: "pizza", name: "The Big Chill", cuisine: ["Continental", "Italian", "Desserts"], locality: "DLF Avenue, Saket", costForTwo: 2400, lat: 28.5284, lng: 77.2189, tags: ["italian", "dessert", "birthday"], src: "District" }
  ].map((r, i) => ({ ...r, area: "South Delhi",
    deals: i % 3 === 2 ? [{ title: "Sample deal: 10% off the total bill", free: true, pct: 10 }, { title: "Sample deal: pre-book ₹99, 25% off", free: false, pct: 25, price: 99 }]
      : [{ title: `Sample deal: ${[15, 20, 10][i % 3]}% off the total bill`, free: true, pct: [15, 20, 10][i % 3] }] })),

  coupons: [
    { id: "SAMPLEGROUP75", title: "SAMPLEGROUP75", subtitle: "Sample coupon: ₹75 off on orders above ₹999", min: 999, off: 75 },
    { id: "SAMPLEFEAST", title: "SAMPLEFEAST", subtitle: "Sample coupon: ₹150 off on orders above ₹1,999", min: 1999, off: 150 }
  ],

  friends: [
    ["Diya", "veg"], ["Kabir", "non-veg"], ["Meera", "jain"], ["Rohan", "non-veg"],
    ["Ishita", "veg"], ["Neel", "non-veg"], ["Tara", "veg"], ["Arjun", "non-veg"], ["Sana", "non-veg"]
  ],

  // Sample fee model used by the simulated cart. Real fees come from get_food_cart pricing.
  fees: { delivery: 35, platform: 10, taxRate: 0.05 }
};
