import sqlite3
import os
import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), 'ecostream_user.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Users Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS Users (
            User_ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Name TEXT NOT NULL,
            Email TEXT UNIQUE NOT NULL,
            Total_Eco_Credits INTEGER DEFAULT 0
        )
    ''')
    
    # Uploads Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS Uploads (
            Upload_ID INTEGER PRIMARY KEY AUTOINCREMENT,
            User_ID INTEGER,
            Image_Path TEXT,
            Detected_Material TEXT,
            Recyclability_Status TEXT,
            Credits_Awarded INTEGER,
            Upload_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(User_ID) REFERENCES Users(User_ID)
        )
    ''')
    
    # Pickup Requests Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS Pickup_Requests (
            Request_ID INTEGER PRIMARY KEY AUTOINCREMENT,
            User_ID INTEGER,
            Material_Type TEXT,
            Pickup_Location TEXT,
            Pickup_Date TEXT,
            Status TEXT DEFAULT 'Pending' CHECK(Status IN ('Pending', 'Completed', 'Cancelled', 'Assigned')),
            Created_At TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(User_ID) REFERENCES Users(User_ID)
        )
    ''')
    
    # Insert a mock user if not exists
    cursor.execute('SELECT COUNT(*) FROM Users WHERE Email = "student@ecostream.com"')
    if cursor.fetchone()[0] == 0:
        cursor.execute('''
            INSERT INTO Users (Name, Email, Total_Eco_Credits)
            VALUES (?, ?, ?)
        ''', ('Demo Student', 'student@ecostream.com', 0))
        
    conn.commit()
    conn.close()

if __name__ == '__main__':
    init_db()
    print("Database initialized successfully at", DB_PATH)
