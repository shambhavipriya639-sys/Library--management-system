import os
import sqlite3
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "library.db")

app = Flask(__name__)


def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT NOT NULL,
            isbn TEXT UNIQUE NOT NULL,
            quantity INTEGER NOT NULL DEFAULT 1,
            available INTEGER NOT NULL DEFAULT 1
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL DEFAULT '',
            phone TEXT,
            role TEXT NOT NULL DEFAULT 'user'
        )
        """
    )

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS borrow_records (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            book_id INTEGER NOT NULL,
            member_id INTEGER NOT NULL,
            borrowed_at TEXT NOT NULL,
            returned_at TEXT,
            FOREIGN KEY(book_id) REFERENCES books(id),
            FOREIGN KEY(member_id) REFERENCES members(id)
        )
        """
    )

    try:
        cursor.execute("ALTER TABLE members ADD COLUMN password TEXT")
    except sqlite3.OperationalError:
        pass

    try:
        cursor.execute("ALTER TABLE members ADD COLUMN phone TEXT")
    except sqlite3.OperationalError:
        pass

    try:
        cursor.execute("ALTER TABLE members ADD COLUMN role TEXT NOT NULL DEFAULT 'user'")
    except sqlite3.OperationalError:
        pass

    cursor.execute("SELECT id FROM members WHERE email = ?", ('user',))
    if cursor.fetchone() is None:
        cursor.execute(
            "INSERT INTO members (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
            ('Default User', 'user', 'user123', '0000000000', 'user')
        )

    conn.commit()
    conn.close()


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})


@app.route('/login', methods=['POST'])
def login():
    data = request.get_json(silent=True) or {}
    username = (data.get('username') or '').strip()
    password = (data.get('password') or '').strip()

    if username == 'admin' and password == 'admin123':
        return jsonify({"message": "login successful", "role": "admin", "user": {"name": "Admin", "email": "admin"}})

    conn = get_db_connection()
    member = conn.execute(
        """
        SELECT id, name, email, phone, role
        FROM members
        WHERE (lower(email) = lower(?) OR lower(name) = lower(?)) AND password = ?
        """,
        (username, username, password),
    ).fetchone()
    conn.close()

    if member:
        return jsonify({
            "message": "login successful",
            "role": member['role'],
            "user": {
                "id": member['id'],
                "name": member['name'],
                "email": member['email'],
                "phone": member['phone'],
                "role": member['role']
            }
        })

    return jsonify({"error": "invalid username or password"}), 401


@app.route('/', methods=['GET'])
def index():
    return send_from_directory(BASE_DIR, 'index.html')


@app.route('/styles.css', methods=['GET'])
def styles():
    return send_from_directory(BASE_DIR, 'styles.css')


@app.route('/script.js', methods=['GET'])
def script():
    return send_from_directory(BASE_DIR, 'script.js')


@app.route('/books', methods=['GET'])
def list_books():
    conn = get_db_connection()
    books = conn.execute("SELECT * FROM books ORDER BY id").fetchall()
    conn.close()
    return jsonify([dict(book) for book in books])


@app.route('/books', methods=['POST'])
def add_book():
    data = request.get_json(silent=True) or {}
    title = data.get('title')
    author = data.get('author')
    isbn = data.get('isbn')
    quantity = data.get('quantity', 1)

    if not all([title, author, isbn]):
        return jsonify({"error": "title, author, and isbn are required"}), 400

    conn = get_db_connection()
    try:
        cursor = conn.execute(
            "INSERT INTO books (title, author, isbn, quantity, available) VALUES (?, ?, ?, ?, ?)",
            (title, author, isbn, quantity, quantity),
        )
        conn.commit()
        book_id = cursor.lastrowid
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "book with this isbn already exists"}), 400

    conn.close()
    return jsonify({"message": "book added", "id": book_id}), 201


@app.route('/members', methods=['GET'])
def list_members():
    conn = get_db_connection()
    members = conn.execute("SELECT id, name, email, phone, role FROM members ORDER BY id").fetchall()
    conn.close()
    return jsonify([dict(member) for member in members])


@app.route('/members', methods=['POST'])
def add_member():
    data = request.get_json(silent=True) or {}
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip()
    password = (data.get('password') or '').strip()
    phone = (data.get('phone') or '').strip()
    role = (data.get('role') or 'user').strip() or 'user'

    if not all([name, email, password]):
        return jsonify({"error": "name, email, and password are required"}), 400

    conn = get_db_connection()
    try:
        cursor = conn.execute(
            "INSERT INTO members (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)",
            (name, email, password, phone, role),
        )
        conn.commit()
        member_id = cursor.lastrowid
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({"error": "member with this email already exists"}), 400

    conn.close()
    return jsonify({"message": "member added", "id": member_id}), 201


@app.route('/borrow', methods=['POST'])
def borrow_book():
    data = request.get_json(silent=True) or {}
    book_id = data.get('book_id')
    member_id = data.get('member_id')

    if not all([book_id, member_id]):
        return jsonify({"error": "book_id and member_id are required"}), 400

    conn = get_db_connection()
    book = conn.execute("SELECT * FROM books WHERE id = ?", (book_id,)).fetchone()
    if not book:
        conn.close()
        return jsonify({"error": "book not found"}), 404

    if book['available'] <= 0:
        conn.close()
        return jsonify({"error": "book is not available"}), 400

    conn.execute(
        "INSERT INTO borrow_records (book_id, member_id, borrowed_at) VALUES (?, ?, datetime('now'))",
        (book_id, member_id),
    )
    conn.execute(
        "UPDATE books SET available = available - 1 WHERE id = ?",
        (book_id,),
    )
    conn.commit()
    conn.close()
    return jsonify({"message": "book borrowed successfully"})


@app.route('/return/<int:record_id>', methods=['POST'])
def return_book(record_id):
    conn = get_db_connection()
    record = conn.execute("SELECT * FROM borrow_records WHERE id = ?", (record_id,)).fetchone()

    if not record:
        conn.close()
        return jsonify({"error": "borrow record not found"}), 404

    if record['returned_at']:
        conn.close()
        return jsonify({"error": "book already returned"}), 400

    conn.execute(
        "UPDATE borrow_records SET returned_at = datetime('now') WHERE id = ?",
        (record_id,),
    )
    conn.execute(
        "UPDATE books SET available = available + 1 WHERE id = ?",
        (record['book_id'],),
    )
    conn.commit()
    conn.close()
    return jsonify({"message": "book returned successfully"})


@app.route('/borrowed', methods=['GET'])
def list_borrowed_books():
    conn = get_db_connection()
    records = conn.execute(
        """
        SELECT br.id, b.title, m.name, br.borrowed_at, br.returned_at
        FROM borrow_records br
        JOIN books b ON br.book_id = b.id
        JOIN members m ON br.member_id = m.id
        ORDER BY br.id DESC
        """
    ).fetchall()
    conn.close()
    return jsonify([dict(record) for record in records])


if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)
