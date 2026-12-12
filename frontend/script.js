/* =====================================================
   CRAVE - PREMIUM FOOD DELIVERY WEBSITE
   Complete JavaScript Application
   ===================================================== */

document.addEventListener("DOMContentLoaded", function() {

            "use strict";

            /* 1. DOM HELPERS */

            const $ = selector => document.querySelector(selector);

            const $$ = selector => [
                ...document.querySelectorAll(selector)
            ];

            const money = amount =>
                "₹" + Math.round(amount).toLocaleString("en-IN");

            function esc(value) {

                const characters = {
                    "&": "&amp;",
                    "<": "&lt;",
                    ">": "&gt;",
                    '"': "&quot;",
                    "'": "&#39;"
                };

                return String(value == null ? "" : value).replace(
                    /[&<>"']/g,
                    character => characters[character]
                );
            }

            /* =================================================
               2. WEBSITE ICONS
               ================================================= */

            const icons = {

                pin: `
            <path d="M20 10c0 5-8 11-8 11S4 15 4 10
                     a8 8 0 1 1 16 0Z"/>
            <circle cx="12" cy="10" r="2.5"/>
        `,

                chevron: `
            <path d="m6 9 6 6 6-6"/>
        `,

                heart: `
            <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0
                     L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6
                     L12 21l7.6-7.6a5.4 5.4 0 0 0 0-7.6Z"/>
        `,

                user: `
            <circle cx="12" cy="7" r="4"/>
            <path d="M4 21v-2a6 6 0 0 1 6-6h4
                     a6 6 0 0 1 6 6v2"/>
        `,

                bag: `
            <path d="M5 7h14l2 14H3L5 7Z"/>
            <path d="M9 9V5a3 3 0 0 1 6 0v4"/>
        `,

                search: `
            <circle cx="10.5" cy="10.5" r="6.5"/>
            <path d="m16 16 5 5"/>
        `,

                clock: `
            <circle cx="12" cy="12" r="9"/>
            <path d="M12 7v5l3 2"/>
        `,

                copy: `
            <rect x="8" y="8" width="12" height="12" rx="2"/>
            <path d="M16 8V5a2 2 0 0 0-2-2H5
                     a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>
        `,

                sort: `
            <path d="M4 7h16M7 12h10m-7 5h4"/>
        `,

                home: `
            <path d="m3 10 9-7 9 7v11H3Z"/>
            <path d="M9 21v-7h6v7"/>
        `,

                close: `
            <path d="m6 6 12 12M18 6 6 18"/>
        `,

                back: `
            <path d="m14 6-6 6 6 6"/>
        `,

                bike: `
            <circle cx="5" cy="17" r="3"/>
            <circle cx="19" cy="17" r="3"/>
            <path d="m5 17 4-9h6l4 9M9 8l-2-3h4m1 12 3-9"/>
        `
            };


            function icon(name) {

                return `
            <svg
                class="icon"
                viewBox="0 0 24 24"
                aria-hidden="true">

                ${icons[name] || ""}

            </svg>
        `;
            }


            function paintIcons(root = document) {

                root.querySelectorAll("[data-icon]").forEach(element => {

                    element.innerHTML = icon(element.dataset.icon);

                });
            }


            /* =================================================
               3. REAL FOOD IMAGES DATABASE
               ================================================= */

            const foodPhotos = {

                pizza: {
                    id: 10880324,
                    emoji: "🍕",
                    name: "Pizza"
                },

                burger: {
                    id: 15662255,
                    emoji: "🍔",
                    name: "Burger"
                },

                biryani: {
                    id: 35287417,
                    emoji: "🍛",
                    name: "Biryani"
                },

                bowl: {
                    id: 9045146,
                    emoji: "🥗",
                    name: "Salad"
                },

                noodles: {
                    id: 7458753,
                    emoji: "🍜",
                    name: "Noodles"
                },

                dessert: {
                    id: 33312981,
                    emoji: "🍰",
                    name: "Dessert"
                },

                dosa: {
                    id: 9619560,
                    emoji: "🥞",
                    name: "Dosa"
                },

                coffee: {
                    id: 9050512,
                    emoji: "☕",
                    name: "Coffee"
                }
            };


            /* =================================================
               4. IMAGE LOADING AND AUTOMATIC FALLBACK
               ================================================= */

            const photoCache = new Map();


            function emojiImage(kind) {

                const food = foodPhotos[kind] || {
                    emoji: "🍽️",
                    name: "Food"
                };

                const svg = `
            <svg xmlns="http://www.w3.org/2000/svg"
                 width="640"
                 height="640"
                 viewBox="0 0 640 640">

                <defs>

                    <linearGradient
                        id="background"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1">

                        <stop offset="0%" stop-color="#f4e6cf"/>

                        <stop offset="100%" stop-color="#d9b98b"/>

                    </linearGradient>

                </defs>

                <rect
                    width="640"
                    height="640"
                    fill="url(#background)"
                />

                <circle
                    cx="320"
                    cy="295"
                    r="220"
                    fill="#ffffff"
                    opacity="0.25"
                />

                <text
                    x="320"
                    y="300"
                    text-anchor="middle"
                    dominant-baseline="central"
                    font-size="250">

                    ${food.emoji}

                </text>

                <text
                    x="320"
                    y="560"
                    text-anchor="middle"
                    font-family="Arial"
                    font-size="38"
                    fill="#313d30">

                    ${food.name}

                </text>

            </svg>
        `;

                return "data:image/svg+xml;charset=utf-8," +
                    encodeURIComponent(svg);
            }


            function pic(kind, alt, extra = "") {

                return `
            <img
                class="crave-food-photo"
                data-food-photo="${kind}"
                src="${emojiImage(kind)}"
                alt="${esc(alt)}"
                decoding="async"
                ${extra}
            >
        `;
            }


            function probePhoto(url, timeout = 8000) {

                return new Promise(resolve => {

                    const image = new Image();

                    let finished = false;

                    function finish(result) {

                        if (finished) {
                            return;
                        }

                        finished = true;

                        clearTimeout(timer);

                        image.onload = null;
                        image.onerror = null;

                        resolve(result);
                    }

                    const timer = setTimeout(() => {

                        finish(null);

                    }, timeout);


                    image.onload = () => {

                        finish(
                            image.naturalWidth > 0 ?
                            url :
                            null
                        );
                    };


                    image.onerror = () => {

                        finish(null);

                    };


                    image.src = url;

                });
            }


            function resolvePhoto(kind) {

                if (!photoCache.has(kind)) {

                    const promise = (async() => {

                        const food = foodPhotos[kind];

                        if (!food) {
                            return null;
                        }


                        /* First Priority: Local Real JPG */

                        const localPhoto = await probePhoto(
                            `assets/${kind}.jpg`,
                            2000
                        );

                        if (localPhoto) {

                            return {
                                url: localPhoto,
                                real: true
                            };
                        }


                        /* Second Priority: Online HD Photograph */

                        const onlineUrl =
                            `https://images.pexels.com/photos/${food.id}/` +
                            `pexels-photo-${food.id}.jpeg` +
                            `?auto=compress&cs=tinysrgb&w=1000`;

                        const onlinePhoto = await probePhoto(
                            onlineUrl,
                            7000
                        );

                        if (onlinePhoto) {

                            return {
                                url: onlinePhoto,
                                real: true
                            };
                        }


                        /* Third Priority: Local SVG Artwork */

                        const artwork = await probePhoto(
                            `assets/${kind}.svg`,
                            2000
                        );

                        if (artwork) {

                            return {
                                url: artwork,
                                real: false
                            };
                        }


                        /* Final Priority: Emoji Image */

                        return {
                            url: emojiImage(kind),
                            real: false
                        };

                    })();

                    photoCache.set(kind, promise);
                }

                return photoCache.get(kind);
            }


            function enhancePhoto(image) {

                if (image.dataset.photoStarted) {

                    return;
                }

                image.dataset.photoStarted = "true";

                const kind = image.dataset.foodPhoto;


                /* Prevent Broken Image Icons */

                image.addEventListener("error", function() {

                    if (image.dataset.fallback === "true") {
                        return;
                    }

                    image.dataset.fallback = "true";

                    image.classList.remove("is-real-photo");

                    image.src = emojiImage(kind);

                });


                /* Replace Fallback With Successfully Loaded Photo */

                resolvePhoto(kind).then(result => {

                    if (!result || !image.isConnected) {

                        return;
                    }

                    image.classList.toggle(
                        "is-real-photo",
                        result.real
                    );

                    image.src = result.url;

                });
            }


            function scanPhotos(root) {

                if (root.nodeType !== 1 && root.nodeType !== 9) {
                    return;
                }

                if (
                    typeof root.matches === "function" &&
                    root.matches("img[data-food-photo]")
                ) {
                    enhancePhoto(root);
                }

                root.querySelectorAll("img[data-food-photo]")
                    .forEach(enhancePhoto);
            }

            const photoObserver = new MutationObserver(records => {

                records.forEach(record => {

                    record.addedNodes.forEach(scanPhotos);

                });
            });


            photoObserver.observe(document.body, {

                childList: true,

                subtree: true

            });


            /* =================================================
               5. FOOD CATEGORIES
               ================================================= */

            const categories = [

                ["Pizza", "pizza"],

                ["Burgers", "burger"],

                ["Biryani", "biryani"],

                ["Healthy", "bowl"],

                ["Chinese", "noodles"],

                ["Desserts", "dessert"],

                ["South Indian", "dosa"],

                ["Coffee", "coffee"]

            ];


            /* =================================================
               6. RESTAURANT DATABASE
               ================================================= */

            const restaurantData = [

                {
                    id: "slice",
                    name: "The Good Slice",
                    cuisine: "Pizza, Italian, Comfort Food",
                    kind: "pizza",
                    rating: 4.8,
                    time: 25,
                    price: 350,
                    offer: "30% OFF",
                    badge: "EDITOR'S PICK",

                    items: [

                        [
                            "Margherita Classica",
                            249,
                            true,
                            "Fresh mozzarella, tomato sauce and basil."
                        ],

                        [
                            "Garden Party Pizza",
                            319,
                            true,
                            "Roasted peppers, olives and mushrooms."
                        ],

                        [
                            "Hot Honey Pizza",
                            369,
                            false,
                            "Spicy chicken with mozzarella and honey."
                        ],

                        [
                            "Garlic Cheese Bread",
                            149,
                            true,
                            "Golden garlic bread with melted cheese."
                        ]

                    ]
                },


                {
                    id: "bun",
                    name: "Between the Buns",
                    cuisine: "Burgers, Fries, American",
                    kind: "burger",
                    rating: 4.6,
                    time: 22,
                    price: 280,
                    offer: "20% OFF",
                    badge: "FAN FAVOURITE",

                    items: [

                        [
                            "Smash Burger",
                            229,
                            false,
                            "Juicy chicken patty with house sauce."
                        ],

                        [
                            "Crispy Aloo Burger",
                            159,
                            true,
                            "Crunchy potato patty and vegetables."
                        ],

                        [
                            "Double Cheese Burger",
                            289,
                            false,
                            "Double chicken patty and double cheese."
                        ],

                        [
                            "Loaded Fries",
                            139,
                            true,
                            "Golden fries with creamy cheese sauce."
                        ]

                    ]
                },


                {
                    id: "biryani",
                    name: "House of Biryani",
                    cuisine: "Biryani, North Indian, Mughlai",
                    kind: "biryani",
                    rating: 4.7,
                    time: 32,
                    price: 320,
                    offer: "₹80 OFF",
                    badge: "BESTSELLER",

                    items: [

                        [
                            "Dum Chicken Biryani",
                            299,
                            false,
                            "Slow-cooked rice with aromatic spices."
                        ],

                        [
                            "Paneer Dum Biryani",
                            259,
                            true,
                            "Fragrant rice and tender paneer."
                        ],

                        [
                            "Hyderabadi Veg Biryani",
                            219,
                            true,
                            "Vegetables, saffron and fresh herbs."
                        ],

                        [
                            "Raita",
                            49,
                            true,
                            "Cool and creamy spiced yoghurt."
                        ]

                    ]
                },


                {
                    id: "green",
                    name: "The Green Table",
                    cuisine: "Healthy, Salads, Bowls",
                    kind: "bowl",
                    rating: 4.9,
                    time: 28,
                    price: 300,
                    offer: "15% OFF",
                    badge: "FEEL GOOD",

                    items: [

                        [
                            "Harvest Bowl",
                            279,
                            true,
                            "Fresh greens, grains and chickpeas."
                        ],

                        [
                            "Avocado Crunch Salad",
                            329,
                            true,
                            "Avocado and crisp seasonal vegetables."
                        ],

                        [
                            "Protein Power Bowl",
                            299,
                            true,
                            "Tofu, quinoa and nutritious seeds."
                        ],

                        [
                            "Fresh Lime Cooler",
                            99,
                            true,
                            "Fresh lime, mint and sparkling soda."
                        ]

                    ]
                },


                {
                    id: "wok",
                    name: "Wok This Way",
                    cuisine: "Chinese, Noodles, Asian",
                    kind: "noodles",
                    rating: 4.5,
                    time: 27,
                    price: 260,
                    offer: "25% OFF",
                    badge: "WOK FRESH",

                    items: [

                        [
                            "Schezwan Noodles",
                            229,
                            true,
                            "Wok-tossed noodles and spicy vegetables."
                        ],

                        [
                            "Chicken Hakka Noodles",
                            279,
                            false,
                            "Smoky noodles with tender chicken."
                        ],

                        [
                            "Chilli Paneer",
                            249,
                            true,
                            "Crispy paneer with tangy chilli sauce."
                        ],

                        [
                            "Veg Spring Rolls",
                            129,
                            true,
                            "Crunchy rolls with sweet chilli dip."
                        ]

                    ]
                },


                {
                    id: "sweet",
                    name: "Little Miss Sweet",
                    cuisine: "Desserts, Bakery, Cookies",
                    kind: "dessert",
                    rating: 4.8,
                    time: 20,
                    price: 210,
                    offer: "10% OFF",
                    badge: "SWEET TOOTH",

                    items: [

                        [
                            "Double Chocolate Cookie",
                            119,
                            true,
                            "Eggless cookie with rich chocolate chunks."
                        ],

                        [
                            "Belgian Brownie",
                            179,
                            true,
                            "Eggless, fudgy dark chocolate brownie."
                        ],

                        [
                            "Strawberry Cheesecake",
                            249,
                            true,
                            "Creamy eggless cheesecake and strawberries."
                        ],

                        [
                            "Cookie Box",
                            399,
                            true,
                            "Four freshly baked eggless cookies."
                        ]

                    ]
                },


                {
                    id: "dosa",
                    name: "Dosa & Co.",
                    cuisine: "South Indian, Breakfast, Dosa",
                    kind: "dosa",
                    rating: 4.6,
                    time: 25,
                    price: 180,
                    offer: "₹50 OFF",
                    badge: "LOCAL HERO",

                    items: [

                        [
                            "Masala Dosa",
                            159,
                            true,
                            "Crispy dosa with potato masala and chutney."
                        ],

                        [
                            "Mysore Dosa",
                            189,
                            true,
                            "Spicy red chutney and masala filling."
                        ],

                        [
                            "Ghee Podi Idli",
                            129,
                            true,
                            "Soft idlis tossed in ghee and podi."
                        ],

                        [
                            "Filter Coffee",
                            69,
                            true,
                            "Traditional South Indian filter coffee."
                        ]

                    ]
                },


                {
                    id: "coffee",
                    name: "Slow Mornings",
                    cuisine: "Coffee, Cafe, Beverages",
                    kind: "coffee",
                    rating: 4.7,
                    time: 18,
                    price: 200,
                    offer: "20% OFF",
                    badge: "COFFEE CLUB",

                    items: [

                        [
                            "Classic Cappuccino",
                            159,
                            true,
                            "Espresso with steamed milk and foam."
                        ],

                        [
                            "Iced Vanilla Latte",
                            199,
                            true,
                            "Chilled espresso with vanilla and milk."
                        ],

                        [
                            "Caramel Cold Coffee",
                            229,
                            true,
                            "Creamy iced coffee with caramel."
                        ],

                        [
                            "Butter Croissant",
                            119,
                            true,
                            "Flaky, golden, eggless butter pastry."
                        ]

                    ]
                },


                {
                    id: "garden",
                    name: "Basil & Brick",
                    cuisine: "Pizza, Italian, Vegetarian",
                    kind: "pizza",
                    rating: 4.4,
                    time: 35,
                    price: 390,
                    offer: "",
                    badge: "WOOD FIRED",

                    items: [

                        [
                            "Basil Pesto Pizza",
                            349,
                            true,
                            "Basil pesto with cherry tomatoes."
                        ],

                        [
                            "Four Cheese Pizza",
                            399,
                            true,
                            "A blend of four delicious cheeses."
                        ],

                        [
                            "Roasted Veg Pizza",
                            319,
                            true,
                            "Roasted vegetables and mozzarella."
                        ]

                    ]
                }

            ];


            /* =================================================
               7. PREPARE RESTAURANT DATA
               ================================================= */

            const restaurants = restaurantData.map(restaurant => ({

                ...restaurant,

                veg: restaurant.items.every(item => item[2]),

                items: restaurant.items.map(
                    ([name, price, veg, desc], index) => ({

                        id: `${restaurant.id}-${index}`,

                        name,
                        price,
                        veg,
                        desc,

                        kind: restaurant.kind,

                        restaurant: restaurant.id

                    })
                )

            }));


            const allItems = restaurants.flatMap(
                restaurant => restaurant.items
            );


            function byId(id) {

                return restaurants.find(
                    restaurant => restaurant.id === id
                );
            }


            function itemById(id) {

                return allItems.find(item => item.id === id);
            }


            /* =================================================
               8. LOCAL STORAGE
               ================================================= */

            function load(key, fallback) {

                try {

                    const value = localStorage.getItem(
                        "crave-" + key
                    );

                    return value ?
                        JSON.parse(value) :
                        fallback;

                } catch {

                    return fallback;

                }
            }


            function save(key, value) {

                try {

                    localStorage.setItem(
                        "crave-" + key,
                        JSON.stringify(value)
                    );

                } catch (error) {

                    console.warn(
                        "Local storage is unavailable.",
                        error
                    );
                }
            }


            /* =================================================
               9. APPLICATION STATE
               ================================================= */

            let cart = load("cart", {});

            let saved = load("favorites", []);

            let orders = load("orders", []);

            let profile = load("profile", null);

            let locationName = load("location", "Agra, India");

            let address = load("address", "");

            let coupon = load("coupon", "");

            let filter = "all";

            let category = "";

            let query = "";

            let sort = "recommended";

            let screen = "";

            let currentRestaurant = "";

            let trackId = "";

            let heroIndex = 0;

            let toastTimer;

            let focusBefore;


            if (!cart ||
                typeof cart !== "object" ||
                Array.isArray(cart)
            ) {

                cart = {};
            }


            if (!Array.isArray(saved)) {

                saved = [];
            }


            if (!Array.isArray(orders)) {

                orders = [];
            }


            /* Support only orders matching this project's format */

            orders = orders.filter(order =>
                order &&
                typeof order.id === "string" &&
                Number.isFinite(order.created) &&
                Number.isFinite(order.total) &&
                Array.isArray(order.items)
            );


            Object.keys(cart).forEach(id => {

                if (!itemById(id) ||
                    !Number.isInteger(cart[id]) ||
                    cart[id] <= 0
                ) {

                    delete cart[id];

                } else {

                    cart[id] = Math.min(cart[id], 99);
                }
            });


            /* =================================================
               10. SHOPPING CART CALCULATIONS
               ================================================= */

            function qtyTotal() {

                return Object.values(cart).reduce(
                    (total, quantity) => total + quantity,
                    0
                );
            }


            function totals() {

                const sub = Object.entries(cart).reduce(
                    (total, [id, quantity]) => {

                        return total +
                            itemById(id).price * quantity;

                    },
                    0
                );


                const subtotals = {};


                Object.entries(cart).forEach(([id, quantity]) => {

                    const item = itemById(id);

                    subtotals[item.restaurant] =
                        (subtotals[item.restaurant] || 0) +
                        item.price * quantity;

                });


                let restaurantDiscount = 0;


                Object.entries(subtotals).forEach(([id, value]) => {

                    const offer = byId(id).offer;

                    if (!offer) {

                        return;
                    }

                    const amount = Number(
                        offer.match(/\d+/)[0]
                    );

                    restaurantDiscount += offer.includes("%")

                    ?
                    Math.round(value * amount / 100)

                    :
                    Math.min(value, amount);

                });


                const discounted = sub - restaurantDiscount;


                const discount =
                    coupon === "CRAVE20" &&
                    orders.length === 0

                    ?
                    Math.min(
                        150,
                        Math.round(discounted * 0.20)
                    )

                : 0;


                const delivery = sub

                    ?
                    (
                        sub >= 499 ||
                        coupon === "FREESHIP" ?
                        0 :
                        35
                    )

                : 0;


                const tax = Math.round(
                    (discounted - discount) * 0.05
                );


                const total =
                    discounted -
                    discount +
                    delivery +
                    tax;


                return {

                    sub,

                    restaurantDiscount,

                    discount,

                    delivery,

                    tax,

                    total

                };
            }


            /* =================================================
               11. TOAST NOTIFICATIONS
               ================================================= */

            function notify(message) {

                const toast = $("#toast");

                toast.textContent = message;

                toast.classList.add("show");

                clearTimeout(toastTimer);

                toastTimer = setTimeout(() => {

                    toast.classList.remove("show");

                }, 2800);
            }


            /* =================================================
               12. UPDATE SHOPPING CART
               ================================================= */

            function updateCart() {

                save("cart", cart);

                save("coupon", coupon);

                const count = qtyTotal();

                $("#cartCount").textContent = count;

                $("#floatingCart").hidden = count === 0;

                $("#floatingQty").textContent =
                    count + (count === 1 ? " item" : " items");

                $("#floatingTotal").textContent =
                    money(totals().total);
            }


            function quantity(id, delta) {

                const item = itemById(id);

                if (!item) {

                    return;
                }

                const old = cart[id] || 0;

                const next = Math.min(
                    99,
                    Math.max(0, old + delta)
                );


                if (next > 0) {

                    cart[id] = next;

                } else {

                    delete cart[id];
                }


                if (qtyTotal() === 0) {

                    coupon = "";
                }


                updateCart();


                if (screen === "menu") {

                    renderMenu(currentRestaurant, true);
                }


                if (screen === "cart") {

                    renderCart(true);
                }


                if (delta > 0 && old === 0) {

                    notify(item.name + " added to your bag");
                }
            }


            /* =================================================
               13. EMPTY STATE TEMPLATE
               ================================================= */

            function empty(
                title,
                description,
                action = "reset",
                button = "Explore food"
            ) {

                return `
            <div class="empty">

                <div class="empty-icon">✳</div>

                <h3>${title}</h3>

                <p>${description}</p>

                <button
                    class="secondary"
                    data-action="${action}">

                    ${button}

                </button>

            </div>
        `;
            }


            /* =================================================
               14. RENDER FOOD CATEGORIES
               ================================================= */

            function renderCategories() {

                $("#categoryList").innerHTML = categories.map(

                    ([label, kind]) => `

                <button
                    class="category ${
                        category === kind
                            ? "selected"
                            : ""
                    }"
                    data-category="${kind}"
                    aria-pressed="${category === kind}">

                    <span class="category-image">

                        ${pic(kind, label)}

                    </span>

                    <strong>${label}</strong>

                </button>

            `

                ).join("");
            }


            /* =================================================
               15. SEARCH AND FILTER RESTAURANTS
               ================================================= */

            function getResults() {

                let results = restaurants.filter(restaurant => {

                    const matchesCategory = !category ||
                        restaurant.kind === category;


                    const searchableText = [

                        restaurant.name,

                        restaurant.cuisine,

                        ...restaurant.items.map(item => item.name)

                    ].join(" ").toLowerCase();


                    const matchesQuery = !query ||
                        searchableText.includes(
                            query.toLowerCase()
                        );


                    return matchesCategory && matchesQuery;

                });


                if (filter === "fast") {

                    results = results.filter(
                        restaurant => restaurant.time < 30
                    );
                }


                if (filter === "rating") {

                    results = results.filter(
                        restaurant => restaurant.rating >= 4.7
                    );
                }


                if (filter === "veg") {

                    results = results.filter(
                        restaurant => restaurant.veg
                    );
                }


                if (filter === "offers") {

                    results = results.filter(
                        restaurant => restaurant.offer
                    );
                }


                if (sort === "rating") {

                    results.sort((a, b) => b.rating - a.rating);
                }


                if (sort === "fast") {

                    results.sort((a, b) => a.time - b.time);
                }


                if (sort === "low") {

                    results.sort((a, b) => a.price - b.price);
                }


                if (sort === "high") {

                    results.sort((a, b) => b.price - a.price);
                }


                return results;
            }


            /* =================================================
               16. RESTAURANT CARDS
               ================================================= */

            function renderGrid() {

                const results = getResults();


                $("#resultsCount").textContent =
                    `${results.length} ${
                results.length === 1 ? "spot" : "spots"
            } to explore`;


                $("#restaurantGrid").innerHTML = results.length

                    ?
                    results.map((restaurant, index) => `

                <article
                    class="restaurant-card"
                    style="animation-delay:${index * 0.045}s"
                    data-menu="${restaurant.id}"
                    tabindex="0"
                    role="button"
                    aria-label="Open ${esc(restaurant.name)} menu">

                    <div class="card-image">

                        ${pic(
                            restaurant.kind,
                            restaurant.name,
                            'loading="lazy"'
                        )}

                        <span class="card-badge">

                            ${restaurant.badge}

                        </span>

                        <button
                            class="fav-btn ${
                                saved.includes(restaurant.id)
                                    ? "saved"
                                    : ""
                            }"

                            data-fav="${restaurant.id}"

                            aria-label="Toggle favourite"

                            aria-pressed="${
                                saved.includes(restaurant.id)
                            }">

                            ${icon("heart")}

                        </button>

                    </div>


                    <div class="card-content">

                        <div class="card-title-row">

                            <h3>${restaurant.name}</h3>

                            <span class="rating">

                                ★ ${restaurant.rating.toFixed(1)}

                            </span>

                        </div>

                        <p class="cuisine">

                            ${restaurant.cuisine}

                        </p>


                        <div class="card-meta">

                            <span>

                                ${icon("clock")}

                                ${restaurant.time}–${
                                    restaurant.time + 5
                                } min

                            </span>


                            <span>

                                · ${money(restaurant.price)}
                                for one

                            </span>


                            ${
                                restaurant.offer

                                    ? `
                                        <span class="card-offer">

                                            ${restaurant.offer}

                                        </span>
                                    `

                                    : ""
                            }

                        </div>

                    </div>

                </article>

            `).join("")

            : empty(
                "Nothing cooking here.",
                "Try a different search or clear your filters."
            );


        $("#activeSearch").innerHTML = query || category

            ? `
                <div class="search-tag">

                    Showing ${

                        query

                            ? `results for “${esc(query)}”`

                            : categories.find(
                                item => item[1] === category
                            )[0]

                    }

                    <button data-action="reset">

                        Clear ×

                    </button>

                </div>
            `

            : "";


        $$("[data-filter]").forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.filter === filter
            );

            button.setAttribute(
                "aria-pressed",
                String(button.dataset.filter === filter)
            );

        });


        renderCategories();
    }


    function scrollToRestaurants() {

        $("#restaurants").scrollIntoView({

            behavior: "smooth",

            block: "start"

        });
    }


    function runSearch(value) {

        query = value.trim();

        category = "";

        filter = "all";

        $("#search").value = query;

        renderGrid();

        scrollToRestaurants();
    }


    function reset() {

        query = "";

        category = "";

        filter = "all";

        sort = "recommended";

        $("#search").value = "";

        $("#sort").value = sort;

        renderGrid();

        closePanel();

        scrollToRestaurants();
    }


    /* =================================================
       17. ANIMATED HERO CAROUSEL
       ================================================= */

    const featured = [

        [
            "slice",
            "The good slice.",
            "A little cheesy. A lot irresistible."
        ],

        [
            "bun",
            "Stacked with love.",
            "Big bites, even bigger feelings."
        ],

        [
            "biryani",
            "Spice of life.",
            "A bowl full of fragrant happiness."
        ],

        [
            "green",
            "Feel good food.",
            "Fresh, bright and made for you."
        ],

        [
            "wok",
            "A little wok magic.",
            "Your favourite flavours, tossed fresh."
        ],

        [
            "sweet",
            "Sweet little things.",
            "A delicious reason to celebrate."
        ],

        [
            "dosa",
            "Golden and crisp.",
            "A comforting South Indian classic."
        ],

        [
            "coffee",
            "Slow down, sip up.",
            "A little moment just for you."
        ]

    ];


    function renderHero() {

        const [id, name, description] = featured[heroIndex];

        $("#heroImage").innerHTML = pic(
            byId(id).kind,
            name
        );

        $("#heroDish").textContent = name;

        $("#heroSub").textContent = description;

        $(".hero-art-top span:last-child").textContent =

            String(heroIndex + 1).padStart(2, "0") +

            " / 08";


        $("#heroDots").innerHTML = featured.map(

            (_, index) => `

                <button
                    class="${index === heroIndex ? "active" : ""}"
                    data-slide="${index}"
                    aria-label="Featured dish ${index + 1}"
                    aria-pressed="${index === heroIndex}">

                </button>

            `

        ).join("");
    }


    setInterval(() => {

        if (
            document.hidden ||
            !$("#panel").hidden ||
            window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches
        ) {

            return;
        }

        heroIndex = (heroIndex + 1) % featured.length;

        renderHero();

    }, 6500);


    /* =================================================
       18. FAVOURITES SYSTEM
       ================================================= */

    function fav(id) {

        if (!byId(id)) {

            return;
        }


        if (saved.includes(id)) {

            saved = saved.filter(
                favourite => favourite !== id
            );

            notify("Removed from favourites");

        } else {

            saved.push(id);

            notify("Saved to your favourites");
        }


        save("favorites", saved);

        renderGrid();


        if (screen === "favorites") {

            renderFavorites(true);
        }
    }


    /* =================================================
       19. SLIDING PANEL SYSTEM
       ================================================= */

    function openPanel(
        title,
        body,
        footer = "",
        back = "",
        keep = false
    ) {

        const panel = $("#panel");

        const alreadyOpen = !panel.hidden;

        const scroll = keep ? panel.scrollTop : 0;


        if (!alreadyOpen) {

            focusBefore = document.activeElement;
        }


        panel.hidden = false;

        $("#overlay").hidden = false;

        document.body.style.overflow = "hidden";


        $("#panelContent").innerHTML = `

            <div class="panel-head">

                ${
                    back

                        ? `
                            <button
                                class="icon-btn"
                                data-action="${back}"
                                aria-label="Go back">

                                ${icon("back")}

                            </button>
                        `

                        : ""
                }


                <h2>${title}</h2>


                <button
                    class="icon-btn"
                    data-action="close"
                    aria-label="Close dialog">

                    ${icon("close")}

                </button>

            </div>


            <div class="panel-body">

                ${body}

            </div>


            ${
                footer

                    ? `
                        <div class="panel-footer">

                            ${footer}

                        </div>
                    `

                    : ""
            }

        `;


        panel.scrollTop = scroll;

        paintIcons(panel);


        if (!alreadyOpen) {

            panel.querySelector(
                ".panel-head button"
            ).focus({

                preventScroll: true

            });
        }
    }


    function closePanel() {

        if ($("#panel").hidden) {

            return;
        }


        $("#panel").hidden = true;

        $("#overlay").hidden = true;

        document.body.style.overflow = "";

        screen = "";

        trackId = "";


        if (focusBefore?.isConnected) {

            focusBefore.focus({

                preventScroll: true

            });
        }
    }


    /* =================================================
       20. QUANTITY BUTTONS
       ================================================= */

    function qtyControl(id) {

        const count = cart[id] || 0;


        return `

            <span class="qty">

                ${
                    count

                        ? `
                            <button
                                data-item="${id}"
                                data-delta="-1"
                                aria-label="Decrease quantity">

                                −

                            </button>


                            <span>${count}</span>


                            <button
                                data-item="${id}"
                                data-delta="1"
                                aria-label="Increase quantity">

                                +

                            </button>
                        `

                        : `
                            <button
                                class="add"
                                data-item="${id}"
                                data-delta="1">

                                ADD +

                            </button>
                        `
                }

            </span>

        `;
    }


    /* =================================================
       21. RESTAURANT MENU
       ================================================= */

    function renderMenu(id, keep = false) {

        const restaurant = byId(id);

        if (!restaurant) {

            return;
        }


        screen = "menu";

        currentRestaurant = id;


        const menu = restaurant.items.map(item => `

            <div class="menu-item">

                <div>

                    <span
                        class="veg-mark ${
                            item.veg ? "" : "nonveg"
                        }"

                        title="${
                            item.veg
                                ? "Vegetarian"
                                : "Non-vegetarian"
                        }">

                    </span>

                    <h4>${item.name}</h4>

                    <small>${money(item.price)}</small>

                    <p>${item.desc}</p>

                </div>


                <div class="menu-right">

                    ${pic(item.kind, item.name)}

                    ${qtyControl(item.id)}

                </div>

            </div>

        `).join("");


        openPanel(

            restaurant.name,

            `
                <div class="panel-cover">

                    ${pic(
                        restaurant.kind,
                        restaurant.name
                    )}

                </div>


                <div class="card-title-row">

                    <h3>${restaurant.cuisine}</h3>

                    <span class="rating">

                        ★ ${restaurant.rating}

                    </span>

                </div>


                <p class="muted">

                    ${restaurant.time}–${
                        restaurant.time + 5
                    } min

                    · ${money(restaurant.price)} for one

                    · ${

                        restaurant.veg

                            ? "Pure vegetarian"

                            : "Veg & non-veg available"

                    }

                </p>


                ${
                    restaurant.offer

                        ? `
                            <div class="panel-banner">

                                ✳ Featured offer:
                                ${restaurant.offer}

                                · Automatically applied.

                            </div>
                        `

                        : ""
                }


                <h3>Kitchen favourites</h3>

                <p class="muted">

                    Freshly prepared, just for you.

                </p>


                <div class="menu-list">

                    ${menu}

                </div>
            `,


            qtyTotal()

                ? `
                    <strong>

                        ${qtyTotal()} items ·
                        ${money(totals().sub)}

                    </strong>

                    <button
                        class="primary"
                        data-action="cart">

                        View bag ↗

                    </button>
                `

                : "",

            "",

            keep
        );
    }


    /* =================================================
       22. BILL DETAILS
       ================================================= */

    function bill() {

        const total = totals();


        return `

            <div class="bill">

                <h3>Bill details</h3>


                <div class="bill-row">

                    <span>Item total</span>

                    <span>${money(total.sub)}</span>

                </div>


                ${
                    total.restaurantDiscount

                        ? `
                            <div class="bill-row discount">

                                <span>Restaurant offers</span>

                                <span>

                                    − ${money(
                                        total.restaurantDiscount
                                    )}

                                </span>

                            </div>
                        `

                        : ""
                }


                ${
                    total.discount

                        ? `
                            <div class="bill-row discount">

                                <span>Coupon discount</span>

                                <span>

                                    − ${money(total.discount)}

                                </span>

                            </div>
                        `

                        : ""
                }


                <div class="bill-row">

                    <span>Delivery fee</span>

                    <span>

                        ${
                            total.delivery

                                ? money(total.delivery)

                                : "FREE"
                        }

                    </span>

                </div>


                <div class="bill-row">

                    <span>Estimated taxes (5%)</span>

                    <span>${money(total.tax)}</span>

                </div>


                <div class="bill-row total">

                    <span>To pay</span>

                    <span>${money(total.total)}</span>

                </div>

            </div>

        `;
    }


    /* =================================================
       23. SHOPPING CART PANEL
       ================================================= */

    function renderCart(keep = false) {

        screen = "cart";


        if (!qtyTotal()) {

            openPanel(

                "Your bag",

                empty(

                    "A little empty.",

                    "Add something delicious to get started.",

                    "close",

                    "Find food"

                )
            );

            return;
        }


        const lines = Object.entries(cart).map(

            ([id, quantity]) => {

                const item = itemById(id);


                return `

                    <div class="cart-line">

                        ${pic(item.kind, item.name)}


                        <div class="cart-name">

                            <h4>${item.name}</h4>

                            <small>

                                ${byId(item.restaurant).name}

                            </small>

                        </div>


                        ${qtyControl(id)}


                        <strong>

                            ${money(item.price * quantity)}

                        </strong>

                    </div>

                `;
            }

        ).join("");


        openPanel(

            "Your bag",

            `
                <p>

                    ${qtyTotal()} items of pure happiness.

                </p>


                ${lines}


                <label
                    class="form-label"
                    for="couponInput">

                    Have a coupon?

                </label>


                <form
                    class="form-row"
                    id="couponForm">

                    <input
                        class="field"
                        id="couponInput"
                        name="coupon"
                        placeholder="CRAVE20 or FREESHIP"
                        value="${esc(coupon)}"
                        maxlength="20"
                        required
                    >


                    <button
                        class="secondary"
                        type="submit">

                        Apply

                    </button>

                </form>


                ${
                    coupon

                        ? `
                            <p class="muted">

                                ✓ ${esc(coupon)} applied

                                <button
                                    class="plain-link"
                                    data-action="remove-coupon">

                                    Remove

                                </button>

                            </p>
                        `

                        : `
                            <p class="muted">

                                Try CRAVE20 for 20% off
                                your first order, up to ₹150.

                            </p>
                        `
                }


                ${bill()}


                <p class="muted">

                    Free delivery on orders of ₹499 or more.

                </p>
            `,


            `
                <strong>

                    ${money(totals().total)}

                </strong>


                <button
                    class="primary"
                    data-action="checkout">

                    Checkout ↗

                </button>
            `,

            "",

            keep
        );
    }


    /* =================================================
       24. COUPON SYSTEM
       ================================================= */

    function applyCoupon(code) {

        code = code.trim().toUpperCase();


        if (!qtyTotal()) {

            notify("Add food to your bag first");

            return;
        }


        if (
            code === "CRAVE20" &&
            orders.length > 0
        ) {

            notify(
                "CRAVE20 is only for your first order"
            );

            return;
        }


        if (!["CRAVE20", "FREESHIP"].includes(code)) {

            notify("Invalid coupon code");

            return;
        }


        coupon = code;

        updateCart();

        renderCart(true);

        notify("Coupon applied successfully!");
    }


    /* =================================================
       25. CHECKOUT SYSTEM
       ================================================= */

    function renderCheckout() {

        if (!qtyTotal()) {

            renderCart();

            return;
        }


        screen = "checkout";


        openPanel(

            "Checkout",

            `
                <form id="checkoutForm">

                    <div class="panel-banner">

                        ✳ Demo checkout — no real payment
                        or delivery.

                    </div>


                    <h3>Delivery details</h3>


                    <label
                        class="form-label"
                        for="checkoutName">

                        Full name

                    </label>

                    <input
                        class="field"
                        id="checkoutName"
                        name="name"
                        maxlength="70"
                        autocomplete="name"
                        value="${esc(profile?.name || "")}"
                        required
                    >


                    <label
                        class="form-label"
                        for="phone">

                        Mobile number

                    </label>

                    <input
                        class="field"
                        id="phone"
                        name="phone"
                        type="tel"
                        pattern="[0-9]{10}"
                        maxlength="10"
                        autocomplete="tel"
                        placeholder="10-digit mobile number"
                        value="${esc(profile?.phone || "")}"
                        required
                    >


                    <label
                        class="form-label"
                        for="address">

                        Delivery address

                    </label>

                    <textarea
                        class="field"
                        id="address"
                        name="address"
                        minlength="8"
                        maxlength="250"
                        placeholder="House number, street, area"
                        required
                    >${esc(address)}</textarea>


                    <p class="muted">

                        ${esc(locationName)}

                    </p>


                    <h3>Payment method</h3>


                    <div class="pay-options">


                        <label class="pay-option">

                            <input
                                type="radio"
                                name="payment"
                                value="Cash on delivery"
                                checked
                            >

                            Cash on delivery (Demo)

                        </label>


                        <label class="pay-option">

                            <input
                                type="radio"
                                name="payment"
                                value="UPI demo"
                            >

                            UPI (Simulated)

                        </label>


                        <label class="pay-option">

                            <input
                                type="radio"
                                name="payment"
                                value="Card demo"
                            >

                            Card (Simulated)

                        </label>


                    </div>


                    ${bill()}


                    <label
                        class="form-label"
                        for="notes">

                        Delivery notes (Optional)

                    </label>


                    <textarea
                        class="field"
                        id="notes"
                        name="notes"
                        maxlength="200"
                        placeholder="Landmark or instructions">
                    </textarea>

                </form>
            `,


            `
                <strong>

                    ${money(totals().total)}

                </strong>


                <button
                    class="primary"
                    type="submit"
                    form="checkoutForm">

                    Place demo order ↗

                </button>
            `,

            "cart"
        );
    }


    /* =================================================
       26. PLACE ORDER
       ================================================= */

    function placeOrder(form) {

        if (!qtyTotal()) {

            return;
        }


        const data = Object.fromEntries(
            new FormData(form)
        );


        if (

            !data.name.trim() ||

            data.address.trim().length < 8 ||

            !/^[0-9]{10}$/.test(data.phone)

        ) {

            notify("Please enter valid delivery details");

            return;
        }


        const id = "CR-" +

            Date.now()
                .toString(36)
                .slice(-7)
                .toUpperCase();


        const order = {

            id,

            created: Date.now(),

            items: Object.entries(cart).map(

                ([id, quantity]) => ({

                    id,

                    q: quantity

                })
            ),

            total: totals().total,

            payment: data.payment,

            address: data.address.trim(),

            location: locationName,

            name: data.name.trim(),

            notes: data.notes.trim()

        };


        orders.unshift(order);

        save("orders", orders);


        address = data.address.trim();

        save("address", address);


        cart = {};

        coupon = "";


        updateCart();

        renderTrack(id);

        notify("Demo order placed successfully!");
    }


    /* =================================================
       27. ORDER TRACKING
       ================================================= */

    const trackSteps = [

        [
            "Order confirmed",
            "We've received your demo order."
        ],

        [
            "Preparing your food",
            "The kitchen is working its magic."
        ],

        [
            "On the way",
            "Your simulated delivery is on its way."
        ],

        [
            "Delivered",
            "Enjoy your good food moment!"
        ]

    ];


    function stage(order) {

        if (order.cancelled) {

            return -1;
        }

        return Math.max(

            0,

            Math.min(

                3,

                Math.floor(
                    (Date.now() - order.created) / 12000
                )

            )
        );
    }


    function renderTrack(id, keep = false) {

        const order = orders.find(
            item => item.id === id
        );


        if (!order) {

            renderOrders();

            return;
        }


        screen = "track";

        trackId = id;


        const currentStage = stage(order);


        const trackingHTML = currentStage < 0

            ? ""

            : `
                <div class="tracker">

                    ${trackSteps.map(

                        ([title, description], index) => `

                            <div class="track-step ${

                                index < currentStage

                                    ? "done"

                                    : index === currentStage

                                        ? "active"

                                        : ""

                            }">

                                <i>

                                    ${
                                        index < currentStage

                                            ? "✓"

                                            : index + 1
                                    }

                                </i>


                                <div>

                                    <b>${title}</b>

                                    <small>

                                        ${description}

                                    </small>

                                </div>

                            </div>

                        `

                    ).join("")}

                </div>
            `;


        openPanel(

            "Track your order",

            `
                <div class="center">

                    <div class="success-mark">

                        ${currentStage < 0 ? "×" : "✓"}

                    </div>


                    <h3>

                        ${
                            currentStage < 0

                                ? "Order cancelled"

                                : currentStage === 3

                                    ? "Delivered!"

                                    : "Good food is coming."
                        }

                    </h3>


                    <p>

                        Order #${esc(order.id)}

                        · ${money(order.total)}

                    </p>


                    <div class="panel-banner">

                        Demo tracking · Updates every
                        12 seconds.

                    </div>

                </div>


                ${trackingHTML}


                <div class="order-card">

                    <h3>Delivering to</h3>

                    <p>

                        ${esc(order.address)}

                        <br>

                        ${esc(order.location)}

                    </p>

                    <p>

                        Payment: ${esc(order.payment)}

                    </p>

                </div>


                ${
                    currentStage === 0

                        ? `
                            <button
                                class="secondary full"
                                data-cancel="${esc(order.id)}">

                                Cancel demo order

                            </button>
                        `

                        : ""
                }
            `,


            `
                <button
                    class="primary"
                    data-action="orders">

                    View all orders

                </button>
            `,

            "orders",

            keep
        );
    }


    /* =================================================
       28. ORDER HISTORY
       ================================================= */

    function renderOrders() {

        screen = "orders";

        trackId = "";


        const content = orders.length

            ? orders.map(order => `

                <div class="order-card">

                    <div>

                        <strong>

                            #${esc(order.id)}

                        </strong>


                        <span class="rating">

                            ${
                                order.cancelled

                                    ? "Cancelled"

                                    : trackSteps[stage(order)][0]
                            }

                        </span>

                    </div>


                    <p>

                        ${
                            new Date(
                                order.created
                            ).toLocaleString("en-IN")
                        }

                        · ${money(order.total)}

                    </p>


                    <p>

                        ${
                            order.items.map(item =>

                                esc(
                                    itemById(item.id)?.name ||
                                    "Food item"
                                ) + " × " + Number(item.q)

                            ).join(", ")
                        }

                    </p>


                    <div>

                        <button
                            class="plain-link"
                            data-track="${esc(order.id)}">

                            Track order ↗

                        </button>


                        <button
                            class="secondary"
                            data-reorder="${esc(order.id)}">

                            Reorder

                        </button>

                    </div>

                </div>

            `).join("")

            : empty(

                "No orders yet.",

                "Your delicious adventures will appear here.",

                "close",

                "Explore restaurants"

            );


        openPanel("Your orders", content);
    }


    /* =================================================
       29. SAVED RESTAURANTS
       ================================================= */

    function renderFavorites(keep = false) {

        screen = "favorites";


        const results = restaurants.filter(

            restaurant => saved.includes(restaurant.id)

        );


        const content = results.length

            ? results.map(restaurant => `

                <div
                    class="mini-card"
                    data-menu="${restaurant.id}"
                    tabindex="0"
                    role="button">

                    ${pic(
                        restaurant.kind,
                        restaurant.name
                    )}


                    <div>

                        <h4>${restaurant.name}</h4>

                        <p>

                            ★ ${restaurant.rating}

                            · ${restaurant.time} min

                        </p>

                    </div>


                    <button
                        class="fav-btn saved"
                        style="position:static"
                        data-fav="${restaurant.id}"
                        aria-label="Remove favourite">

                        ${icon("heart")}

                    </button>

                </div>

            `).join("")

            : empty(

                "Save a little happiness.",

                "Tap the heart to save your restaurants.",

                "close",

                "Discover food"

            );


        openPanel(

            "Your favourites",

            content,

            "",

            "",

            keep
        );
    }


    /* =================================================
       30. DELIVERY LOCATION
       ================================================= */

    function renderLocation() {

        screen = "location";


        const locations = [

            "Agra, India",

            "Ghaziabad, India",

            "New Delhi, India",

            "Noida, India",

            "Mumbai, India",

            "Bengaluru, India"

        ];


        openPanel(

            "Where are you hungry?",

            `
                <p>

                    Choose a delivery area or enter your own.

                </p>


                <form id="locationForm">

                    <label
                        class="form-label"
                        for="locationInput">

                        Delivery location

                    </label>


                    <div class="form-row">

                        <input
                            class="field"
                            id="locationInput"
                            name="location"
                            value="${esc(locationName)}"
                            placeholder="Area, city"
                            maxlength="60"
                            required
                        >


                        <button
                            class="secondary"
                            type="submit">

                            Save

                        </button>

                    </div>

                </form>


                <div class="section-label">

                    POPULAR LOCATIONS

                </div>


                ${locations.map(location => `

                    <button
                        class="location-choice"
                        data-location="${location}">

                        ${icon("pin")}

                        ${location}

                        <span style="margin-left:auto">

                            ↗

                        </span>

                    </button>

                `).join("")}
            `
        );
    }


    function setLocation(value) {

        if (!value.trim()) {

            notify("Please enter your location");

            return;
        }


        locationName = value.trim();

        save("location", locationName);

        $("#locationName").textContent = locationName;

        closePanel();

        notify("Delivery location updated");
    }


    /* =================================================
       31. USER ACCOUNT
       ================================================= */

    function renderAccount() {

        screen = "account";


        openPanel(

            profile

                ? "Hello, " + esc(profile.name.split(" ")[0])

                : "Welcome to Crave.",


            `
                ${
                    profile

                        ? `
                            <div class="panel-banner">

                                Your demo profile

                                · ${esc(profile.phone)}

                            </div>
                        `

                        : `
                            <p>

                                Join the good food club.
                                Create your local demo profile.

                            </p>
                        `
                }


                <form id="profileForm">

                    <label
                        class="form-label"
                        for="profileName">

                        Full name

                    </label>

                    <input
                        class="field"
                        id="profileName"
                        name="name"
                        maxlength="70"
                        value="${esc(profile?.name || "")}"
                        required
                    >


                    <label
                        class="form-label"
                        for="profilePhone">

                        Mobile number

                    </label>

                    <input
                        class="field"
                        id="profilePhone"
                        name="phone"
                        type="tel"
                        pattern="[0-9]{10}"
                        maxlength="10"
                        value="${esc(profile?.phone || "")}"
                        required
                    >


                    <button
                        class="primary full"
                        style="margin-top:16px"
                        type="submit">

                        ${
                            profile

                                ? "Update profile"

                                : "Create demo profile"
                        }

                    </button>

                </form>


                <div class="section-label">

                    YOUR CRAVE

                </div>


                <button
                    class="location-choice"
                    data-action="orders">

                    ${icon("bag")}

                    Your orders

                    <span style="margin-left:auto">↗</span>

                </button>


                <button
                    class="location-choice"
                    data-action="favorites">

                    ${icon("heart")}

                    Favourites

                    <span style="margin-left:auto">↗</span>

                </button>


                <button
                    class="location-choice"
                    data-action="location">

                    ${icon("pin")}

                    Delivery location

                    <span style="margin-left:auto">↗</span>

                </button>


                ${
                    profile

                        ? `
                            <button
                                class="secondary full"
                                style="margin-top:20px"
                                data-action="logout">

                                Sign out

                            </button>
                        `

                        : ""
                }
            `
        );
    }


    /* =================================================
       32. OFFERS PANEL
       ================================================= */

    function renderOffers() {

        screen = "offers";


        openPanel(

            "Good food. Better deals.",

            `
                <p>

                    Good things come with a little extra.

                </p>


                <div class="order-card">

                    <h3>20% off your first order</h3>

                    <p>

                        Save up to ₹150 with CRAVE20.

                        First demo order only.

                    </p>


                    <button
                        class="secondary"
                        data-code="CRAVE20">

                        ${qtyTotal() ? "Apply" : "Copy"}

                        CRAVE20

                    </button>

                </div>


                <div class="order-card">

                    <h3>Free delivery</h3>

                    <p>

                        Use FREESHIP to waive delivery charges.

                    </p>


                    <button
                        class="secondary"
                        data-code="FREESHIP">

                        ${qtyTotal() ? "Apply" : "Copy"}

                        FREESHIP

                    </button>

                </div>


                <div class="order-card">

                    <h3>On the house</h3>

                    <p>

                        Orders of ₹499 or more automatically
                        qualify for free delivery.

                    </p>

                </div>


                <button
                    class="primary full"
                    data-action="show-offers">

                    Browse restaurants with offers ↗

                </button>
            `
        );
    }


    /* =================================================
       33. COPY COUPON CODE
       ================================================= */

    async function copyCode(code = "CRAVE20") {

        try {

            await navigator.clipboard.writeText(code);

            notify(code + " copied!");

        } catch {

            const textarea = document.createElement(
                "textarea"
            );

            textarea.value = code;

            textarea.style.position = "fixed";

            textarea.style.opacity = "0";

            document.body.append(textarea);

            textarea.select();


            // let copied = false;


            // try {

            //     copied = document.execCommand("copy");

            // } catch {

            //     copied = false;
            // }
            let copied;

try {
    copied = document.execCommand("copy");
} catch {
    copied = false;
}


            textarea.remove();


            notify(

                copied

                    ? code + " copied!"

                    : "Use code " + code

            );
        }
    }


    /* =================================================
       34. ABOUT AND SUPPORT
       ================================================= */

    function renderAbout() {

        screen = "about";


        openPanel(

            "Our story",

            `
                <div class="eyebrow">

                    ✳ THE GOOD FOOD CLUB

                </div>


                <h3 style="margin-top:20px">

                    Life tastes better with a little crave.

                </h3>


                <p>

                    Crave is an original food-ordering concept
                    designed to bring delicious food and
                    beautiful digital experiences together.

                </p>


                <p>

                    This prototype runs entirely in your browser.
                    Restaurants and orders are simulated.

                </p>


                <button
                    class="primary full"
                    data-action="close">

                    Keep exploring

                </button>
            `
        );
    }


    function renderHelp() {

        screen = "help";


        openPanel(

            "Help & support",

            `
                <h3>How can we help?</h3>


                <details class="order-card">

                    <summary>

                        Is this a real delivery service?

                    </summary>

                    <p>

                        No. Crave is a frontend demonstration.
                        Payments and delivery are simulated.

                    </p>

                </details>


                <details class="order-card">

                    <summary>

                        Where is my order?

                    </summary>

                    <p>

                        Open your order history to check
                        simulated delivery tracking.

                    </p>


                    <button
                        class="plain-link"
                        data-action="orders">

                        Your orders ↗

                    </button>

                </details>


                <details class="order-card">

                    <summary>

                        How do I clear my data?

                    </summary>

                    <p>

                        Clear website data in your browser
                        settings to remove locally saved
                        demo information.

                    </p>

                </details>


                <button
                    class="secondary full"
                    data-action="orders">

                    View orders

                </button>
            `
        );
    }


    /* =================================================
       35. APPLICATION ACTION CONTROLLER
       ================================================= */

    function action(name) {

        switch (name) {

            case "close":

                closePanel();

                break;


            case "cart":

                renderCart();

                break;


            case "checkout":

                renderCheckout();

                break;


            case "location":

                renderLocation();

                break;


            case "favorites":

                renderFavorites();

                break;


            case "account":

                renderAccount();

                break;


            case "orders":

                renderOrders();

                break;


            case "offers":

                renderOffers();

                break;


            case "copy-code":

                copyCode();

                break;


            case "remove-coupon":

                coupon = "";

                updateCart();

                renderCart(true);

                notify("Coupon removed");

                break;


            case "show-offers":

                closePanel();

                filter = "offers";

                query = "";

                category = "";

                $("#search").value = "";

                renderGrid();

                scrollToRestaurants();

                break;


            case "reset":

                reset();

                break;


            case "hero-menu":

                renderMenu(
                    featured[heroIndex][0]
                );

                break;


            case "top":

                closePanel();

                window.scrollTo({

                    top: 0,

                    behavior: "smooth"

                });

                break;


            case "search":

                closePanel();

                window.scrollTo({

                    top: 0,

                    behavior: "smooth"

                });

                $("#search").focus({

                    preventScroll: true

                });

                break;


            case "logout":

                profile = null;

                save("profile", profile);

                renderAccount();

                notify("Signed out of demo profile");

                break;


            case "about":

                renderAbout();

                break;


            case "help":

                renderHelp();

                break;

        }
    }


    /* =================================================
       36. GLOBAL CLICK EVENT HANDLER
       ================================================= */

    document.addEventListener("click", event => {

        const button = event.target.closest(
            "button, [data-menu]"
        );

        if (!button) {

            return;
        }


        const data = button.dataset;


        if (data.fav) {

            event.stopPropagation();

            fav(data.fav);

            return;
        }


        if (data.item) {

            quantity(
                data.item,
                Number(data.delta)
            );

            return;
        }


        if (data.action) {

            action(data.action);

            return;
        }


        if (data.query !== undefined) {

            runSearch(data.query);

            return;
        }


        if (data.filter) {

            filter = filter === data.filter

                ? "all"

                : data.filter;

            renderGrid();

            return;
        }


        if (data.category) {

            category = category === data.category

                ? ""

                : data.category;


            query = "";

            filter = "all";

            $("#search").value = "";

            renderGrid();

            scrollToRestaurants();

            return;
        }


        if (data.slide !== undefined) {

            heroIndex = Number(data.slide);

            renderHero();

            return;
        }


        if (data.location) {

            setLocation(data.location);

            return;
        }


        if (data.code) {

            if (qtyTotal()) {

                applyCoupon(data.code);

            } else {

                copyCode(data.code);
            }

            return;
        }


        if (data.track) {

            renderTrack(data.track);

            return;
        }


        /* Reorder Previous Food */

        if (data.reorder) {

            const order = orders.find(

                item => item.id === data.reorder

            );


            if (order) {

                order.items.forEach(({ id, q }) => {

                    if (
                        itemById(id) &&
                        Number.isInteger(q) &&
                        q > 0
                    ) {

                        cart[id] = Math.min(

                            99,

                            (cart[id] || 0) + q

                        );
                    }
                });


                updateCart();

                renderCart();

                notify("Order added to your bag");
            }

            return;
        }


        /* Cancel Order */

        if (data.cancel) {

            const order = orders.find(

                item => item.id === data.cancel

            );


            if (order && stage(order) === 0) {

                order.cancelled = true;

                save("orders", orders);

                renderTrack(order.id);

                notify("Demo order cancelled");

            } else {

                notify(
                    "This order can no longer be cancelled"
                );
            }

            return;
        }


        if (data.menu) {

            renderMenu(data.menu);
        }
    });


    /* =================================================
       37. FORM SUBMISSION HANDLER
       ================================================= */

    document.addEventListener("submit", event => {

        const form = event.target;


        if (form.id === "searchForm") {

            event.preventDefault();

            runSearch($("#search").value);
        }


        else if (form.id === "couponForm") {

            event.preventDefault();

            applyCoupon(
                form.elements.coupon.value
            );
        }


        else if (form.id === "checkoutForm") {

            event.preventDefault();

            placeOrder(form);
        }


        else if (form.id === "locationForm") {

            event.preventDefault();

            setLocation(
                form.elements.location.value
            );
        }


        else if (form.id === "profileForm") {

            event.preventDefault();


            const name =
                form.elements.name.value.trim();


            const phone =
                form.elements.phone.value.trim();


            if (

                !name ||

                !/^[0-9]{10}$/.test(phone)

            ) {

                notify(
                    "Enter a valid name and mobile number"
                );

                return;
            }


            profile = {

                name,

                phone

            };


            save("profile", profile);

            renderAccount();

            notify("Demo profile saved successfully");
        }

    });


    /* =================================================
       38. LIVE SEARCH AND SORTING
       ================================================= */

    $("#sort").addEventListener("change", event => {

        sort = event.target.value;

        renderGrid();

    });


    let searchTimer;


    $("#search").addEventListener("input", event => {

        clearTimeout(searchTimer);


        searchTimer = setTimeout(() => {

            query = event.target.value.trim();

            category = "";

            renderGrid();

        }, 180);

    });


    /* =================================================
       39. OVERLAY AND KEYBOARD ACCESSIBILITY
       ================================================= */

    $("#overlay").addEventListener(

        "click",

        closePanel

    );


    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closePanel();
        }


        if (

            (event.key === "Enter" || event.key === " ") &&

            event.target.matches("[data-menu]")

        ) {

            event.preventDefault();

            renderMenu(
                event.target.dataset.menu
            );
        }


        if (

            event.key === "Tab" &&

            !$("#panel").hidden

        ) {

            const focusable = [

                ...$("#panel").querySelectorAll(

                    'button:not([disabled]), ' +

                    'input, select, textarea, ' +

                    'a[href], [tabindex="0"]'

                )

            ].filter(

                element =>

                    element.offsetWidth ||

                    element.offsetHeight

            );


            if (!focusable.length) {

                return;
            }


            const first = focusable[0];

            const last = focusable.at(-1);


            if (

                event.shiftKey &&

                document.activeElement === first

            ) {

                event.preventDefault();

                last.focus();

            }


            else if (

                !event.shiftKey &&

                document.activeElement === last

            ) {

                event.preventDefault();

                first.focus();
            }
        }

    });


    /* =================================================
       40. AUTOMATIC ORDER TRACKING UPDATE
       ================================================= */

    let previousStage;

    let previousTrackId;


    setInterval(() => {

        if (screen === "track" && trackId) {

            const order = orders.find(

                item => item.id === trackId

            );


            if (order) {

                const currentStage = stage(order);


                if (

                    previousStage !== currentStage ||

                    previousTrackId !== trackId

                ) {

                    previousStage = currentStage;

                    previousTrackId = trackId;

                    renderTrack(trackId, true);
                }
            }

        } else {

            previousStage = undefined;

            previousTrackId = undefined;
        }

    }, 1000);


    /* =================================================
       41. INITIALIZE WEBSITE
       ================================================= */

    function initializeWebsite() {

        $("#locationName").textContent = locationName;

        paintIcons();

        renderGrid();

        renderHero();

        updateCart();

        scanPhotos(document);


        console.log(

            "%c Crave initialized successfully! ",

            "background:#313d30;color:white;" +

            "padding:12px;border-radius:8px;"

        );
    }


    initializeWebsite();

});