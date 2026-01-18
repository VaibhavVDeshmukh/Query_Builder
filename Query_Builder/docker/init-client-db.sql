-- Client Database Initialization
-- This database contains sample business data for testing and demonstration

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Sample business data schema for testing
CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id),
    order_date DATE NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100),
    in_stock BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL
);

-- Insert sample data
INSERT INTO customers (first_name, last_name, email, phone) VALUES
    ('John', 'Doe', 'john.doe@email.com', '555-0101'),
    ('Jane', 'Smith', 'jane.smith@email.com', '555-0102'),
    ('Bob', 'Johnson', 'bob.johnson@email.com', '555-0103'),
    ('Alice', 'Brown', 'alice.brown@email.com', '555-0104'),
    ('Charlie', 'Wilson', 'charlie.wilson@email.com', '555-0105')
ON CONFLICT (email) DO NOTHING;

INSERT INTO products (name, description, price, category) VALUES
    ('Laptop Pro', 'High-performance laptop', 1299.99, 'Electronics'),
    ('Wireless Mouse', 'Ergonomic wireless mouse', 29.99, 'Electronics'),
    ('Office Chair', 'Comfortable office chair', 199.99, 'Furniture'),
    ('Desk Lamp', 'LED desk lamp', 49.99, 'Furniture'),
    ('Coffee Mug', 'Ceramic coffee mug', 12.99, 'Kitchen')
ON CONFLICT DO NOTHING;

INSERT INTO orders (customer_id, order_date, total_amount, status) VALUES
    (1, '2024-01-15', 1329.98, 'completed'),
    (2, '2024-01-16', 249.98, 'completed'),
    (3, '2024-01-17', 62.98, 'pending'),
    (4, '2024-01-18', 199.99, 'shipped'),
    (5, '2024-01-19', 12.99, 'completed')
ON CONFLICT DO NOTHING;

INSERT INTO order_items (order_id, product_id, quantity, unit_price, total_price) VALUES
    (1, 1, 1, 1299.99, 1299.99),
    (1, 2, 1, 29.99, 29.99),
    (2, 3, 1, 199.99, 199.99),
    (2, 4, 1, 49.99, 49.99),
    (3, 2, 1, 29.99, 29.99),
    (3, 5, 1, 12.99, 12.99),
    (3, 4, 1, 49.99, 49.99),
    (4, 3, 1, 199.99, 199.99),
    (5, 5, 1, 12.99, 12.99)
ON CONFLICT DO NOTHING;