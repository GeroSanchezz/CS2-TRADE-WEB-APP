-- Crear extensión UUID si no existe
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Eliminar tablas existentes si existen (en orden correcto por dependencias)
DROP TABLE IF EXISTS trade_interests CASCADE;
DROP TABLE IF EXISTS trades CASCADE;
DROP TABLE IF EXISTS user_inventories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Tabla de usuarios
CREATE TABLE users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  steam_id VARCHAR(20) UNIQUE NOT NULL,
  persona_name VARCHAR(100) NOT NULL,
  profile_url TEXT,
  avatar TEXT,
  avatar_medium TEXT,
  avatar_full TEXT,
  trade_url TEXT,
  trade_token VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de inventarios (cache)
CREATE TABLE user_inventories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  steam_id VARCHAR(20) NOT NULL,
  items JSONB NOT NULL DEFAULT '[]',
  items_count INTEGER DEFAULT 0,
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de ofertas de intercambio
CREATE TABLE trades (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_by UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200),
  description TEXT,
  offering_items JSONB NOT NULL DEFAULT '[]',
  wanting_items JSONB NOT NULL DEFAULT '[]',
  status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '30 days')
);

-- Tabla de intereses en trades
CREATE TABLE trade_interests (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  trade_id UUID REFERENCES trades(id) ON DELETE CASCADE,
  interested_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  message TEXT,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar performance
CREATE INDEX idx_users_steam_id ON users(steam_id);
CREATE INDEX idx_user_inventories_steam_id ON user_inventories(steam_id);
CREATE INDEX idx_user_inventories_user_id ON user_inventories(user_id);
CREATE INDEX idx_user_inventories_last_updated ON user_inventories(last_updated DESC);
CREATE INDEX idx_trades_status ON trades(status);
CREATE INDEX idx_trades_created_by ON trades(created_by);
CREATE INDEX idx_trades_created_at ON trades(created_at DESC);
CREATE INDEX idx_trades_status_created_at ON trades(status, created_at DESC);
CREATE INDEX idx_trade_interests_trade_id ON trade_interests(trade_id);
CREATE INDEX idx_trade_interests_user_id ON trade_interests(interested_user_id);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trades_updated_at BEFORE UPDATE ON trades
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- DESHABILITAR RLS para desarrollo (más fácil para empezar)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_inventories DISABLE ROW LEVEL SECURITY;
ALTER TABLE trades DISABLE ROW LEVEL SECURITY;
ALTER TABLE trade_interests DISABLE ROW LEVEL SECURITY;

-- Insertar algunos datos de ejemplo para testing
INSERT INTO users (steam_id, persona_name, avatar) VALUES 
('76561198000000001', 'TestUser1', 'https://avatars.steamstatic.com/default.jpg'),
('76561198000000002', 'TestUser2', 'https://avatars.steamstatic.com/default.jpg')
ON CONFLICT (steam_id) DO NOTHING;

-- Comentarios para habilitar RLS en producción si es necesario:
/*
-- Para habilitar RLS en producción (opcional):
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_inventories ENABLE ROW LEVEL SECURITY;
ALTER TABLE trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE trade_interests ENABLE ROW LEVEL SECURITY;

-- Políticas básicas (permite todo - ajustar según necesidades):
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on inventories" ON user_inventories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on trades" ON trades FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all operations on trade_interests" ON trade_interests FOR ALL USING (true) WITH CHECK (true);
*/
