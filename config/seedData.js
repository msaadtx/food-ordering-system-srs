const huts = [
  { name: "Majeed Huts", img: "https://images.unsplash.com/photo-1567521464027-f127ff144326?w=400", hours: "8–20", loc: "Near Central Library", cats: ["Daily Meals", "Fast Food", "Drinks"] },
  { name: "Main Huts", img: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400", hours: "9–21", loc: "Near  Hostels / Admin Block", cats: ["Fast Food", "Snacks", "Drinks"] },
  { name: "Bio Huts", img: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400", hours: "8:30–19:30", loc: "Near BioChem Department", cats: ["Daily Meals", "Snacks", "Drinks"] },
  { name: "Social Huts", img: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?w=400", hours: "10–18", loc: "Near Pindi Point", cats: ["Fast Food", "Drinks"] }
];

const IMG = {
  daal: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400",
  biryani: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400",
  pulao: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400",
  sabzi: "https://images.unsplash.com/photo-1512621776951-a57141f2efd?w=400",
  roti: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400",
  paratha: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400",
  chapati: "https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=400",
  zinger: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
  cburger: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400",
  bburger: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400",
  shawarma: "https://images.unsplash.com/photo-1529006557810-274b9b2fc783?w=400",
  roll: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400",
  fries: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400",
  sandwich: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400",
  samosa: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=400",
  pakora: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400",
  patties: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?w=400",
  biscuit: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400",
  cake: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400",
  tea: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400",
  gtea: "https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?w=400",
  coffee: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400",
  cold: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400",
  juice: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400",
  shake: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=400",
  water: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400"
};

const products = [
  [101, "Daal Chawal", "Daily Meals", 250, "Majeed Huts", IMG.daal],
  [102, "Chicken Biryani", "Daily Meals", 350, "Majeed Huts", IMG.biryani],
  [103, "Chicken Pulao", "Daily Meals", 300, "Bio Huts", IMG.pulao],
  [104, "Sabzi", "Daily Meals", 180, "Bio Huts", IMG.sabzi],
  [105, "Roti", "Daily Meals", 30, "Majeed Huts", IMG.roti],
  [106, "Paratha", "Daily Meals", 60, "Majeed Huts", IMG.paratha],
  [107, "Chapati", "Daily Meals", 25, "Bio Huts", IMG.chapati],
  [201, "Zinger Burger", "Fast Food", 400, "Main Huts", IMG.zinger],
  [202, "Chicken Burger", "Fast Food", 300, "Main Huts", IMG.cburger],
  [203, "Beef Burger", "Fast Food", 380, "Social Huts", IMG.bburger],
  [204, "Shawarma", "Fast Food", 220, "Main Huts", IMG.shawarma],
  [205, "Chicken Roll", "Fast Food", 200, "Social Huts", IMG.roll],
  [206, "Fries", "Fast Food", 150, "Main Huts", IMG.fries],
  [207, "Sandwich", "Fast Food", 180, "Main Huts", IMG.sandwich],
  [301, "Samosa", "Snacks", 40, "Majeed Huts", IMG.samosa],
  [302, "Pakora", "Snacks", 60, "Bio Huts", IMG.pakora],
  [303, "Patties", "Snacks", 80, "Main Huts", IMG.patties],
  [304, "Biscuits", "Snacks", 50, "Majeed Huts", IMG.biscuit],
  [305, "Cake Slice", "Snacks", 120, "Majeed Huts", IMG.cake],
  [401, "Tea", "Drinks", 40, "Majeed Huts", IMG.tea],
  [402, "Green Tea", "Drinks", 50, "Bio Huts", IMG.gtea],
  [403, "Coffee", "Drinks", 80, "Social Huts", IMG.coffee],
  [404, "Cold Drink", "Drinks", 60, "Majeed Huts", IMG.cold],
  [405, "Fresh Juice", "Drinks", 120, "Bio Huts", IMG.juice],
  [406, "Milkshake", "Drinks", 180, "Main Huts", IMG.shake],
  [407, "Water", "Drinks", 50, "Majeed Huts", IMG.water]
].map(([productId, name, category, price, hutName, image]) => ({ productId, name, category, price, hutName, image }));

module.exports = { huts, products };
