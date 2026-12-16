const API_BASE = process.env.API_URL || 'http://localhost:3000/api';

// Food photos are free Unsplash images (https://unsplash.com/license), loaded straight from Unsplash's image CDN.
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=600&q=80`;

const DEMO_PASSWORD = "Password123!";

// The demo owner, registered with the first restaurant. Every other restaurant is added to this owner.
const masterOwnerPayload = {
    username: "master_admin",
    password: DEMO_PASSWORD,
    confirmPassword: DEMO_PASSWORD,
    restaurantName: "Zuzubra",
    restaurantAddress: "Kfar Saba",
    location: { lat: 32.1715, lng: 34.9070 },
    openingHours: { open: "12:00", close: "23:00" },
    categories: ["Asian"],
    restaurantImage: photo("photo-1569718212165-3a8278d5f624")
};

// A demo customer, so the customer side can be tried without registering
const demoCustomerPayload = {
    username: "demo_user",
    password: DEMO_PASSWORD,
    confirmPassword: DEMO_PASSWORD,
    displayName: "Demo User",
    phone: "0501234567",
    address: "Dizengoff Street, Tel Aviv",
    location: { lat: 32.0809, lng: 34.7741 }
};

const additionalRestaurants = [
    // Asian
    { name: "Giraffe", address: "Herzliya", location: { lat: 32.1624, lng: 34.8446 }, openingHours: { open: "11:30", close: "23:30" }, categories: ["Asian"], image: photo("photo-1637806930600-37fa8892069d") },
    { name: "Sakura Sushi Bar", address: "Rothschild Boulevard, Tel Aviv", location: { lat: 32.0636, lng: 34.7745 }, openingHours: { open: "12:00", close: "23:59" }, categories: ["Asian"], image: photo("photo-1579584425555-c3ce17fd4351") },
    { name: "Dragon Dumplings", address: "Petah Tikva", location: { lat: 32.0840, lng: 34.8878 }, openingHours: { open: "11:00", close: "22:00" }, categories: ["Asian"], image: photo("photo-1496116218417-1a781b1c416c") },
    // Italian
    { name: "Nono", address: "Hod HaSharon", location: { lat: 32.1540, lng: 34.8900 }, openingHours: { open: "12:00", close: "22:30" }, categories: ["Italian"], image: photo("photo-1574071318508-1cdbab80d002") },
    { name: "Trattoria Luna", address: "Neve Tzedek, Tel Aviv", location: { lat: 32.0614, lng: 34.7656 }, openingHours: { open: "12:00", close: "23:30" }, categories: ["Italian"], image: photo("photo-1621996346565-e3dbc646d9a9") },
    { name: "Basilico", address: "Ramat Gan", location: { lat: 32.0823, lng: 34.8105 }, openingHours: { open: "11:00", close: "22:00" }, categories: ["Italian", "Vegan"], image: photo("photo-1513104890138-7c749659a591") },
    // Burgers
    { name: "Grill House Burgers", address: "Ra'anana", location: { lat: 32.1848, lng: 34.8713 }, openingHours: { open: "12:00", close: "23:59" }, categories: ["Burgers"], image: photo("photo-1568901346375-23c9450c58cd") },
    { name: "Brooklyn Burger Bar", address: "Florentin, Tel Aviv", location: { lat: 32.0565, lng: 34.7701 }, openingHours: { open: "12:00", close: "23:59" }, categories: ["Burgers", "Meat"], image: photo("photo-1572802419224-296b0aeee0d9") },
    { name: "Double Patty", address: "Rishon LeZion", location: { lat: 31.9730, lng: 34.7925 }, openingHours: { open: "11:00", close: "23:00" }, categories: ["Burgers"], image: photo("photo-1586190848861-99aa4a171e90") },
    // Cafe & bakery
    { name: "Morning Bean", address: "Bialik Street, Ramat Gan", location: { lat: 32.0868, lng: 34.8132 }, openingHours: { open: "07:00", close: "20:00" }, categories: ["Cafe"], image: photo("photo-1541167760496-1628856ab772") },
    { name: "Le Petit Croissant", address: "Ibn Gabirol Street, Tel Aviv", location: { lat: 32.0807, lng: 34.7816 }, openingHours: { open: "07:00", close: "16:00" }, categories: ["Cafe", "Desserts"], image: photo("photo-1623334044303-241021148842") },
    { name: "Pancake Corner", address: "Herzliya Pituach", location: { lat: 32.1663, lng: 34.8044 }, openingHours: { open: "08:00", close: "21:00" }, categories: ["Cafe"], image: photo("photo-1528207776546-365bb710ee93") },
    // Desserts
    { name: "Gelato Bello", address: "Tel Aviv Port", location: { lat: 32.0975, lng: 34.7733 }, openingHours: { open: "11:00", close: "23:59" }, categories: ["Desserts"], image: photo("photo-1497034825429-c343d7c6a68f") },
    { name: "Cheesecake Lab", address: "Ra'anana", location: { lat: 32.1811, lng: 34.8706 }, openingHours: { open: "09:00", close: "22:00" }, categories: ["Desserts", "Cafe"], image: photo("photo-1524351199678-941a58a3df50") },
    { name: "Sweet Spoon", address: "Kfar Saba", location: { lat: 32.1760, lng: 34.9080 }, openingHours: { open: "10:00", close: "23:00" }, categories: ["Desserts"], image: photo("photo-1606890737304-57a1ca8a5b62") },
    // Vegan
    { name: "Green Bowl", address: "Shenkin Street, Tel Aviv", location: { lat: 32.0700, lng: 34.7745 }, openingHours: { open: "09:00", close: "22:00" }, categories: ["Vegan"], image: photo("photo-1512621776951-a57141f2eefd") },
    { name: "Falafel & Friends", address: "Ramat Gan", location: { lat: 32.0790, lng: 34.8240 }, openingHours: { open: "10:00", close: "22:00" }, categories: ["Vegan"], image: photo("photo-1593001872095-7d5b3868fb1d") },
    // Meat & steakhouse
    { name: "Fire & Smoke Steakhouse", address: "Herzliya", location: { lat: 32.1590, lng: 34.8100 }, openingHours: { open: "18:00", close: "23:59" }, categories: ["Meat"], image: photo("photo-1600891964092-4316c288032e") },
    { name: "The Ribeye", address: "Petah Tikva", location: { lat: 32.0912, lng: 34.8850 }, openingHours: { open: "12:00", close: "23:00" }, categories: ["Meat"], image: photo("photo-1588168333986-5078d3ae3976") },
    { name: "Grill Point", address: "Rishon LeZion", location: { lat: 31.9640, lng: 34.8040 }, openingHours: { open: "12:00", close: "23:00" }, categories: ["Meat", "Burgers"], image: photo("photo-1555939594-58d7cb561ad1") }
];

// Shared drinks and sides, reused across menus
const LEMONADE = { name: "Fresh Lemonade", description: "Freshly squeezed lemons with mint.", price: 16, category: "Drinks", image: photo("photo-1523677011781-c91d1bbe2f9e") };
const FRIES = { name: "Crispy Fries", description: "Golden fries with sea salt.", price: 22, category: "Starters", image: photo("photo-1630384060421-cb20d0e0649d") };
const LATTE = { name: "Latte", description: "Double espresso with steamed milk.", price: 14, category: "Drinks", image: photo("photo-1760175445000-0e01e193d1cd") };
const SMOOTHIE = { name: "Berry Smoothie", description: "Mixed berries, banana and yogurt.", price: 24, category: "Drinks", image: photo("photo-1615478503562-ec2d8aa0e24e") };
const MILKSHAKE = { name: "Chocolate Milkshake", description: "Thick shake with chocolate cookies.", price: 26, category: "Drinks", image: photo("photo-1572490122747-3968b75cc699") };

const productsByRestaurant = {
    "Zuzubra": [
        { name: "Pad Krapow", description: "Spicy Thai stir-fry with chili oil.", price: 68, category: "Mains", image: photo("photo-1758979690131-11e2aa0b142b") },
        { name: "Super B", description: "Rich Asian noodle soup.", price: 72, category: "Mains", image: photo("photo-1569718212165-3a8278d5f624") },
        { name: "Crispy Spring Rolls", description: "Vegetable spring rolls with sweet chili sauce.", price: 34, category: "Starters", image: photo("photo-1768701544400-dfa8ca509d10") },
        LEMONADE
    ],
    "Giraffe": [
        { name: "The Spicy Dish", description: "Signature spicy noodles.", price: 65, category: "Mains", image: photo("photo-1637806930600-37fa8892069d") },
        { name: "Chaza Steamed Rice", description: "Classic steamed rice.", price: 18, category: "Starters", image: photo("photo-1655091273851-7bdc2e578a88") },
        { name: "Gyoza", description: "Pan-fried dumplings with soy dip.", price: 38, category: "Starters", image: photo("photo-1769610712810-ec91babfccd3") },
        { name: "Green Tea Ice Cream", description: "Two scoops of matcha ice cream.", price: 28, category: "Desserts", image: photo("photo-1782861162217-a69b974cacb6") }
    ],
    "Sakura Sushi Bar": [
        { name: "Salmon Avocado Roll", description: "Eight pieces with salmon and avocado.", price: 52, category: "Mains", image: photo("photo-1579584425555-c3ce17fd4351") },
        { name: "Sushi Platter", description: "24 assorted rolls and nigiri for two.", price: 148, category: "Mains", image: photo("photo-1770164520620-a5612325635b") },
        { name: "Cream Cheese Salmon Roll", description: "Topped with cream cheese and green onion.", price: 56, category: "Mains", image: photo("photo-1579871494447-9811cf80d66c") },
        { name: "Tonkotsu Ramen", description: "Pork broth, noodles, soft egg and scallions.", price: 64, category: "Mains", image: photo("photo-1779453873118-0321c47aa1fd") },
        LEMONADE
    ],
    "Dragon Dumplings": [
        { name: "Steamed Dim Sum", description: "Three shrimp and pork dumplings.", price: 36, category: "Starters", image: photo("photo-1496116218417-1a781b1c416c") },
        { name: "Dumpling Feast", description: "Twelve mixed dumplings with dipping sauces.", price: 74, category: "Mains", image: photo("photo-1534422298391-e4f8c172dddb") },
        { name: "Chicken Noodle Stir-Fry", description: "Wok-fried noodles with chicken and vegetables.", price: 58, category: "Mains", image: photo("photo-1758979690131-11e2aa0b142b") },
        { name: "Miso Ramen", description: "Miso broth with noodles, egg and vegetables.", price: 60, category: "Mains", image: photo("photo-1638866281450-3933540af86a") }
    ],
    "Nono": [
        { name: "Margherita Pizza", description: "Fresh tomato sauce and mozzarella.", price: 54, category: "Mains", image: photo("photo-1574071318508-1cdbab80d002") },
        { name: "Truffle Pasta", description: "Creamy truffle sauce.", price: 78, category: "Mains", image: photo("photo-1611270629569-8b357cb88da9") },
        { name: "Tiramisu", description: "Classic Italian dessert.", price: 42, category: "Desserts", image: photo("photo-1571877227200-a0d98ea607e9") },
        { name: "Bruschetta", description: "Toasted bread with tomatoes and basil.", price: 32, category: "Starters", image: photo("photo-1506280754576-f6fa8a873550") }
    ],
    "Trattoria Luna": [
        { name: "Penne Bolognese", description: "Slow-cooked beef ragu with parmesan.", price: 72, category: "Mains", image: photo("photo-1621996346565-e3dbc646d9a9") },
        { name: "Spaghetti Pomodoro", description: "San Marzano tomatoes and fresh basil.", price: 62, category: "Mains", image: photo("photo-1608897013039-887f21d8c804") },
        { name: "Pepperoni Pizza", description: "Spicy pepperoni and mozzarella.", price: 66, category: "Mains", image: photo("photo-1628840042765-356cda07504e") },
        { name: "Tomato Bruschetta", description: "With red onion and balsamic glaze.", price: 34, category: "Starters", image: photo("photo-1572695157366-5e585ab2b69f") },
        { name: "Tiramisu Classico", description: "Mascarpone, espresso and cocoa.", price: 44, category: "Desserts", image: photo("photo-1766232333746-b0a2697d6d0d") }
    ],
    "Basilico": [
        { name: "Pizza Verde", description: "Pesto, rocket and cherry tomatoes.", price: 64, category: "Mains", image: photo("photo-1593560708920-61dd98c46a4e") },
        { name: "Pizza Rossa", description: "Cherry tomatoes and rosemary.", price: 58, category: "Mains", image: photo("photo-1513104890138-7c749659a591") },
        { name: "Garden Salad", description: "Seasonal vegetables and lemon dressing.", price: 42, category: "Starters", image: photo("photo-1547496502-affa22d38842") },
        LEMONADE
    ],
    "Grill House Burgers": [
        { name: "Classic Burger", description: "220g beef, lettuce, tomato and pickles.", price: 62, category: "Mains", image: photo("photo-1568901346375-23c9450c58cd") },
        { name: "Bacon Cheeseburger", description: "Beef, cheddar and crispy bacon.", price: 72, category: "Mains", image: photo("photo-1773394985083-48ebbd05de99") },
        FRIES,
        MILKSHAKE
    ],
    "Brooklyn Burger Bar": [
        { name: "Double Cheeseburger", description: "Two smashed patties with American cheese.", price: 78, category: "Mains", image: photo("photo-1572802419224-296b0aeee0d9") },
        { name: "Burger & Fries Combo", description: "Double cheeseburger with fries.", price: 84, category: "Mains", image: photo("photo-1766589220989-7fa0e4d9fa77") },
        { name: "Buffalo Wings", description: "Spicy wings with ranch dip.", price: 46, category: "Starters", image: photo("photo-1567620832903-9fc6debc209f") },
        FRIES,
        MILKSHAKE
    ],
    "Double Patty": [
        { name: "The Double", description: "Two patties, lettuce, tomato and house sauce.", price: 68, category: "Mains", image: photo("photo-1586190848861-99aa4a171e90") },
        { name: "Garden Burger", description: "Beef burger with extra fresh vegetables.", price: 60, category: "Mains", image: photo("photo-1610440042657-612c34d95e9f") },
        { name: "Fries Basket", description: "A big basket of golden fries.", price: 24, category: "Starters", image: photo("photo-1768252452214-38f555002147") },
        LEMONADE
    ],
    "Morning Bean": [
        LATTE,
        { name: "Iced Coffee", description: "Cold brew over ice with milk.", price: 18, category: "Drinks", image: photo("photo-1559496417-e7f25cb247f3") },
        { name: "Butter Croissant", description: "Baked fresh every morning.", price: 14, category: "Starters", image: photo("photo-1691480162735-9b91238080f6") },
        { name: "Cheesecake Slice", description: "Creamy cheesecake with coffee.", price: 32, category: "Desserts", image: photo("photo-1676300185983-d5f242babe34") }
    ],
    "Le Petit Croissant": [
        { name: "Croissant Basket", description: "Three fresh butter croissants.", price: 36, category: "Starters", image: photo("photo-1623334044303-241021148842") },
        { name: "Sugar Croissant", description: "Dusted with powdered sugar.", price: 15, category: "Desserts", image: photo("photo-1763207291761-e27bb059d851") },
        LATTE
    ],
    "Pancake Corner": [
        { name: "Blueberry Pancakes", description: "Fluffy pancakes with blueberries and banana.", price: 46, category: "Mains", image: photo("photo-1528207776546-365bb710ee93") },
        { name: "Berry Pancake Stack", description: "With fresh berries and maple syrup.", price: 52, category: "Mains", image: photo("photo-1612182062633-9ff3b3598e96") },
        { name: "Tall Stack", description: "Six golden pancakes with butter.", price: 48, category: "Mains", image: photo("photo-1757635964104-67218db55bca") },
        SMOOTHIE,
        LATTE
    ],
    "Gelato Bello": [
        { name: "Strawberry Gelato", description: "Fresh strawberry gelato in a waffle cone.", price: 22, category: "Desserts", image: photo("photo-1497034825429-c343d7c6a68f") },
        { name: "Chocolate Gelato", description: "Dark chocolate gelato, two scoops.", price: 24, category: "Desserts", image: photo("photo-1562790879-dfde82829db0") },
        { name: "Sprinkles Cone", description: "Vanilla soft serve with sprinkles.", price: 18, category: "Desserts", image: photo("photo-1629385701021-fcd568a743e8") },
        MILKSHAKE
    ],
    "Cheesecake Lab": [
        { name: "New York Cheesecake", description: "Classic baked cheesecake.", price: 34, category: "Desserts", image: photo("photo-1524351199678-941a58a3df50") },
        { name: "Blueberry Cheesecake", description: "Topped with blueberry compote.", price: 38, category: "Desserts", image: photo("photo-1774988867972-98caecc776d8") },
        { name: "Chocolate Cherry Cake", description: "Three layers with cream and cherries.", price: 42, category: "Desserts", image: photo("photo-1606890737304-57a1ca8a5b62") },
        LATTE
    ],
    "Sweet Spoon": [
        { name: "Chocolate Cake Slice", description: "Rich chocolate cake with cream.", price: 36, category: "Desserts", image: photo("photo-1768260732302-12822bd6427b") },
        { name: "Tiramisu Cup", description: "Tiramisu with orange and mint.", price: 34, category: "Desserts", image: photo("photo-1782458786741-eb404fea310a") },
        { name: "Strawberry Ice Cream", description: "Strawberry ice cream in a waffle cone.", price: 22, category: "Desserts", image: photo("photo-1791736733293-262b7e256876") },
        SMOOTHIE
    ],
    "Green Bowl": [
        { name: "Rainbow Bowl", description: "Quinoa, roasted vegetables and tahini.", price: 54, category: "Mains", image: photo("photo-1512621776951-a57141f2eefd") },
        { name: "Garden Bowl", description: "Fresh greens, avocado and seeds.", price: 50, category: "Mains", image: photo("photo-1623428187969-5da2dcea5ebf") },
        { name: "Hummus Plate", description: "Hummus with chickpeas and olive oil.", price: 34, category: "Starters", image: photo("photo-1637949385162-e416fb15b2ce") },
        SMOOTHIE
    ],
    "Falafel & Friends": [
        { name: "Falafel Plate", description: "Crispy falafel with tahini and salad.", price: 44, category: "Mains", image: photo("photo-1593001872095-7d5b3868fb1d") },
        { name: "Falafel Bowl", description: "Falafel with pickles and fresh vegetables.", price: 48, category: "Mains", image: photo("photo-1786174045076-1cd880429ef1") },
        { name: "Hummus & Pita", description: "Creamy hummus with warm pita.", price: 32, category: "Starters", image: photo("photo-1697126248475-a537cc5cce28") },
        LEMONADE
    ],
    "Fire & Smoke Steakhouse": [
        { name: "Grilled Entrecote", description: "300g entrecote, grilled to order.", price: 148, category: "Mains", image: photo("photo-1600891964092-4316c288032e") },
        { name: "Cast Iron Steak", description: "Served in a cast iron pan.", price: 156, category: "Mains", image: photo("photo-1761138785048-9dae4abb0a0c") },
        { name: "Steak Salad", description: "Seared steak over fresh greens.", price: 78, category: "Starters", image: photo("photo-1588168333986-5078d3ae3976") },
        { name: "Chocolate Cherry Cake", description: "Three layers with cream and cherries.", price: 44, category: "Desserts", image: photo("photo-1606890737304-57a1ca8a5b62") }
    ],
    "The Ribeye": [
        { name: "Ribeye Steak", description: "Aged ribeye with roasted vegetables.", price: 164, category: "Mains", image: photo("photo-1546964124-0cce460f38ef") },
        { name: "Meat & Vegetables Plate", description: "Grilled meat with seasonal vegetables.", price: 98, category: "Mains", image: photo("photo-1633436375795-12b3b339712f") },
        FRIES,
        LEMONADE
    ],
    "Grill Point": [
        { name: "Mixed Grill", description: "Grilled meats and vegetables for two.", price: 138, category: "Mains", image: photo("photo-1555939594-58d7cb561ad1") },
        { name: "Grilled Chicken Plate", description: "With vegetables and flatbread.", price: 72, category: "Mains", image: photo("photo-1777891258069-454e66f8bedc") },
        { name: "Roast Chicken", description: "With vegetables and mashed potatoes.", price: 76, category: "Mains", image: photo("photo-1762154194962-cccc677be031") },
        FRIES
    ]
};

const wait = (ms) => new Promise(r => setTimeout(r, ms));

const seedData = async () => {
    try {
        await fetch(`${API_BASE}/owners`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(masterOwnerPayload)
        });

        await fetch(`${API_BASE}/users`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(demoCustomerPayload)
        });

        const loginRes = await fetch(`${API_BASE}/owner-tokens`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: masterOwnerPayload.username, password: DEMO_PASSWORD })
        });
        const loginData = await loginRes.json();
        const token = loginData.token;

        const createdRestaurantIds = {};

        const ownerDetailsRes = await fetch(`${API_BASE}/owners/${loginData.id}`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const ownerData = await ownerDetailsRes.json();
        createdRestaurantIds["Zuzubra"] = ownerData.restaurants[0];

        for (const restData of additionalRestaurants) {
            const restRes = await fetch(`${API_BASE}/restaurants`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(restData)
            });

            if (restRes.ok) {
                const locationHeader = restRes.headers.get('Location');
                const newRestId = locationHeader.split('/').pop();
                createdRestaurantIds[restData.name] = newRestId;
            }
            await wait(100);
        }

        let productCount = 0;
        for (const [restName, restId] of Object.entries(createdRestaurantIds)) {
            if (!restId) continue;

            const products = productsByRestaurant[restName] || [];
            for (const product of products) {
                const prodRes = await fetch(`${API_BASE}/restaurants/${restId}/products`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(product)
                });
                if (prodRes.ok) productCount++;
                await wait(50);
            }
        }

        console.log(`Seeding finished: ${Object.keys(createdRestaurantIds).length} restaurants, ${productCount} products.`);
    } catch (error) {
        console.error("Seeding failed:", error.message);
    }
};
setTimeout(seedData, 15000);
setInterval(() => {}, 1000 * 60 * 60);
