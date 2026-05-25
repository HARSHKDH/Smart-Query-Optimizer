export const EXAMPLE_QUERIES = [
  {
    label: 'N+1 with Missing Index',
    dialect: 'MySQL',
    sql: `SELECT o.*, u.name, u.email 
FROM orders o, users u 
WHERE o.user_id = u.id 
AND o.status = 'pending'
AND YEAR(o.created_at) = 2024
ORDER BY o.created_at DESC`,
    schema: `CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at DATETIME NOT NULL
);

CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  status VARCHAR(50) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);`,
  },
  {
    label: 'Cartesian Product',
    dialect: 'PostgreSQL',
    sql: `SELECT p.name, c.name, s.quantity
FROM products p, categories c, stock s
WHERE p.price > 100`,
    schema: `CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category_id INT
);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE stock (
  id SERIAL PRIMARY KEY,
  product_id INT,
  quantity INT NOT NULL
);`,
  },
  {
    label: 'Non-SARGable Predicate',
    dialect: 'MySQL',
    sql: `SELECT * FROM transactions 
WHERE CAST(amount AS CHAR) LIKE '1%'
AND DATE_FORMAT(created_at, '%Y-%m') = '2024-01'`,
    schema: `CREATE TABLE transactions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  amount DECIMAL(12,2) NOT NULL,
  created_at DATETIME NOT NULL,
  user_id INT NOT NULL,
  type VARCHAR(50),
  INDEX idx_created (created_at),
  INDEX idx_amount (amount)
);`,
  },
  {
    label: 'Optimizable Subquery',
    dialect: 'PostgreSQL',
    sql: `SELECT * FROM users 
WHERE id IN (
  SELECT DISTINCT user_id FROM orders 
  WHERE total > (SELECT AVG(total) FROM orders)
)`,
    schema: `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active'
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);`,
  },
  {
    label: 'Well-Optimized Query (A Score)',
    dialect: 'PostgreSQL',
    sql: `SELECT u.id, u.email, COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON o.user_id = u.id AND o.created_at >= '2024-01-01'
WHERE u.status = 'active'
GROUP BY u.id, u.email
HAVING COUNT(o.id) > 0
ORDER BY order_count DESC
LIMIT 50`,
    schema: `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL,
  INDEX idx_status (status)
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  INDEX idx_user_created (user_id, created_at),
  FOREIGN KEY (user_id) REFERENCES users(id)
);`,
  },
];

export const SCHEMA_TEMPLATES = {
  'E-commerce': `CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at DATETIME NOT NULL
);

CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  category_id INT,
  stock_qty INT DEFAULT 0,
  created_at DATETIME NOT NULL,
  INDEX idx_category (category_id),
  INDEX idx_price (price)
);

CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  status VARCHAR(50) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
);

CREATE TABLE order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);`,

  'Blog': `CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(500) NOT NULL,
  content TEXT,
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_user (user_id),
  INDEX idx_published (published, created_at)
);

CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  post_id INT NOT NULL,
  user_id INT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE tags (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);`,

  'SaaS': `CREATE TABLE tenants (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  plan VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE users (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  email VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id),
  UNIQUE (tenant_id, email),
  INDEX idx_tenant (tenant_id)
);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL,
  plan VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

CREATE TABLE events (
  id BIGSERIAL PRIMARY KEY,
  tenant_id UUID NOT NULL,
  user_id UUID,
  type VARCHAR(100) NOT NULL,
  payload JSONB,
  created_at TIMESTAMPTZ NOT NULL,
  INDEX idx_tenant_type (tenant_id, type),
  INDEX idx_created (created_at)
);`,

  'Banking': `CREATE TABLE accounts (
  id BIGSERIAL PRIMARY KEY,
  user_id INT NOT NULL,
  account_number VARCHAR(20) UNIQUE NOT NULL,
  type VARCHAR(50) NOT NULL,
  balance DECIMAL(15,2) DEFAULT 0,
  currency VARCHAR(3) DEFAULT 'USD',
  status VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL,
  INDEX idx_user (user_id)
);

CREATE TABLE transactions (
  id BIGSERIAL PRIMARY KEY,
  account_id BIGINT NOT NULL,
  type VARCHAR(50) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  balance_after DECIMAL(15,2) NOT NULL,
  reference VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL,
  FOREIGN KEY (account_id) REFERENCES accounts(id),
  INDEX idx_account_date (account_id, created_at),
  INDEX idx_reference (reference)
);

CREATE TABLE ledger (
  id BIGSERIAL PRIMARY KEY,
  transaction_id BIGINT NOT NULL,
  debit_account BIGINT,
  credit_account BIGINT,
  amount DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);`,
};

export const DIALECTS = ['PostgreSQL', 'MySQL', 'SQLite', 'MSSQL', 'Oracle'];
