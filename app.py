from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import pooling, Error
import random
import datetime

app = Flask(__name__)
CORS(app)

# ===================== DATABASE CONFIG =====================
db_config = {
    "host": "localhost",
    "user": "root",
    "password": "",  # Apna password yahan likhein
    "database": "home_voting_db"
}

try:
    db_pool = pooling.MySQLConnectionPool(
        pool_name="voting_pool",
        pool_size=10,
        pool_reset_session=True,
        **db_config
    )
    print("Database Pool Connected Successfully")
except Error as e:
    print("DB Error:", e)
    db_pool = None

def get_db():
    if not db_pool:
        raise Exception("Database not initialized")
    return db_pool.get_connection()

# ===================== OTP STORE =====================
otp_store = {}
RESEND_COOLDOWN = 30 

def generate_otp(mobile, purpose, extra_data=None):
    otp = str(random.randint(100000, 999999))
    expiry = datetime.datetime.now() + datetime.timedelta(minutes=5)

    otp_store[mobile] = {
        "otp": otp,
        "expiry": expiry,
        "purpose": purpose,
        "extra_data": extra_data,
        "last_sent": datetime.datetime.now()
    }

    print(f"\n--- [DEBUG OTP] ---")
    print(f"Mobile: {mobile} | Purpose: {purpose} | OTP: {otp}")
    print(f"-------------------\n")
    return otp

# ===================== SIGNUP (With Photo Support) =====================
@app.route("/api/signup", methods=["POST"])
def signup():
    try:
        data = request.json
        mobile = str(data.get("mobile", "")).strip()
        fullname = data.get("fullname")
        user_pic = data.get("user_pic") # Base64 string from face_capture page

        if not mobile or not fullname or not user_pic:
            return jsonify({"message": "Required fields (Fullname, Mobile, Photo) are missing"}), 400

        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id FROM users WHERE mobile=%s", (mobile,))
        if cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({"message": "User already registered"}), 409

        cursor.close()
        conn.close()

        # OTP bhejne se pehle data (including photo) store karein temporary
        generate_otp(mobile, "signup", data)
        return jsonify({"message": "OTP sent for signup"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ===================== LOGIN =====================
@app.route("/api/login", methods=["POST"])
def login():
    try:
        data = request.json
        mobile = str(data.get("mobile", "")).strip()
        
        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, voted FROM users WHERE mobile=%s", (mobile,))
        user = cursor.fetchone()
        cursor.close()
        conn.close()

        if not user:
            return jsonify({"message": "Mobile not registered"}), 404

        generate_otp(mobile, "login", {"user_id": user['id'], "has_voted": user['voted']})
        return jsonify({"message": "OTP sent", "has_voted": bool(user['voted'])}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ===================== CAST VOTE (Updated with Check) =====================
@app.route("/api/cast-vote", methods=["POST"])
def cast_vote():
    try:
        data = request.json
        mobile = str(data.get("mobile", "")).strip()
        party = data.get("party", "").strip() # Trim space

        if not mobile or not party:
            return jsonify({"msg": "Mobile number and Party name are required"}), 400

        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        
        # 1. Check if user exists and hasn't voted
        cursor.execute("SELECT id, voted FROM users WHERE mobile=%s", (mobile,))
        user = cursor.fetchone()

        if not user:
            cursor.close()
            conn.close()
            return jsonify({"msg": "User not found"}), 404
            
        if user['voted']:
            cursor.close()
            conn.close()
            return jsonify({"msg": "You have already voted!"}), 403

        # 2. IMPORTANT: Check if Party exists in DB before sending OTP
        # Isse Foreign Key error aane se pehle hi ruk jayega
        cursor.execute("SELECT party_name FROM parties WHERE party_name=%s", (party,))
        if not cursor.fetchone():
            cursor.close()
            conn.close()
            return jsonify({"msg": f"Party '{party}' is not registered in Database"}), 400

        cursor.close()
        conn.close()

        generate_otp(mobile, "vote", {"user_id": user['id'], "party": party})
        return jsonify({"msg": "OTP sent for verification"}), 200
    except Exception as e:
        return jsonify({"msg": str(e)}), 500

# ===================== VERIFY OTP (Updated for Stability) =====================
@app.route("/api/verify-otp", methods=["POST"])
def verify_otp():
    try:
        data = request.json
        mobile = str(data.get("mobile", "")).strip()
        entered_otp = str(data.get("otp", "")).strip()
        purpose = data.get("purpose")

        if mobile not in otp_store:
            return jsonify({"message": "OTP session not found"}), 400

        stored = otp_store[mobile]
        if datetime.datetime.now() > stored["expiry"]:
            del otp_store[mobile]
            return jsonify({"message": "OTP has expired"}), 400

        if stored["otp"] != entered_otp or stored["purpose"] != purpose:
            return jsonify({"message": "Incorrect OTP or invalid purpose"}), 401

        conn = get_db()
        cursor = conn.cursor(dictionary=True)
        
        try:
            if purpose == "signup":
                u = stored["extra_data"]
                # Voter ID optional handling
                voterid = u.get("voterid", "").strip() or "N/A"
                
                cursor.execute("""
                    INSERT INTO users (fullname, fathername, mothername, aadhaar, voterid, mobile, dob, voted, user_pic) 
                    VALUES (%s,%s,%s,%s,%s,%s,%s,FALSE, %s)
                """, (u.get("fullname"), u.get("fathername"), u.get("mothername"), 
                      u.get("aadhaar"), voterid, mobile, u.get("dob"), u.get("user_pic")))
                conn.commit()
                res_msg = "Signup successful!"

            elif purpose == "login":
                res_msg = "Login successful"

            elif purpose == "vote":
                v = stored["extra_data"]
                party_name = v["party"]
                
                conn.start_transaction()
                # 1. Update total count
                cursor.execute("UPDATE parties SET total_votes=total_votes+1 WHERE party_name=%s", (party_name,))
                # 2. Add detailed record
                cursor.execute("INSERT INTO votes_record (user_id, party_name) VALUES (%s,%s)", (v["user_id"], party_name))
                # 3. Mark user as voted
                cursor.execute("UPDATE users SET voted=TRUE WHERE id=%s", (v["user_id"],))
                
                conn.commit()
                res_msg = "Your vote has been recorded successfully!"

            del otp_store[mobile]
            return jsonify({"message": res_msg}), 200

        except mysql.connector.Error as db_err:
            if conn: conn.rollback()
            # Yahan error message ko asaan banaya gaya hai
            error_msg = str(db_err)
            if "1452" in error_msg:
                error_msg = "Database Error: Selected Party name is not matching our records."
            return jsonify({"message": error_msg}), 500
        finally:
            cursor.close()
            conn.close()

    except Exception as e:
        return jsonify({"error": str(e)}), 500

# ===================== RESEND OTP =====================
@app.route("/api/resend-otp", methods=["POST"])
def resend_otp():
    try:
        mobile = str(request.json.get("mobile", "")).strip()
        if mobile not in otp_store:
            return jsonify({"message": "Session expired"}), 400

        stored = otp_store[mobile]
        now = datetime.datetime.now()
        diff = (now - stored["last_sent"]).total_seconds()

        if diff < RESEND_COOLDOWN:
            return jsonify({"message": f"Wait {int(RESEND_COOLDOWN - diff)}s"}), 429

        generate_otp(mobile, stored["purpose"], stored["extra_data"])
        return jsonify({"message": "OTP resent"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)