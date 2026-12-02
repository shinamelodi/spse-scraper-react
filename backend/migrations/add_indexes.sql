-- backend/migrations/add_indexes.sql
-- Optimize search queries

-- Search indexes
CREATE INDEX IF NOT EXISTS idx_packages_nama ON packages(nama) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_packages_instansi ON packages(instansi) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_packages_tanggal ON packages(tanggal) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_packages_nilai ON packages(nilai) WHERE deleted_at IS NULL;

-- Vendor indexes
CREATE INDEX IF NOT EXISTS idx_vendors_nama ON vendors(nama) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_vendors_npwp ON vendors(npwp) WHERE deleted_at IS NULL;

-- Composite indexes for common searches
CREATE INDEX IF NOT EXISTS idx_packages_search_composite 
ON packages(nama, instansi, tanggal) 
WHERE deleted_at IS NULL;

-- Search history indexes
CREATE INDEX IF NOT EXISTS idx_search_history_user_id ON search_history(user_id);
CREATE INDEX IF NOT EXISTS idx_search_history_created_at ON search_history(created_at);

-- Notification indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Full text search indexes
CREATE INDEX IF NOT EXISTS idx_packages_search_vector 
ON packages USING GIN(to_tsvector('indonesian', nama || ' ' || COALESCE(instansi, '')));