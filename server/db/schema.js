import { pgTable, varchar, text, integer, serial, decimal, timestamp,json, boolean, jsonb, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const orderStatusEnum = pgEnum('order_status', [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
    'refunded'
]);

export const paymentStatusEnum = pgEnum("payment_status", [
    "pending",
    "processing",
    "completed",
    "failed",
    "refunded",
    "cancelled"
]);

export const paymentMethodEnum = pgEnum('payment_method', [
    'credit_card',
    'debit_card',
    'upi',
    'net_banking',
    'wallet',
    'cod'
]);

// ===========================
// USER MANAGEMENT
// ===========================
// ✅ PRODUCTS
export const products = pgTable('products', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    slug: varchar('slug', { length: 255 }).notNull().unique(),
    description: text('description'),
    shortDescription: text('short_description'),
    sku: varchar('sku', { length: 100 }).unique(),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    comparePrice: decimal('compare_price', { precision: 10, scale: 2 }),
    costPrice: decimal('cost_price', { precision: 10, scale: 2 }),
    categoryId: integer('category_id').references(() => categories.id, { onDelete: 'set null' }),
    brandId: integer('brand_id').references(() => brands.id, { onDelete: 'set null' }),
    stock: integer('stock').default(0),
    lowStockThreshold: integer('low_stock_threshold').default(10),
    weight: decimal('weight', { precision: 10, scale: 2 }),
    dimensions: jsonb('dimensions'),
    isFeatured: boolean('is_featured').default(false),
    isActive: boolean('is_active').default(true),
    rating: decimal('rating', { precision: 3, scale: 2 }).default('0'),
    reviewCount: integer('review_count').default(0),
    soldCount: integer('sold_count').default(0),
    viewCount: integer('view_count').default(0),
    metaTitle: varchar('meta_title', { length: 255 }),
    metaDescription: text('meta_description'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

// ✅ PRODUCT VARIANTS
export const productVariants = pgTable("product_variants", {
    id: serial("id").primaryKey(),

    // 🔗 Relation to product
    productId: integer("product_id")
        .notNull()
        .references(() => products.id, { onDelete: "cascade" }),

    // 🏷️ Basic fields
    name: varchar("name", { length: 255 }).notNull(),

    // 🧩 Store selected attributes as JSON
    selectedAttributes: json("selected_attributes").default([]).notNull(),

    imageUrl: text("image_url"),

    // 💰 Price fields
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    stock: integer("stock").default(0),
    isActive: boolean("is_active").default(true),

    // 🕒 Timestamps
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});


export const variantAttributeValues = pgTable('variant_attribute_values', {
    id: serial('id').primaryKey(),

    variantId: integer('variant_id')
        .notNull()
        .references(() => productVariants.id, { onDelete: 'cascade' }),

    attributeValueId: integer('attribute_value_id')
        .notNull()
        .references(() => attributeValues.id, { onDelete: 'cascade' }),

    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const variantImages = pgTable("variant_images", {
    id: serial("id").primaryKey(),
    variantId: integer("variant_id")
        .notNull()
        .references(() => productVariants.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    altText: varchar("alt_text", { length: 255 }),
    isPrimary: boolean("is_primary").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});


// ✅ ADDRESSES
export const addresses = pgTable('addresses', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    fullName: varchar('full_name', { length: 200 }).notNull(),
    phone: varchar('phone', { length: 20 }).notNull(),
    addressLine1: varchar('address_line1', { length: 255 }).notNull(),
    addressLine2: varchar('address_line2', { length: 255 }),
    city: varchar('city', { length: 100 }).notNull(),
    state: varchar('state', { length: 100 }).notNull(),
    postalCode: varchar('postal_code', { length: 20 }).notNull(),
    country: varchar('country', { length: 100 }).default('India'),
    isDefault: boolean('is_default').default(false),
    addressType: varchar('address_type', { length: 20 }).default('home'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ✅ ORDERS
export const orders = pgTable("orders", {
    id: serial("id").primaryKey(),
    orderNumber: varchar("order_number", { length: 50 }).notNull().unique(),
    userId: integer("user_id").notNull().references(() => users.id),
    status: orderStatusEnum("status").default("pending").notNull(),
    subtotal: decimal("subtotal", { precision: 10, scale: 2 }).notNull(),
    taxAmount: decimal("tax_amount", { precision: 10, scale: 2 }).default("0").notNull(),
    shippingAmount: decimal("shipping_amount", { precision: 10, scale: 2 }).default("0").notNull(),
    discountAmount: decimal("discount_amount", { precision: 10, scale: 2 }).default("0").notNull(),
    totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
    paymentMethod: varchar("payment_method", { length: 50 }).default("cod").notNull(), // ✅ NEW
    shippingAddressId: integer("shipping_address_id").references(() => addresses.id),
    billingAddressId: integer("billing_address_id").references(() => addresses.id),
    shippingAddress: jsonb("shipping_address"),
    billingAddress: jsonb("billing_address"),
    customerNote: text("customer_note"),
    adminNote: text("admin_note"),
    couponCode: varchar("coupon_code", { length: 50 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ✅ ORDER ITEMS (store full variant JSON)
export const orderItems = pgTable('order_items', {
    id: serial('id').primaryKey(),
    orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
    productId: integer('product_id').notNull().references(() => products.id),
    variantData: jsonb('variant_data'), // ✅ store full variant object
    productName: varchar('product_name', { length: 255 }).notNull(),
    productImage: varchar('product_image', { length: 500 }),
    quantity: integer('quantity').notNull(),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    totalPrice: decimal('total_price', { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp('created_at').defaultNow(),
});




export const roles = pgTable("roles", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 50 }).unique().notNull(),
    displayName: varchar("display_name", { length: 100 }).notNull(),
    description: text("description"),
    isSystem: boolean("is_system").default(false),
    permissions: jsonb("permissions").default({}),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});

export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    username: varchar("username", { length: 50 }).notNull().unique(),
    email: varchar("email", { length: 100 }).notNull().unique(),
    password: varchar("password", { length: 255 }).notNull(),
    firstName: varchar("first_name", { length: 50 }),
    lastName: varchar("last_name", { length: 50 }),
    roleId: integer("role_id").references(() => roles.id, { onDelete: 'set null' }),
    status: varchar("status").default("active"),
    profileImageUrl: varchar("profile_image_url"),
    createdBy: integer("created_by").references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});

export const userPermissions = pgTable("user_permissions", {
    id: serial("id").primaryKey(),
    userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
    module: varchar("module").notNull(),
    enabled: boolean("enabled").default(false),
    canRead: boolean("can_read").default(false),
    canWrite: boolean("can_write").default(false),
    canDelete: boolean("can_delete").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
});

export const activities = pgTable("activities", {
    id: serial("id").primaryKey(),
    type: varchar("type").notNull(),
    description: text("description").notNull(),
    entityType: varchar("entity_type"),
    entityId: varchar("entity_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    createdBy: integer("created_by").notNull().references(() => users.id),
});


// ===========================
// CATEGORY MANAGEMENT
// ===========================

export const categories = pgTable("categories", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull().unique(),
    description: text("description"),
    parentId: integer("parent_id").references(() => categories.id, { onDelete: "set null" }),
    image: text("image"),
    icon: text("icon"),
    isActive: boolean("is_active").default(true),
    displayOrder: integer("display_order").default(0),
    metaTitle: varchar("meta_title", { length: 255 }),
    metaDescription: text("meta_description"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ===========================
// BRAND MANAGEMENT
// ===========================

export const brands = pgTable('brands', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    description: text('description'),
    logo: text('logo'),
    isActive: boolean('is_active').default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


export const productImages = pgTable('product_images', {
    id: serial('id').primaryKey(),
    productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    imageUrl: text('image_url').notNull(),
    altText: varchar('alt_text', { length: 255 }),
    displayOrder: integer('display_order').default(0),
    isPrimary: boolean('is_primary').default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const attributes = pgTable('attributes', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    displayName: varchar('display_name', { length: 100 }).notNull(),
    isActive: boolean('is_active').default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const attributeValues = pgTable('attribute_values', {
    id: serial('id').primaryKey(),
    attributeId: integer('attribute_id').notNull().references(() => attributes.id, { onDelete: 'cascade' }),
    value: varchar('value', { length: 100 }).notNull(),
    displayValue: varchar('display_value', { length: 100 }).notNull(),
    colorCode: varchar('color_code', { length: 7 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ===========================
// CART & WISHLIST
// ===========================

export const cart = pgTable('cart', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
    sessionId: varchar('session_id', { length: 255 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


export const cartItems = pgTable('cart_items', {
    id: serial('id').primaryKey(),
    cartId: integer('cart_id').notNull().references(() => cart.id, { onDelete: 'cascade' }),
    productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    variantData: jsonb('variant_data'), // new JSON column
    quantity: integer('quantity').notNull().default(1),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});



export const wishlist = pgTable('wishlist', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ===========================
// ORDER MANAGEMENT
// ===========================


export const orderStatusHistory = pgTable('order_status_history', {
    id: serial('id').primaryKey(),
    orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
    status: orderStatusEnum('status').notNull(),
    note: text('note'),
    createdBy: integer('created_by').references(() => users.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ===========================
// PAYMENT MANAGEMENT
// ===========================

export const payments = pgTable('payments', {
    id: serial('id').primaryKey(),
    orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
    transactionId: varchar('transaction_id', { length: 255 }).unique(),
    paymentMethod: paymentMethodEnum('payment_method').notNull(),
    paymentStatus: paymentStatusEnum('payment_status').default('pending').notNull(),
    amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
    paymentGateway: varchar('payment_gateway', { length: 50 }),
    paymentDetails: jsonb('payment_details'),
    paidAt: timestamp('paid_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ===========================
// REVIEWS & RATINGS
// ===========================

export const reviews = pgTable('reviews', {
    id: serial('id').primaryKey(),
    productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    orderId: integer('order_id').references(() => orders.id),
    rating: integer('rating').notNull(),
    title: varchar('title', { length: 255 }),
    comment: text('comment'),
    isVerifiedPurchase: boolean('is_verified_purchase').default(false),
    isApproved: boolean('is_approved').default(false),
    helpfulCount: integer('helpful_count').default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const reviewImages = pgTable('review_images', {
    id: serial('id').primaryKey(),
    reviewId: integer('review_id').notNull().references(() => reviews.id, { onDelete: 'cascade' }),
    imageUrl: text('image_url').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ===========================
// COUPONS & DISCOUNTS
// ===========================

export const coupons = pgTable('coupons', {
    id: serial('id').primaryKey(),
    code: varchar('code', { length: 50 }).notNull().unique(),
    description: text('description'),
    discountType: varchar('discount_type', { length: 20 }).notNull(),
    discountValue: decimal('discount_value', { precision: 10, scale: 2 }).notNull(),
    minOrderAmount: decimal('min_order_amount', { precision: 10, scale: 2 }),
    maxDiscountAmount: decimal('max_discount_amount', { precision: 10, scale: 2 }),
    usageLimit: integer('usage_limit'),
    usagePerUser: integer('usage_per_user').default(1),
    usedCount: integer('used_count').default(0),
    validFrom: timestamp('valid_from').notNull(),
    validUntil: timestamp('valid_until').notNull(),
    isActive: boolean('is_active').default(true),
    applicableCategories: jsonb('applicable_categories'),
    applicableProducts: jsonb('applicable_products'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});


export const couponUsage = pgTable('coupon_usage', {
    id: serial('id').primaryKey(),
    couponId: integer('coupon_id').notNull().references(() => coupons.id, { onDelete: 'cascade' }),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
    discountAmount: decimal('discount_amount', { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ===========================
// SHIPPING & DELIVERY
// ===========================

export const shippingMethods = pgTable('shipping_methods', {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 100 }).notNull(),
    description: text('description'),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    estimatedDays: integer('estimated_days'),
    isActive: boolean('is_active').default(true),
    freeShippingThreshold: decimal('free_shipping_threshold', { precision: 10, scale: 2 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const shipments = pgTable('shipments', {
    id: serial('id').primaryKey(),
    orderId: integer('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
    shippingMethodId: integer('shipping_method_id').references(() => shippingMethods.id),
    trackingNumber: varchar('tracking_number', { length: 255 }),
    carrier: varchar('carrier', { length: 100 }),
    shippedAt: timestamp('shipped_at'),
    deliveredAt: timestamp('delivered_at'),
    estimatedDelivery: timestamp('estimated_delivery'),
    status: varchar('status', { length: 50 }).default('pending'),
    trackingUrl: text('tracking_url'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// ===========================
// NOTIFICATIONS
// ===========================

export const notifications = pgTable('notifications', {
    id: serial('id').primaryKey(),
    userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    message: text('message').notNull(),
    type: varchar('type', { length: 50 }).notNull(),
    relatedId: integer('related_id'),
    isRead: boolean('is_read').default(false),
    readAt: timestamp('read_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ===========================
// SITE SETTINGS
// ===========================

export const settings = pgTable('settings', {
    id: serial('id').primaryKey(),
    key: varchar('key', { length: 100 }).notNull().unique(),
    value: text('value'),
    type: varchar('type', { length: 50 }).default('string'),
    group: varchar('group', { length: 50 }),
    description: text('description'),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const heroSlides = pgTable("hero_slides", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    subtitle: varchar("subtitle", { length: 255 }).notNull(),
    media_url: varchar("media_url", { length: 255 }).notNull(),
    type: varchar("type", { length: 10 }).notNull(), // 'image' or 'video'
    created_at: timestamp("created_at").defaultNow(),
});


export const favicons = pgTable("favicons", {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }),
    description: text("description"), // 🆕 optional description field
    faviconUrl: text("favicon_url"),
    keywords: text("keywords").array(), // 🆕 store array of keywords
    createdAt: timestamp("created_at").defaultNow(),
});

// ===========================
// RELATIONS (Drizzle ORM)
// ===========================

export const rolesRelations = relations(roles, ({ many }) => ({
    users: many(users),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
    role: one(roles, {
        fields: [users.roleId],
        references: [roles.id],
    }),
    addresses: many(addresses),
    orders: many(orders),
    reviews: many(reviews),
    wishlist: many(wishlist),
    permissions: many(userPermissions),
    activities: many(activities),
    notifications: many(notifications),
}));

export const categoriesRelations = relations(categories, ({ one, many }) => ({
    parent: one(categories, {
        fields: [categories.parentId],
        references: [categories.id],
    }),
    children: many(categories),
    products: many(products),
}));

export const brandsRelations = relations(brands, ({ many }) => ({
    products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
    category: one(categories, {
        fields: [products.categoryId],
        references: [categories.id],
    }),
    brand: one(brands, {
        fields: [products.brandId],
        references: [brands.id],
    }),
    images: many(productImages),
    variants: many(productVariants),
    reviews: many(reviews),
    cartItems: many(cartItems),
    orderItems: many(orderItems),
}));

export const cartRelations = relations(cart, ({ one, many }) => ({
    user: one(users, {
        fields: [cart.userId],
        references: [users.id],
    }),
    items: many(cartItems),
}));

export const cartItemsRelations = relations(cartItems, ({ one }) => ({
    cart: one(cart, {
        fields: [cartItems.cartId],
        references: [cart.id],
    }),
    product: one(products, {
        fields: [cartItems.productId],
        references: [products.id],
    }),
    // remove variant relation or handle it manually via JSON
}));


export const ordersRelations = relations(orders, ({ one, many }) => ({
    user: one(() => users, {
        fields: [orders.userId],
        references: [users.id],
    }),
    shippingAddress: one(() => addresses, {
        fields: [orders.shippingAddressId],
        references: [addresses.id],
    }),
    billingAddress: one(() => addresses, {
        fields: [orders.billingAddressId],
        references: [addresses.id],
    }),
    items: many(() => orderItems),
    payments: many(() => payments),
    statusHistory: many(() => orderStatusHistory),
    shipments: many(() => shipments),
}));


export const orderItemsRelations = relations(orderItems, ({ one }) => ({
    order: one(orders, {
        fields: [orderItems.orderId],
        references: [orders.id],
    }),
    product: one(products, {
        fields: [orderItems.productId],
        references: [products.id],
    }),
    // variant relation removed because we now store variantData as JSON
}));


export const reviewsRelations = relations(reviews, ({ one, many }) => ({
    product: one(products, {
        fields: [reviews.productId],
        references: [products.id],
    }),
    user: one(users, {
        fields: [reviews.userId],
        references: [users.id],
    }),
    order: one(orders, {
        fields: [reviews.orderId],
        references: [orders.id],
    }),
    images: many(reviewImages),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
    order: one(orders, {
        fields: [payments.orderId],
        references: [orders.id],
    }),
}));

export const shipmentsRelations = relations(shipments, ({ one }) => ({
    order: one(orders, {
        fields: [shipments.orderId],
        references: [orders.id],
    }),
    shippingMethod: one(shippingMethods, {
        fields: [shipments.shippingMethodId],
        references: [shippingMethods.id],
    }),
}));

export const couponsRelations = relations(coupons, ({ many }) => ({
    usage: many(couponUsage),
}));

export const couponUsageRelations = relations(couponUsage, ({ one }) => ({
    coupon: one(coupons, {
        fields: [couponUsage.couponId],
        references: [coupons.id],
    }),
    user: one(users, {
        fields: [couponUsage.userId],
        references: [users.id],
    }),
    order: one(orders, {
        fields: [couponUsage.orderId],
        references: [orders.id],
    }),
}));