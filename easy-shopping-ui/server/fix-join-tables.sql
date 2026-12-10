-- Fix 1: offer_stores
ALTER TABLE offer_stores ADD COLUMN IF NOT EXISTS id SERIAL PRIMARY KEY;
ALTER TABLE offer_stores ADD CONSTRAINT uq_offer_stores UNIQUE (offer_id, store_id);

-- Fix 2: offer_brands
ALTER TABLE offer_brands ADD COLUMN IF NOT EXISTS id SERIAL PRIMARY KEY;
ALTER TABLE offer_brands ADD CONSTRAINT uq_offer_brands UNIQUE (offer_id, brand_id);

-- Fix 3: offer_clothing_categories
ALTER TABLE offer_clothing_categories ADD COLUMN IF NOT EXISTS id SERIAL PRIMARY KEY;
ALTER TABLE offer_clothing_categories ADD CONSTRAINT uq_offer_clothing_categories UNIQUE (offer_id, clothing_category_id);

-- Fix 4: offer_bank_cards
ALTER TABLE offer_bank_cards ADD COLUMN IF NOT EXISTS id SERIAL PRIMARY KEY;
ALTER TABLE offer_bank_cards ADD CONSTRAINT uq_offer_bank_cards UNIQUE (offer_id, bank_card_id);

-- Fix 5: store_inventory
ALTER TABLE store_inventory ADD COLUMN IF NOT EXISTS id SERIAL PRIMARY KEY;
ALTER TABLE store_inventory ADD CONSTRAINT uq_store_inventory UNIQUE (store_id, brand_id, clothing_category_id);

-- Fix 6: user_saved_cards
ALTER TABLE user_saved_cards ADD COLUMN IF NOT EXISTS id SERIAL PRIMARY KEY;
ALTER TABLE user_saved_cards ADD CONSTRAINT uq_user_saved_cards UNIQUE (user_id, bank_card_id);