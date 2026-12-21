-- Navjivan Growth Partner Program — TiDB / MySQL Schema

CREATE TABLE IF NOT EXISTS partner_settings (
  id INT PRIMARY KEY DEFAULT 1,
  discount_pct DECIMAL(5,2) NOT NULL DEFAULT 10.00,
  level1_pct DECIMAL(5,2) NOT NULL DEFAULT 3.00,
  level2_pct DECIMAL(5,2) NOT NULL DEFAULT 1.50,
  level3_pct DECIMAL(5,2) NOT NULL DEFAULT 0.50,
  renewal_pct DECIMAL(5,2) NOT NULL DEFAULT 3.00,
  min_withdrawal DECIMAL(10,2) NOT NULL DEFAULT 500.00,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT IGNORE INTO partner_settings (id, discount_pct, level1_pct, level2_pct, level3_pct, renewal_pct, min_withdrawal)
VALUES (1, 10.00, 3.00, 1.50, 0.50, 3.00, 500.00);

CREATE TABLE IF NOT EXISTS partners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL UNIQUE,
  email VARCHAR(160) UNIQUE,
  password_hash TEXT NOT NULL,
  role ENUM('partner', 'admin') NOT NULL DEFAULT 'partner',
  coupon_code VARCHAR(32) NOT NULL UNIQUE,
  referred_by INT NULL,
  wallet_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  pending_balance DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_partners_coupon (coupon_code),
  INDEX idx_partners_referred_by (referred_by),
  CONSTRAINT fk_partners_referred_by FOREIGN KEY (referred_by) REFERENCES partners(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS referrals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_name VARCHAR(140) NOT NULL,
  client_phone VARCHAR(30) NOT NULL,
  project_title VARCHAR(180) NOT NULL DEFAULT 'Website / App Project',
  project_amount DECIMAL(12,2) NOT NULL,
  discount_pct DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  discount_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  final_amount DECIMAL(12,2) NOT NULL,
  coupon_used VARCHAR(32) NULL,
  partner_id INT NULL,
  is_renewal BOOLEAN NOT NULL DEFAULT FALSE,
  payment_status ENUM('pending', 'paid') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP NULL,
  CONSTRAINT fk_referrals_partner FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS commissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  referral_id INT NOT NULL,
  partner_id INT NOT NULL,
  level INT NOT NULL,
  percentage DECIMAL(5,2) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status ENUM('pending', 'approved') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_commissions_partner (partner_id),
  INDEX idx_commissions_referral (referral_id),
  CONSTRAINT fk_commissions_referral FOREIGN KEY (referral_id) REFERENCES referrals(id) ON DELETE CASCADE,
  CONSTRAINT fk_commissions_partner FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payout_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  partner_id INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  upi_or_bank TEXT NOT NULL,
  status ENUM('requested', 'paid', 'rejected') NOT NULL DEFAULT 'requested',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  processed_at TIMESTAMP NULL,
  CONSTRAINT fk_payouts_partner FOREIGN KEY (partner_id) REFERENCES partners(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS page_visits (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ip_address VARCHAR(64) NOT NULL,
  page_path VARCHAR(255) NOT NULL DEFAULT '/',
  user_agent VARCHAR(255) NULL,
  visit_date DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_visits_date (visit_date),
  INDEX idx_visits_ip (ip_address)
);
