// server/data/seedData.js

export const getRelativeDate = (offsetDays = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
};

export const INITIAL_CUSTOMERS = [
  {
    id: 'cust-1',
    name: 'Suvojit Poria',
    email: 'suvojitporia@gmail.com',
    password: 'Suvo@2005',
    phone: '+91 8389066734',
    notes: 'Prefers quiet seating for business dinners.'
  },
  {
    id: 'cust-2',
    name: 'Soumen Metya',
    email: 'soumenmetya@gmail.com',
    password: 'soumen@123',
    phone: '+91 7814852769',
    notes: 'Vegetarian, loves Paneer Tikka and Dal Makhani.'
  },
  {
    id: 'cust-3',
    name: 'John Doe',
    email: 'john.doe@example.com',
    password: 'password123',
    phone: '+91 98301 23456',
    notes: 'Celebrates anniversaries here. Prefers window tables.'
  },
  {
    id: 'cust-4',
    name: 'Sarah Miller',
    email: 'sarah.m@example.com',
    password: 'password123',
    phone: '+91 98450 87654',
    notes: 'Loves tandoori starters and mango lassi on warm evenings.'
  }
];

export const INITIAL_STAFF = [
  {
    id: 'staff-1',
    name: 'Suvojit Poria',
    email: 'staff@friendscafe.com',
    password: 'staff123',
    role: 'Floor Manager'
  },
  {
    id: 'staff-2',
    name: 'Executive Host',
    email: 'host@friendscafe.com',
    password: 'staff123',
    role: 'Head Host'
  }
];

export const INITIAL_TABLES = [
  { id: 'T-1', number: 'Table 1', section: 'Main Dining', capacity: 2, status: 'Available', currentReservationId: null },
  { id: 'T-2', number: 'Table 2', section: 'Main Dining', capacity: 4, status: 'Available', currentReservationId: null },
  { id: 'T-3', number: 'Table 3', section: 'Main Dining', capacity: 6, status: 'Available', currentReservationId: null },
  { id: 'T-4', number: 'Table 4', section: 'Window Bay', capacity: 2, status: 'Reserved', currentReservationId: 'RES-1001' },
  { id: 'T-5', number: 'Table 5', section: 'Window Bay', capacity: 4, status: 'Available', currentReservationId: null },
  { id: 'T-6', number: 'Booth 1', section: 'Booth', capacity: 6, status: 'Reserved', currentReservationId: 'RES-1003' },
  { id: 'T-7', number: 'Booth 2', section: 'Booth', capacity: 4, status: 'Available', currentReservationId: null },
  { id: 'T-8', number: 'Patio 1', section: 'Patio / Outdoor', capacity: 2, status: 'Available', currentReservationId: null },
  { id: 'T-9', number: 'Patio 2', section: 'Patio / Outdoor', capacity: 4, status: 'Seated', currentReservationId: 'RES-1002' },
  { id: 'T-10', number: 'Patio 3', section: 'Patio / Outdoor', capacity: 6, status: 'Available', currentReservationId: null },
  { id: 'T-11', number: 'Bar 1', section: 'Bar / High Top', capacity: 2, status: 'Available', currentReservationId: null },
  { id: 'T-12', number: 'Private 1', section: 'Private Room', capacity: 10, status: 'Available', currentReservationId: null }
];

export const INITIAL_RESERVATIONS = [
  {
    id: 'RES-1001',
    customerId: 'cust-1',
    customerName: 'Suvojit Poria',
    customerEmail: 'suvojitporia@gmail.com',
    customerPhone: '+91 8389066734',
    date: getRelativeDate(0),
    time: '18:30',
    guests: 2,
    seatingPreference: 'Window',
    specialRequests: 'Window table with city view please. Celebrating 5th anniversary.',
    status: 'Confirmed',
    tableNumber: 'Table 4',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: 'RES-1002',
    customerId: 'cust-4',
    customerName: 'Sarah Miller',
    customerEmail: 'sarah.m@example.com',
    customerPhone: '+91 98450 87654',
    date: getRelativeDate(0),
    time: '19:45',
    guests: 4,
    seatingPreference: 'Patio / Outdoor',
    specialRequests: 'One high chair needed for toddler. Mild spice preferred.',
    status: 'Seated',
    tableNumber: 'Patio 2',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'RES-1003',
    customerId: 'cust-guest-1',
    customerName: 'David Kim',
    customerEmail: 'david.kim@techcorp.io',
    customerPhone: '+91 98101 23456',
    date: getRelativeDate(0),
    time: '20:15',
    guests: 6,
    seatingPreference: 'Booth',
    specialRequests: 'Client dinner, pre-order Awadhi Biryani and kebabs platter.',
    status: 'Confirmed',
    tableNumber: 'Booth 1',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'RES-1004',
    customerId: 'cust-3',
    customerName: 'John Doe',
    customerEmail: 'john.doe@example.com',
    customerPhone: '+91 98301 23456',
    date: getRelativeDate(2),
    time: '20:00',
    guests: 3,
    seatingPreference: 'Main Dining (Indoor)',
    specialRequests: 'Nut allergy for one guest, please serve plain naan.',
    status: 'Confirmed',
    tableNumber: 'Unassigned',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'RES-1005',
    customerId: 'cust-4',
    customerName: 'Sarah Miller',
    customerEmail: 'sarah.m@example.com',
    customerPhone: '+91 98450 87654',
    date: getRelativeDate(4),
    time: '19:00',
    guests: 2,
    seatingPreference: 'Bar / High Top',
    specialRequests: 'Chai tasting and artisanal lassi menu interest.',
    status: 'Pending',
    tableNumber: 'Unassigned',
    createdAt: new Date().toISOString()
  },
  {
    id: 'RES-1006',
    customerId: 'cust-3',
    customerName: 'John Doe',
    customerEmail: 'john.doe@example.com',
    customerPhone: '+91 98301 23456',
    date: getRelativeDate(-3),
    time: '19:30',
    guests: 2,
    seatingPreference: 'Window',
    specialRequests: 'Quiet area.',
    status: 'Completed',
    tableNumber: 'Table 2',
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
  },
  {
    id: 'RES-1007',
    customerId: 'cust-guest-2',
    customerName: 'Elena Rostova',
    customerEmail: 'elena.rostova@traveler.com',
    customerPhone: '+91 98112 45678',
    date: getRelativeDate(-1),
    time: '21:00',
    guests: 4,
    seatingPreference: 'Booth',
    specialRequests: '',
    status: 'Cancelled',
    tableNumber: 'Booth 2',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  }
];

export const INITIAL_WAITLIST = [
  {
    id: 'WAIT-201',
    guestName: 'Aarav Mehta',
    phone: '+91 98200 44321',
    partySize: 2,
    seatingPreference: 'Patio / Outdoor',
    estimatedWaitMinutes: 15,
    status: 'Waiting',
    notes: 'Happy to wait by the outdoor terrace fountain.',
    addedAt: '18:15'
  },
  {
    id: 'WAIT-202',
    guestName: 'Neha Gupta',
    phone: '+91 98111 88990',
    partySize: 4,
    seatingPreference: 'Main Dining (Indoor)',
    estimatedWaitMinutes: 25,
    status: 'Notified',
    notes: 'Texted 5 minutes ago. Arriving at host stand.',
    addedAt: '18:30'
  },
  {
    id: 'WAIT-203',
    guestName: 'Kabir Roy',
    phone: '+91 98312 34567',
    partySize: 3,
    seatingPreference: 'Any Available',
    estimatedWaitMinutes: 10,
    status: 'Waiting',
    notes: 'Near chai bar counter.',
    addedAt: '18:42'
  }
];

export const INITIAL_MENU = [
  // 1. Appetizers / Starters
  {
    id: 'menu-1',
    category: 'Appetizers',
    name: 'Dahi Ke Sholay & Kebab',
    price: 320,
    description: 'Crispy hung curd and spiced cottage cheese croquettes, pomegranate reduction, mint-coriander chutney.',
    dietary: ['Vegetarian'],
    isSpecial: true,
    calories: '340 kcal'
  },
  {
    id: 'menu-2',
    category: 'Appetizers',
    name: 'Tandoori Paneer Tikka Angara',
    price: 360,
    description: 'Malai paneer cubes marinated in Kashmiri deghi mirch, mustard oil, smoked over charcoal, pickled onions.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: false,
    calories: '380 kcal'
  },
  {
    id: 'menu-3',
    category: 'Appetizers',
    name: 'Murgh Malai Kasturi Kebab',
    price: 440,
    description: 'Tender boneless chicken steeped in royal cashew cream, green cardamom, fenugreek leaves, charred in tandoor.',
    dietary: ['Gluten-Free'],
    isSpecial: true,
    calories: '420 kcal'
  },
  {
    id: 'menu-4',
    category: 'Appetizers',
    name: 'Amritsari Tawa Fish Tikka',
    price: 490,
    description: 'Crispy carom seed & gram flour crusted river sole fillets, sprinkled with chaat masala and lemon herb glaze.',
    dietary: ['Gluten-Free'],
    isSpecial: false,
    calories: '310 kcal'
  },

  // 2. Mains
  {
    id: 'menu-5',
    category: 'Mains',
    name: 'Old Delhi Butter Chicken (Murgh Makhani)',
    price: 520,
    description: 'Tandoori chicken pulled and simmered in velvety sun-ripened tomato gravy, white butter, and hand-ground spices.',
    dietary: ['Gluten-Free'],
    isSpecial: true,
    calories: '680 kcal'
  },
  {
    id: 'menu-6',
    category: 'Mains',
    name: 'Dal Makhani (Slow-Cooked 24 Hours)',
    price: 380,
    description: 'Signature black lentils simmered overnight over slow charcoal embers with churned butter and organic fresh cream.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: true,
    calories: '460 kcal'
  },
  {
    id: 'menu-7',
    category: 'Mains',
    name: 'Paneer Lababdar & Butter Naan',
    price: 440,
    description: 'Cottage cheese cubes tossed in rich onion-tomato masala with grated paneer, paired with butter garlic naan.',
    dietary: ['Vegetarian'],
    isSpecial: false,
    calories: '580 kcal'
  },
  {
    id: 'menu-8',
    category: 'Mains',
    name: 'Kashmiri Rogan Josh',
    price: 620,
    description: 'Tender slow-braised spring mutton, whole aromatic Kashmiri spices, Ratan Jot infusion, rich saffron sauce.',
    dietary: ['Gluten-Free'],
    isSpecial: true,
    calories: '720 kcal'
  },
  {
    id: 'menu-9',
    category: 'Mains',
    name: 'Hyderabadi Dum Gosht Biryani',
    price: 560,
    description: 'Fragrant long-grain aged Basmati rice and spiced lamb sealed with dough, slow cooked in handi with saffron and fried onions.',
    dietary: ['Gluten-Free'],
    isSpecial: true,
    calories: '750 kcal'
  },
  {
    id: 'menu-10',
    category: 'Mains',
    name: 'Awadhi Subz Dum Biryani',
    price: 410,
    description: 'Seasonal garden vegetables, golden paneer, saffron milk, caramelized shallots, served with burani mint raita.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: false,
    calories: '510 kcal'
  },

  // 3. Snacks & Street Bites
  {
    id: 'menu-17',
    category: 'Snacks',
    name: 'Bombay Street Masala Vada Pav (Pair)',
    price: 160,
    description: 'Golden spiced potato batata vada in butter-toasted pav, zesty garlic ghati chutney, and salted fried green chillies.',
    dietary: ['Vegetarian'],
    isSpecial: true,
    calories: '320 kcal'
  },
  {
    id: 'menu-18',
    category: 'Snacks',
    name: 'Crispy Masala Corn & Waterchestnut Bhel',
    price: 220,
    description: 'Wok-tossed sweet corn and water chestnuts with tangy tamarind glaze, sev crispies, and fresh chopped coriander.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: false,
    calories: '210 kcal'
  },
  {
    id: 'menu-19',
    category: 'Snacks',
    name: 'Peri-Peri Gunpowder Fries',
    price: 190,
    description: 'Hand-cut crispy Idaho potato fries tossed in South Indian podi gunpowder spice and African peri-peri, served with curry leaf dip.',
    dietary: ['Vegetarian'],
    isSpecial: false,
    calories: '350 kcal'
  },
  {
    id: 'menu-20',
    category: 'Snacks',
    name: 'Kolhapuri Spiced Chicken Keema Pao',
    price: 280,
    description: 'Minced country chicken simmered in fiery Kolhapuri handi spices, served with buttered ladi pav and onion lemon salad.',
    dietary: [],
    isSpecial: true,
    calories: '420 kcal'
  },
  {
    id: 'menu-21',
    category: 'Snacks',
    name: 'Kurkuri Paneer Popcorn',
    price: 240,
    description: 'Bite-sized Malai paneer cubes crumbed with crushed spiced papad, fried golden, served with spicy sriracha mint dip.',
    dietary: ['Vegetarian'],
    isSpecial: false,
    calories: '310 kcal'
  },

  // 4. Sandwiches & Toasties
  {
    id: 'menu-22',
    category: 'Sandwiches',
    name: 'Classic Bombay Masala Grilled Sandwich',
    price: 210,
    description: 'Triple-layered jumbo bread stuffed with spiced potato masala, beetroot, cucumber, tomatoes, and melted Amul cheese with mint chutney.',
    dietary: ['Vegetarian'],
    isSpecial: true,
    calories: '390 kcal'
  },
  {
    id: 'menu-23',
    category: 'Sandwiches',
    name: 'Tandoori Paneer Tikka Panini',
    price: 260,
    description: 'Charcoal-grilled paneer tikka, bell peppers, pickled red onions, and mozzarella cheese pressed in artisanal herb panini bread.',
    dietary: ['Vegetarian'],
    isSpecial: false,
    calories: '440 kcal'
  },
  {
    id: 'menu-24',
    category: 'Sandwiches',
    name: 'Old Delhi Butter Chicken Toastie',
    price: 310,
    description: 'Shredded smoked tandoori chicken tossed in rich makhani gravy with melted English cheddar, grilled between sourdough slices.',
    dietary: [],
    isSpecial: true,
    calories: '480 kcal'
  },
  {
    id: 'menu-25',
    category: 'Sandwiches',
    name: 'Chilli Cheese Garlic Sourdough Toast',
    price: 220,
    description: 'Open-faced toasted rustic sourdough with roasted garlic butter, green chillies, trio of mozzarella, processed cheddar, and oregano.',
    dietary: ['Vegetarian'],
    isSpecial: false,
    calories: '360 kcal'
  },

  // 5. Coffees & Cold Brews
  {
    id: 'menu-26',
    category: 'Coffees',
    name: 'Traditional South Indian Filter Kaapi',
    price: 140,
    description: 'Authentic chicory-blended Coorg dark roast brewed in brass filter, frothed with hot milk in a traditional dabarah and tumbler.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: true,
    calories: '110 kcal'
  },
  {
    id: 'menu-27',
    category: 'Coffees',
    name: 'Roasted Hazelnut Cappuccino',
    price: 190,
    description: 'Double shot of 100% Arabica espresso with velvety micro-foam, roasted Piedmont hazelnut syrup, and cocoa dusting.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: false,
    calories: '140 kcal'
  },
  {
    id: 'menu-28',
    category: 'Coffees',
    name: 'Classic Iced Kaapi Frappe',
    price: 220,
    description: 'Chilled blended South Indian filter decoction, rich vanilla bean ice cream, crushed ice, topped with whipped cream and coffee drizzle.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: true,
    calories: '280 kcal'
  },
  {
    id: 'menu-29',
    category: 'Coffees',
    name: 'Salted Caramel Cold Brew',
    price: 210,
    description: '16-hour slow steep Chikmagalur single-origin cold brew poured over ice with house-crafted Himalayan pink salt caramel.',
    dietary: ['Vegan', 'Gluten-Free'],
    isSpecial: false,
    calories: '80 kcal'
  },
  {
    id: 'menu-30',
    category: 'Coffees',
    name: 'Spanish Cortado / Flat White',
    price: 170,
    description: 'Equal parts intense espresso and silky steamed whole milk for the discerning coffee connoisseur.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: false,
    calories: '95 kcal'
  },

  // 6. Desserts
  {
    id: 'menu-11',
    category: 'Desserts',
    name: 'Shahi Tukda with Rabdi Fondue',
    price: 260,
    description: 'Ghee-crisped brioche bathed in saffron syrup, layered with thick cardamom rabdi, pistachio slivers, and silver vark.',
    dietary: ['Vegetarian'],
    isSpecial: true,
    calories: '410 kcal'
  },
  {
    id: 'menu-12',
    category: 'Desserts',
    name: 'Angoori Gulab Jamun with Kesar Kulfi',
    price: 240,
    description: 'Mini golden khoya dumplings served warm alongside hand-churned matka kesar pista kulfi and rose petal crisps.',
    dietary: ['Vegetarian'],
    isSpecial: false,
    calories: '380 kcal'
  },
  {
    id: 'menu-13',
    category: 'Desserts',
    name: 'Rasmalai Tres Leches Cake',
    price: 290,
    description: 'Fusion sponge cake soaked in three saffron milks, topped with soft cottage cheese disc and crushed almonds.',
    dietary: ['Vegetarian'],
    isSpecial: true,
    calories: '340 kcal'
  },

  // 7. Beverages
  {
    id: 'menu-14',
    category: 'Beverages',
    name: 'Royal Mango Kesari Lassi',
    price: 180,
    description: 'Thick hand-churned yogurt, Alphonso mango pulp, Kashmiri saffron threads, toasted pistachio garnish.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: true,
    calories: '220 kcal'
  },
  {
    id: 'menu-15',
    category: 'Beverages',
    name: 'Kokum & Mint Masala Cooler',
    price: 160,
    description: 'Wild Konkan kokum fruit extract, roasted cumin, black salt, fresh garden mint, chilled sparkling soda.',
    dietary: ['Vegan', 'Gluten-Free'],
    isSpecial: false,
    calories: '90 kcal'
  },
  {
    id: 'menu-16',
    category: 'Beverages',
    name: 'Friends Special Adrak Elaichi Chai',
    price: 120,
    description: 'Slow-brewed Assam tea infused with fresh crushed ginger root, green cardamom pods, and steamed whole milk.',
    dietary: ['Vegetarian', 'Gluten-Free'],
    isSpecial: false,
    calories: '110 kcal'
  }
];
