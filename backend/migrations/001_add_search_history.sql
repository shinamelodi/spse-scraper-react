-- Migration untuk menambahkan tabel search_history

CREATE TABLE IF NOT EXISTS search_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    search_type TEXT NOT NULL, -- 'vendor', 'package', 'lpse', 'sbu'
    query TEXT NOT NULL, -- JSON string dari query pencarian
    result_count INTEGER DEFAULT 0,
    lpse_code TEXT,
    saved_results TEXT, -- JSON string dari hasil yang disimpan (opsional)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index untuk performa query
CREATE INDEX idx_search_history_user ON search_history(user_id);
CREATE INDEX idx_search_history_created ON search_history(created_at);
CREATE INDEX idx_search_history_type ON search_history(search_type);