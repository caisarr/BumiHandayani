-- =========================================================================
-- DATABASE SCHEMA: WEBSITE KOPI BUMI HANDAYANI (Supabase / PostgreSQL)
-- =========================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Table: products
CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    harga DECIMAL(12, 2) NOT NULL,
    kategori VARCHAR(50) NOT NULL, -- Arabika, Robusta, Liberika
    berat INTEGER NOT NULL DEFAULT 250, -- dalam gram
    stok INTEGER NOT NULL DEFAULT 0,
    origin VARCHAR(255) NOT NULL,
    roast_level VARCHAR(50) NOT NULL, -- Light, Medium, Dark
    processing VARCHAR(100) NOT NULL, -- Natural, Full Washed, Honey, Wine
    deskripsi TEXT NOT NULL,
    foto JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array URL foto (4 foto)
    rating FLOAT NOT NULL DEFAULT 5.0,
    terjual INTEGER NOT NULL DEFAULT 0,
    featured BOOLEAN NOT NULL DEFAULT false,
    farmer_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Table: farmers
CREATE TABLE IF NOT EXISTS farmers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    foto TEXT NOT NULL,
    umur INTEGER NOT NULL,
    luas_lahan DECIMAL(8, 2) NOT NULL, -- dalam Hektar (Ha)
    jenis_kopi VARCHAR(100) NOT NULL,
    biografi TEXT NOT NULL,
    kontak VARCHAR(50) NOT NULL,
    lokasi_kebun VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Table: locations
CREATE TABLE IF NOT EXISTS locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama_kebun VARCHAR(255) NOT NULL,
    latitude DECIMAL(10, 7) NOT NULL,
    longitude DECIMAL(10, 7) NOT NULL,
    desa VARCHAR(100) NOT NULL,
    kecamatan VARCHAR(100) NOT NULL,
    kabupaten VARCHAR(100) NOT NULL,
    elevasi INTEGER NOT NULL, -- mdpl
    jenis_kopi VARCHAR(100) DEFAULT 'Arabika & Robusta',
    luas_kebun DECIMAL(8, 2) DEFAULT 2.5,
    petani_nama VARCHAR(255),
    deskripsi TEXT,
    foto TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Table: stories
CREATE TABLE IF NOT EXISTS stories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    judul VARCHAR(255) NOT NULL,
    kategori VARCHAR(100) NOT NULL, -- Kisah Kelompok, Asal Kopi, Proses Panen
    ringkasan TEXT,
    konten TEXT NOT NULL,
    thumbnail TEXT NOT NULL,
    daerah_asal VARCHAR(255),
    varietas VARCHAR(255),
    karakter_rasa VARCHAR(255),
    urutan INTEGER DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Table: users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nama VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    foto TEXT,
    no_hp VARCHAR(50),
    alamat TEXT,
    role VARCHAR(50) NOT NULL DEFAULT 'customer', -- guest, customer, admin
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. Table: sellers (Kontak Penjual WhatsApp)
CREATE TABLE IF NOT EXISTS sellers (
    id VARCHAR(100) PRIMARY KEY,
    nama VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    whatsapp VARCHAR(50) NOT NULL,
    area VARCHAR(255),
    jam_operasional VARCHAR(100),
    foto TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Table: favorites
CREATE TABLE IF NOT EXISTS favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, product_id)
);

-- 8. Table: site_settings (Konfigurasi Layout, Tema & Konten Beranda)
CREATE TABLE IF NOT EXISTS site_settings (
    id VARCHAR(100) PRIMARY KEY DEFAULT 'main',
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);



