import { Pool } from "pg";
import bcrypt from "bcrypt";

/**
 * 🔍 Test database connection and list existing tables
 */
export const testDbDetails = async (req, res) => {
    try {
        const { host, port, db, user, password } = req.body;

        if (!host || !port || !db || !user || !password) {
            return res
                .status(400)
                .json({ success: false, message: "Missing DB credentials" });
        }

        const pool = new Pool({ host, port, database: db, user, password });
        await pool.query("SELECT NOW()");

        const tablesResult = await pool.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public' AND table_type = 'BASE TABLE';
        `);

        res.json({
            success: true,
            message: "✅ Database connection successful",
            tables: tablesResult.rows.map((r) => r.table_name),
        });

        await pool.end();
    } catch (error) {
        console.error("DB Test Error:", error);
        res.status(500).json({
            success: false,
            message: "❌ DB connection failed",
            error: error.message,
        });
    }
};

/**
 * ⚙️ Run Installation: create tables + seed admin user
 */
export const runInstallation = async (req, res) => {
    const { host, port, database, user, password, admin } = req.body;

    if (!host || !port || !database || !user || !password || !admin) {
        return res
            .status(400)
            .json({ success: false, message: "Missing required fields" });
    }

    const pool = new Pool({ host, port, database, user, password });
    const client = await pool.connect();

    try {
        console.log("🔧 Starting installation...");

        // ======================
        // DROP EXISTING TABLES
        // ======================
        console.log("🗑️  Dropping existing tables...");
        // Drop indexes first (to avoid dependency conflicts)
        await client.query(`
  -- 🔹 Drop Indexes (if they exist)
  DROP INDEX IF EXISTS idx_coupon_usage_unique;
`);

        // Drop tables individually and safely (cascade for dependencies)
        await client.query(`
  -- 🔹 Drop Permission and User-related tables
  DROP TABLE IF EXISTS user_permissions CASCADE;
  DROP TABLE IF EXISTS users CASCADE;
  DROP TABLE IF EXISTS roles CASCADE;

  -- 🔹 Drop Product-related tables
  DROP TABLE IF EXISTS product_images CASCADE;
  DROP TABLE IF EXISTS product_variants CASCADE;
  DROP TABLE IF EXISTS variant_attribute_values CASCADE;
  DROP TABLE IF EXISTS products CASCADE;

  -- 🔹 Drop Category and Brand tables
  DROP TABLE IF EXISTS categories CASCADE;
  DROP TABLE IF EXISTS brands CASCADE;

  -- 🔹 Drop Attribute tables
  DROP TABLE IF EXISTS attribute_values CASCADE;
  DROP TABLE IF EXISTS attributes CASCADE;

  -- 🔹 Drop Order and Payment tables
  DROP TABLE IF EXISTS order_items CASCADE;
  DROP TABLE IF EXISTS orders CASCADE;
  DROP TABLE IF EXISTS order_status_history CASCADE;
  DROP TABLE IF EXISTS payments CASCADE;

  -- 🔹 Drop Cart & Wishlist tables
  DROP TABLE IF EXISTS cart_items CASCADE;
  DROP TABLE IF EXISTS cart CASCADE;
  DROP TABLE IF EXISTS wishlist CASCADE;

  -- 🔹 Drop Coupon-related tables
  DROP TABLE IF EXISTS coupon_usage CASCADE;
  DROP TABLE IF EXISTS coupons CASCADE;

  -- 🔹 Drop Shipping & Shipment tables
  DROP TABLE IF EXISTS shipping_methods CASCADE;
  DROP TABLE IF EXISTS shipments CASCADE;

  -- 🔹 Drop Review-related tables
  DROP TABLE IF EXISTS review_images CASCADE;
  DROP TABLE IF EXISTS reviews CASCADE;

  -- 🔹 Drop Address, Activity, Notification, and Settings
  DROP TABLE IF EXISTS addresses CASCADE;
  DROP TABLE IF EXISTS activities CASCADE;
  DROP TABLE IF EXISTS notifications CASCADE;
  DROP TABLE IF EXISTS settings CASCADE;
`);


        // ======================
        // DROP EXISTING ENUMS
        // ======================
        console.log("🗑️  Dropping existing ENUMs...");
        await client.query(`
            DROP TYPE IF EXISTS order_status_enum CASCADE;
            DROP TYPE IF EXISTS payment_status_enum CASCADE;
            DROP TYPE IF EXISTS payment_method_enum CASCADE;
        `);

        // ======================
        // CREATE ENUMS
        // ======================
        console.log("📋 Creating ENUMs...");
        await client.query(`
           CREATE TYPE order_status_enum AS ENUM (
           'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'
            );
        `);

        await client.query(`
            CREATE TYPE payment_status_enum AS ENUM (
                'pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'
            );
        `);

        await client.query(`
            CREATE TYPE payment_method_enum AS ENUM (
                'credit_card', 'debit_card', 'upi', 'net_banking', 'wallet', 'cod'
            );
        `);

        // ======================
        // CREATE BASE TABLES
        // ======================
        console.log("📦 Creating base tables...");
        await client.query(`
            CREATE TABLE roles (
                id SERIAL PRIMARY KEY,
                name VARCHAR(50) UNIQUE NOT NULL,
                display_name VARCHAR(100) NOT NULL,
                description TEXT,
                is_system BOOLEAN DEFAULT false,
                permissions JSONB DEFAULT '{}'::jsonb,
                created_at TIMESTAMPTZ DEFAULT now(),
                updated_at TIMESTAMPTZ DEFAULT now()
            );
        `);

        await client.query(`
            CREATE TABLE users (
                id SERIAL PRIMARY KEY,
                username VARCHAR(50) UNIQUE NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                first_name VARCHAR(50),
                last_name VARCHAR(50),
                role_id INTEGER REFERENCES roles(id) ON DELETE SET NULL,
                status VARCHAR DEFAULT 'active',
                profile_image_url VARCHAR,
                created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
                created_at TIMESTAMPTZ DEFAULT now(),
                updated_at TIMESTAMPTZ DEFAULT now()
            );
        `);

        await client.query(`
            CREATE TABLE user_permissions (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                module VARCHAR NOT NULL,
                enabled BOOLEAN DEFAULT false,
                can_read BOOLEAN DEFAULT false,
                can_write BOOLEAN DEFAULT false,
                can_delete BOOLEAN DEFAULT false,
                created_at TIMESTAMPTZ DEFAULT now(),
                updated_at TIMESTAMPTZ DEFAULT now(),
                UNIQUE (user_id, module)
            );
        `);

        await client.query(`
  CREATE TABLE IF NOT EXISTS activities (
    id SERIAL PRIMARY KEY,
    type VARCHAR NOT NULL,
    description TEXT NOT NULL,
    entity_type VARCHAR,
    entity_id VARCHAR,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by INTEGER NOT NULL REFERENCES users(id)
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_activities_type ON activities(type);
  CREATE INDEX IF NOT EXISTS idx_activities_created_by ON activities(created_by);
  CREATE INDEX IF NOT EXISTS idx_activities_created_at ON activities(created_at);
`);



        // ======================
        // CREATE PRODUCTS TABLE
        // ======================
        console.log("🛍️ Creating products table...");
        await client.query(`
            CREATE TABLE products (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                slug VARCHAR(255) UNIQUE NOT NULL,
                description TEXT,
                short_description TEXT,
                sku VARCHAR(100) UNIQUE,
                price DECIMAL(10,2) NOT NULL,
                compare_price DECIMAL(10,2),
                cost_price DECIMAL(10,2),
                category_id INTEGER,
                brand_id INTEGER,
                stock INTEGER DEFAULT 0,
                low_stock_threshold INTEGER DEFAULT 10,
                weight DECIMAL(10,2),
                dimensions JSONB,
                is_featured BOOLEAN DEFAULT false,
                is_active BOOLEAN DEFAULT true,
                rating DECIMAL(3,2) DEFAULT 0,
                review_count INTEGER DEFAULT 0,
                sold_count INTEGER DEFAULT 0,
                view_count INTEGER DEFAULT 0,
                meta_title VARCHAR(255),
                meta_description TEXT,
                created_at TIMESTAMPTZ DEFAULT now(),
                updated_at TIMESTAMPTZ DEFAULT now()
            );
        `);

        // Product IMG
        await client.query(`
  CREATE TABLE IF NOT EXISTS product_images (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    alt_text VARCHAR(255),
    display_order INTEGER DEFAULT 0,
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
  CREATE INDEX IF NOT EXISTS idx_product_images_is_primary ON product_images(is_primary);
`);

        //Attributes and Value
        await client.query(`
  CREATE TABLE IF NOT EXISTS attributes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_attributes_name ON attributes(name);
  CREATE INDEX IF NOT EXISTS idx_attributes_is_active ON attributes(is_active);
`);




        await client.query(`
  CREATE TABLE IF NOT EXISTS attribute_values (
    id SERIAL PRIMARY KEY,
    attribute_id INTEGER NOT NULL REFERENCES attributes(id) ON DELETE CASCADE,
    value VARCHAR(100) NOT NULL,
    display_value VARCHAR(100) NOT NULL,
    color_code VARCHAR(7),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_attribute_values_attribute_id ON attribute_values(attribute_id);
  CREATE INDEX IF NOT EXISTS idx_attribute_values_value ON attribute_values(value);
`);

        // ✅ PRODUCT VARIANTS
        await client.query(`
            CREATE TABLE IF NOT EXISTS product_variants (
                                                            id SERIAL PRIMARY KEY,
                                                            product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
                                                            name VARCHAR(255) NOT NULL,
                                                            selected_attributes JSON NOT NULL DEFAULT '[]', -- Store variant attributes as JSON
                                                            image_url TEXT,
                                                            price DECIMAL(10,2) NOT NULL,
                                                            stock INTEGER DEFAULT 0,
                                                            is_active BOOLEAN DEFAULT TRUE,
                                                            created_at TIMESTAMPTZ DEFAULT NOW(),
                                                            updated_at TIMESTAMPTZ DEFAULT NOW()
            );
        `);
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_product_variants_product_id
                ON product_variants(product_id);
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS variant_images (
                                            id SERIAL PRIMARY KEY,
                                            variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
                                            image_url TEXT NOT NULL,
                                            alt_text VARCHAR(255),
                                            is_primary BOOLEAN DEFAULT false,
                                            created_at TIMESTAMPTZ DEFAULT now(),
                                            updated_at TIMESTAMPTZ DEFAULT now()
            );
        `);

        await client.query(`
  CREATE TABLE IF NOT EXISTS variant_attribute_values (
    id SERIAL PRIMARY KEY,
    variant_id INTEGER NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    attribute_value_id INTEGER NOT NULL REFERENCES attribute_values(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);

        await client.query(`
            CREATE TABLE IF NOT EXISTS hero_slides (
                                                       id SERIAL PRIMARY KEY,
                                                       title VARCHAR(255) NOT NULL,
                                                       subtitle VARCHAR(255) NOT NULL,
                                                       media_url VARCHAR(255) NOT NULL, -- stores the file path or URL
                                                       type VARCHAR(10) NOT NULL CHECK (type IN ('image', 'video')),
                                                       created_at TIMESTAMP DEFAULT NOW() NOT NULL
            );
        `);

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_variant_attr_variant_id
                ON variant_attribute_values(variant_id);

            CREATE INDEX IF NOT EXISTS idx_variant_attr_value_id
                ON variant_attribute_values(attribute_value_id);
        `);


        // ✅ ADDRESSES
        await client.query(`
  CREATE TABLE IF NOT EXISTS addresses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(200) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) DEFAULT 'India',
    is_default BOOLEAN DEFAULT FALSE,
    address_type VARCHAR(20) DEFAULT 'home',
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id);
  CREATE INDEX IF NOT EXISTS idx_addresses_city ON addresses(city);
`);


        // ✅ ORDERS
        await client.query(`
  CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) NOT NULL UNIQUE,
    user_id INTEGER NOT NULL REFERENCES users(id),
    status order_status_enum DEFAULT 'pending' NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    tax_amount DECIMAL(10,2) DEFAULT 0 NOT NULL,
    shipping_amount DECIMAL(10,2) DEFAULT 0 NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0 NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'cod' NOT NULL,
    shipping_address_id INTEGER REFERENCES addresses(id),
    billing_address_id INTEGER REFERENCES addresses(id),
    shipping_address JSONB,
    billing_address JSONB,
    customer_note TEXT,
    admin_note TEXT,
    coupon_code VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
  CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
`);

        // ✅ ORDER ITEMS
        await client.query(`
    CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id INTEGER NOT NULL REFERENCES products(id),
        variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
        product_name VARCHAR(255),
        product_image VARCHAR(500),
        variant_name VARCHAR(255),
        sku VARCHAR(100),
        variant_data JSONB, -- Store full variant JSON
        quantity INTEGER NOT NULL,
        price NUMERIC(10,2) NOT NULL,
        total_price NUMERIC(10,2) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT now()
    );
`);

        // ===========================
        // CATEGORY MANAGEMENT
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    parent_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    image TEXT,
    icon TEXT,
    is_active BOOLEAN DEFAULT true,
    display_order INTEGER DEFAULT 0,
    meta_title VARCHAR(255),
    meta_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
  CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
  CREATE INDEX IF NOT EXISTS idx_categories_is_active ON categories(is_active);
`);

        // ===========================
        // BRAND MANAGEMENT
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS brands (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    logo TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_brands_slug ON brands(slug);
  CREATE INDEX IF NOT EXISTS idx_brands_is_active ON brands(is_active);
`);



        await client.query(`
  CREATE TABLE IF NOT EXISTS favicons (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    keywords text[],
    description TEXT,
    favicon_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
`);



        // ===========================
        // CART & WISHLIST
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS cart (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    session_id VARCHAR(255),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE INDEX IF NOT EXISTS idx_cart_user_id ON cart(user_id);
  CREATE INDEX IF NOT EXISTS idx_cart_session_id ON cart(session_id);
`);

        await client.query(`
            CREATE TABLE IF NOT EXISTS cart_items (
                                                      id SERIAL PRIMARY KEY,
                                                      cart_id INTEGER NOT NULL REFERENCES cart(id) ON DELETE CASCADE,
                                                      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
                                                      variant_data JSONB, -- Store full variant JSON
                                                      quantity INTEGER NOT NULL DEFAULT 1,
                                                      price DECIMAL(10,2) NOT NULL,
                                                      created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
                                                      updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
            );
        `);

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_cart_items_cart_id ON cart_items(cart_id);
            CREATE INDEX IF NOT EXISTS idx_cart_items_product_id ON cart_items(product_id);
        `);


        await client.query(`
  CREATE TABLE IF NOT EXISTS wishlist (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_wishlist_user_product 
  ON wishlist(user_id, product_id);
`);

        // ===========================
        // ORDER MANAGEMENT
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS order_status_history (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    status order_status_enum NOT NULL,
    note TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
  );
`);

        // ===========================
        // PAYMENT MANAGEMENT
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    transaction_id VARCHAR(255) UNIQUE,
    payment_method payment_method_enum NOT NULL,
    payment_status payment_status_enum DEFAULT 'pending' NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_gateway VARCHAR(50),
    payment_details JSONB,
    paid_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);

        // ===========================
        // REVIEWS & RATINGS
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id),
    rating INTEGER NOT NULL,
    title VARCHAR(255),
    comment TEXT,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT FALSE,
    helpful_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`CREATE INDEX IF NOT EXISTS idx_reviews_product_user ON reviews (product_id, user_id);`);

        await client.query(`
  CREATE TABLE IF NOT EXISTS review_images (
    id SERIAL PRIMARY KEY,
    review_id INTEGER NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);

        // ===========================
        // COUPONS & DISCOUNTS
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS coupons (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    discount_type VARCHAR(20) NOT NULL,
    discount_value DECIMAL(10, 2) NOT NULL,
    min_order_amount DECIMAL(10, 2),
    max_discount_amount DECIMAL(10, 2),
    usage_limit INTEGER,
    usage_per_user INTEGER DEFAULT 1,
    used_count INTEGER DEFAULT 0,
    valid_from TIMESTAMP NOT NULL,
    valid_until TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    applicable_categories JSONB,
    applicable_products JSONB,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons (code);`);

        await client.query(`
  CREATE TABLE IF NOT EXISTS coupon_usage (
    id SERIAL PRIMARY KEY,
    coupon_id INTEGER NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    discount_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);
        await client.query(`
  CREATE UNIQUE INDEX IF NOT EXISTS idx_coupon_usage_unique
  ON coupon_usage (coupon_id, user_id, order_id);
`);

        // ===========================
        // SHIPPING & DELIVERY
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS shipping_methods (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    estimated_days INTEGER,
    is_active BOOLEAN DEFAULT TRUE,
    free_shipping_threshold DECIMAL(10, 2),
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);

        await client.query(`
  CREATE TABLE IF NOT EXISTS shipments (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    shipping_method_id INTEGER REFERENCES shipping_methods(id),
    tracking_number VARCHAR(255),
    carrier VARCHAR(100),
    shipped_at TIMESTAMP,
    delivered_at TIMESTAMP,
    estimated_delivery TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending',
    tracking_url TEXT,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);

        // ===========================
        // NOTIFICATIONS
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    related_id INTEGER,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);


        // ===========================
        // SITE SETTINGS
        // ===========================
        await client.query(`
  CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    key VARCHAR(100) NOT NULL UNIQUE,
    value TEXT,
    type VARCHAR(50) DEFAULT 'string',
    "group" VARCHAR(50),
    description TEXT,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
  );
`);








        // ======================
        // SEED ADMIN USER
        // ======================
        console.log("👤 Creating admin user...");
        const roleResult = await client.query(`
            INSERT INTO roles (name, display_name, description, is_system)
            VALUES ('admin', 'Administrator', 'Full access', true)
            RETURNING id;
        `);

        const adminRoleId = roleResult.rows[0].id;
        const hashedPassword = await bcrypt.hash(admin.password, 10);

        const adminUser = await client.query(
            `
                INSERT INTO users (username, email, password, role_id)
                VALUES ($1, $2, $3, $4)
                RETURNING id;
            `,
            [admin.username, admin.email, hashedPassword, adminRoleId]
        );

        const adminUserId = adminUser.rows[0].id;

        const modules = ["users", "roles", "products"];
        for (const module of modules) {
            await client.query(
                `
                    INSERT INTO user_permissions (user_id, module, enabled, can_read, can_write, can_delete)
                    VALUES ($1, $2, true, true, true, true);
                `,
                [adminUserId, module]
            );
        }

        console.log("✅ Installation completed successfully");
        res.json({
            success: true,
            message: "✅ Installation completed successfully",
            adminId: adminUserId
        });
    } catch (error) {
        console.error("❌ Installation failed:", error);
        res.status(500).json({
            success: false,
            message: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    } finally {
        client.release();
        await pool.end();
    }
};