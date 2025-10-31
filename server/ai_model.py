from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allow requests from React or Node frontend

@app.route('/')
def home():
    return jsonify({"message": "AI model server is running 🚀"})

@app.route('/generate-template', methods=['POST'])
def generate_template():
    data = request.get_json()
    prompt = data.get("prompt", "")

    # 🧠 Simulated AI logic (you can later connect OpenAI or Gemini here)
    response = f"AI-generated email body based on: '{prompt}'"
    return jsonify({"generated_text": response})

if __name__ == '__main__':
    app.run(port=5001, debug=True)
