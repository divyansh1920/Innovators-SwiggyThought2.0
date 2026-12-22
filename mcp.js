// Simulated Swiggy MCP client for the Squad Kitty prototype.
//
// Tool names and argument shapes follow the official Swiggy MCP reference
// (https://mcp.swiggy.com/builders/docs/reference/, read 21 Dec 2026).
// Responses are generated in the browser from window.SAMPLE. Nothing is sent to Swiggy,
// no order is placed, no table is booked and no money moves.
//
// Calls that Swiggy MCP does NOT offer (collecting shares from several people,
// holding a kitty balance, voting, refunds) go through KittyService below and are
// logged as "Squad Kitty service", so the two are never confused.
(() => {
  const S = window.SAMPLE;
  const ENDPOINT = { food: "https://mcp.swiggy.com/food", dineout: "https://mcp.swiggy.com/dineout" };
  const log = [];
  const subs = [];
  let seq = 0;
  let cart = null;      // simulated server-side food cart (one restaurant per cart, as documented)
  const orders = {};    // simulated orders by id

  const km = (a, b, c, d) => { const R = 6371, t = x => x * Math.PI / 180, dl = t(c - a), dn = t(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(t(a)) * Math.cos(t(c)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  window.KM = km;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rid = p => p + "-" + Date.now().toString(36).toUpperCase() + (++seq);
  const emit = () => subs.forEach(f => f(log));

  function record(kind, server, tool, args, data, summary) {
    log.unshift({ n: log.length + 1, at: new Date(), kind, server, tool, args, data, summary });
    emit();
  }

  function need(args, keys, tool) {
    for (const k of keys) if (args[k] === undefined || args[k] === "") throw new Error(tool + ": missing required " + k);
  }

  const R = id => S.food.find(r => r.id === id);
  const D = id => S.dineout.find(r => r.id === id);
  const itemId = (r, i) => r.id.replace("sim-r-", "sim-m-") + "-" + i;
  const items = r => r.menu.map(([name, price, isVeg, category, best], i) => ({
    menu_item_id: itemId(r, i), name, price, isVeg, category, isBestseller: !!best, inStock: true,
    restaurant_id: r.id, restaurant_name: r.name, hasVariants: false, hasAddons: false
  }));

  function pricing(c) {
    const item_total = c.items.reduce((s, x) => s + x.price * x.quantity, 0);
    const delivery_charge = S.fees.delivery;
    const taxes_and_charges = Math.round(item_total * S.fees.taxRate) + S.fees.platform;
    const coupon_discount = c.coupon ? c.coupon.off : 0;
    return { item_total, delivery_charge, delivery_charge_strikeoff: null, taxes_and_charges, to_pay: item_total + delivery_charge + taxes_and_charges - coupon_discount, coupon_discount };
  }

  function cartView(addressId) {
    if (!cart) return { items: [], item_count: 0, addressId };
    const p = pricing(cart);
    const r = R(cart.restaurantId);
    return {
      cart_id: cart.id, result: "SIMULATED",
      restaurant: { id: r.id, name: r.name, area: r.areaName, deliverySubtitle: r.deliveryTimeMinutes + " mins" },
      items: cart.items.map(x => ({ menu_item_id: x.menu_item_id, name: x.name, quantity: x.quantity, is_veg: x.isVeg, subtotal: x.price * x.quantity, total: x.price * x.quantity, final_price: x.price * x.quantity, in_stock: true, variants: [], addons: [], valid_addons: [] })),
      item_count: cart.items.reduce((s, x) => s + x.quantity, 0),
      pricing: { item_total: p.item_total, delivery_charge: p.delivery_charge, delivery_charge_strikeoff: p.delivery_charge_strikeoff, taxes_and_charges: p.taxes_and_charges, to_pay: p.to_pay },
      offers: { coupon_applied: cart.coupon ? cart.coupon.id : null, coupon_discount: p.coupon_discount, free_delivery_applied: false },
      addressId
    };
  }

  function slotsFor(r, date) {
    // 7 days from `date`, as documented for get_available_slots.
    const out = [];
    const base = new Date(date + "T00:00:00");
    for (let d = 0; d < 7; d++) {
      const day = new Date(base); day.setDate(base.getDate() + d);
      const ds = day.getFullYear() + "-" + String(day.getMonth() + 1).padStart(2, "0") + "-" + String(day.getDate()).padStart(2, "0");
      for (let m = 12 * 60; m <= 22 * 60 + 30; m += 30) {
        const t = new Date(day); t.setHours(0, m, 0, 0);
        const hh = Math.floor(m / 60), mm = m % 60;
        const inv = ((hh * 7 + d * 3 + r.id.length + mm) % 9) + (hh >= 19 && hh <= 21 ? 0 : 4); // fewer tables at peak
        const slotId = Number(r.id.replace(/\D/g, "")) * 100000 + d * 1000 + m;
        out.push({
          slotId, dateStr: ds, displayTime: (hh % 12 || 12) + ":" + String(mm).padStart(2, "0") + (hh < 12 ? " AM" : " PM"),
          reservationTime: Math.floor(t.getTime() / 1000), slotGroupName: hh < 16 ? "Lunch" : "Dinner", availableInventory: inv,
          isFree: true,
          deals: r.deals.map((x, i) => ({
            itemId: r.id + "-" + (900 + i), ticketId: String(900 + i), slotId, title: x.title, discountPercentage: x.pct,
            isFree: x.free, bookingPrice: x.free ? 0 : x.price, displayFee: x.free ? "Free" : "₹" + x.price, availableInventory: inv, soldOut: inv === 0
          }))
        });
      }
    }
    return out;
  }

  // ---------- Simulated tool handlers (documented names and arguments) ----------
  const TOOLS = {
    food: {
      get_addresses: () => ({ addresses: S.addresses.filter(a => a.kind === "saved").map(a => ({ id: a.id, addressLine: a.line, annotation: a.label, lat: a.latitude, lng: a.longitude })), pagination: { page: 1, pageSize: 10, hasMore: false } }),
      search_restaurants: a => {
        need(a, ["query"], "search_restaurants");
        const q = a.query.toLowerCase();
        const list = S.food.filter(r => r.tags.includes(q) || r.cuisines.some(c => c.toLowerCase().includes(q)) || r.name.toLowerCase().includes(q));
        return {
          query: a.query, totalRestaurants: list.length, hasMore: false, dishes: [],
          restaurants: list.map(r => ({ id: r.id, name: r.name, cuisines: r.cuisines, avgRating: r.avgRating, totalRatings: r.totalRatings, costForTwo: r.costForTwo, areaName: r.areaName, distanceKm: r.distanceKm, deliveryTimeMinutes: r.deliveryTimeMinutes, offer: r.offer, availabilityStatus: r.availabilityStatus, nextOpenTime: r.nextOpenTime }))
        };
      },
      get_restaurant_menu: a => {
        need(a, ["restaurantId"], "get_restaurant_menu");
        const r = R(a.restaurantId); if (!r) throw new Error("Restaurant not found");
        const all = items(r), cats = [...new Set(all.map(x => x.category))];
        return {
          restaurant: { id: r.id, name: r.name, areaName: r.areaName, cuisines: r.cuisines, avgRating: r.avgRating, isOpen: r.availabilityStatus === "OPEN" },
          categories: cats.map(c => ({ title: c, totalItems: all.filter(x => x.category === c).length, items: all.filter(x => x.category === c).map(x => ({ id: x.menu_item_id, name: x.name, price: x.price, inStock: true, isVeg: x.isVeg, isBestseller: x.isBestseller })) })),
          totalCategories: cats.length, page: 1, pageSize: 8, hasMore: false
        };
      },
      update_food_cart: a => {
        need(a, ["restaurantId", "cartItems"], "update_food_cart");
        const r = R(a.restaurantId), all = items(r);
        cart = { id: rid("SIMCART"), restaurantId: r.id, coupon: null, items: a.cartItems.map(ci => ({ ...all.find(x => x.menu_item_id === ci.menu_item_id), quantity: ci.quantity })) };
        return cartView(a.addressId);
      },
      get_food_cart: a => { need(a, ["addressId"], "get_food_cart"); return cartView(a.addressId); },
      fetch_food_coupons: a => {
        need(a, ["restaurantId", "addressId"], "fetch_food_coupons");
        const total = cart ? pricing({ ...cart, coupon: null }).item_total : 0;
        const coupons = S.coupons.map(c => ({ id: c.id, title: c.title, subtitle: c.subtitle, applicable: total >= c.min }));
        return { coupon_sections: [{ title: "Sample coupons", coupons }], summary: { total_coupons: coupons.length, applicable_coupons: coupons.filter(c => c.applicable).length, sections_count: 1, filter_applied: "COD only" } };
      },
      apply_food_coupon: a => {
        const c = S.coupons.find(x => x.id === a.couponCode);
        if (cart && c && pricing({ ...cart, coupon: null }).item_total >= c.min) cart.coupon = c;
        return cartView(a.addressId);
      },
      get_payment_options: a => ({
        platforms: { mobile: { groupName: "UPI apps", methods: [] }, desktop: { groupName: "Scan QR", methods: [] } },
        cod: { available: true, id: "COD", displayName: "Cash on delivery" }, swiggyMoney: { available: false, id: "SwiggyPay", displayName: "Swiggy Money" },
        agenticPaymentEligible: true, allMethods: [{ id: "UPI", kind: "qr", displayName: "UPI (scan QR)" }, { id: "COD", displayName: "Cash on delivery" }],
        paymentAmount: cart ? String(pricing(cart).to_pay) : null, addressId: a.addressId, placeOrderToolName: "place_food_order"
      }),
      place_food_order: a => {
        need(a, ["addressId"], "place_food_order");
        if (!cart || !cart.items.length) throw new Error("Cart is empty");
        const r = R(cart.restaurantId), p = pricing(cart), orderId = rid("SIM-ORDER");
        orders[orderId] = { placedAt: Date.now(), eta: r.deliveryTimeMinutes };
        const res = { orderId, status: "SIMULATED_PLACED", normalizedStatus: "success", items: cart.items.map(x => x.quantity + " × " + x.name), restaurantName: r.name, restaurantAddress: r.areaName, totalAmount: p.to_pay, estimatedDelivery: r.deliveryTimeMinutes + " mins (sample)", deliveryAddress: (S.addresses.find(x => x.id === a.addressId) || {}).line };
        cart = null;
        return res;
      },
      track_food_order: a => {
        const o = orders[a.orderId]; if (!o) return { orders: [] };
        const secs = (Date.now() - o.placedAt) / 1000; // demo clock: 1 real second = 1 minute
        const steps = [[0, "Order confirmed (simulated)"], [3, "Food is being prepared (simulated)"], [12, "Delivery partner picked up the order (simulated)"], [22, "Arriving at your drop point (simulated)"], [28, "Delivered (simulated)"]];
        const cur = steps.filter(s => secs >= s[0]).pop();
        return { orders: [{ orderId: a.orderId, title: cur[1], subtitle: "Sample tracking. No real delivery exists.", etaText: Math.max(0, Math.round(o.eta - secs)) + " mins", orderStatus: cur[1].split(" (")[0].toUpperCase().replace(/ /g, "_"), progressPercentage: String(Math.min(100, Math.round(secs / 28 * 100))) }] };
      }
    },
    dineout: {
      search_restaurants_dineout: a => {
        need(a, ["query", "latitude", "longitude"], "search_restaurants_dineout");
        const q = a.query.toLowerCase();
        const list = S.dineout.map(r => ({ r, km: km(a.latitude, a.longitude, r.lat, r.lng) }))
          .filter(({ r, km }) => km <= 7 && (r.tags.includes(q) || r.cuisine.some(c => c.toLowerCase().includes(q)) || r.locality.toLowerCase().includes(q)))
          .sort((x, y) => x.km - y.km).slice(0, a.limit || 10);
        return {
          latitude: a.latitude, longitude: a.longitude, total: list.length, offset: 0,
          restaurants: list.map(({ r, km }) => ({ id: r.id, name: r.name, cuisine: r.cuisine, locality: r.locality, area: r.area, costForTwo: r.costForTwo, distance: Math.max(0.2, km).toFixed(1) + " km", availableDeals: r.deals.map((d, i) => ({ dealTitle: d.title, ticketId: String(900 + i) })) }))
        };
      },
      get_available_slots: a => {
        need(a, ["restaurantId", "date", "latitude", "longitude"], "get_available_slots");
        const r = D(a.restaurantId);
        return { restaurantId: r.id, restaurantName: r.name, date: a.date, latitude: a.latitude, longitude: a.longitude, slots: slotsFor(r, a.date) };
      },
      book_table: a => {
        need(a, ["restaurantId", "slotId", "itemId", "reservationTime", "guestCount", "latitude", "longitude"], "book_table");
        if (a.guestCount < 1 || a.guestCount > 20) throw new Error("guestCount must be 1 to 20");
        const r = D(a.restaurantId), t = new Date(a.reservationTime * 1000);
        return { orderId: rid("SIM-TABLE"), isDineout: true, restaurantName: r.name, restaurantLocation: r.locality, reservationDate: t.toDateString(), reservationTime: t.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }), guestCount: a.guestCount, status: "SIMULATED_CONFIRMED" };
      }
    }
  };

  // ---------- Public API ----------
  window.MCP = {
    log, subscribe: f => { subs.push(f); f(log); },
    // Same envelope the docs describe: read structuredContent, check isError first.
    async call(server, tool, args = {}, summarise) {
      await wait(250 + Math.random() * 350);
      try {
        const data = TOOLS[server][tool](args);
        record("mcp", ENDPOINT[server], tool, args, data, summarise ? summarise(data) : "");
        return { isError: false, structuredContent: { success: true, data } };
      } catch (e) {
        record("mcp-error", ENDPOINT[server], tool, args, { success: false, error: { message: e.message } }, e.message);
        return { isError: true, structuredContent: { success: false, error: { message: e.message } } };
      }
    },
    resetCart() { cart = null; }
  };

  // Squad Kitty's own service. None of this exists in Swiggy MCP today; it is the part we propose Swiggy builds.
  window.KittyService = {
    async act(action, args, summary) {
      await wait(200 + Math.random() * 250);
      const data = { simulated: true, ...args, ref: rid("SIM-KITTY") };
      record("kitty", "Squad Kitty service (proposed, not in Swiggy MCP)", action, args, data, summary || "");
      return data;
    }
  };
})();
