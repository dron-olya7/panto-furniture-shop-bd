// ==========================================
// МОДЕЛЬ ПОЛЬЗОВАТЕЛЯ
// ==========================================
const { getDb } = require('../db');

class User {
    static async findByEmail(email) {
        const db = await getDb();
        return db.get('SELECT * FROM users WHERE email = ?', email);
    }

    static async findById(id) {
        const db = await getDb();
        return db.get('SELECT id, email, name, role, created_at FROM users WHERE id = ?', id);
    }

    static async create(data) {
        const db = await getDb();
        const { email, password, name, role } = data;
        const result = await db.run(
            'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
            [email, password, name, role || 'user']
        );
        return this.findById(result.lastID);
    }

    // ✅ ДОБАВИТЬ: ОБНОВЛЕНИЕ ПАРОЛЯ
    static async updatePassword(id, password) {
        const db = await getDb();
        await db.run('UPDATE users SET password = ? WHERE id = ?', [password, id]);
        return this.findById(id);
    }

    static async getAll() {
        const db = await getDb();
        return db.all('SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC');
    }

    static async delete(id) {
        const db = await getDb();
        const user = await this.findById(id);
        if (user && user.role === 'admin') {
            // Проверяем, не последний ли это админ
            const admins = await db.all('SELECT * FROM users WHERE role = "admin"');
            if (admins.length <= 1) {
                throw new Error('Cannot delete the last admin user');
            }
        }
        await db.run('DELETE FROM users WHERE id = ?', id);
    }

    static async getCount() {
        const db = await getDb();
        const result = await db.get('SELECT COUNT(*) as count FROM users');
        return result.count;
    }
}

module.exports = User;