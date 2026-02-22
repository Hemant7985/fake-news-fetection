from flask import Flask, render_template, request, jsonify
import random

app = Flask(__name__)

# Simple keyword-based classification logic
FAKE_KEYWORDS = ['hoax', 'fake', 'conspiracy', 'alien', 'secret', 'scam', 'clickbait', 'shocking', 'unbelievable', 'rumor', 'scandal', 'bizarre', 'miracle', 'hidden']
REAL_KEYWORDS = ['report', 'study', 'official', 'government', 'announced', 'investigation', 'science', 'health', 'confirmed', 'court', 'police', 'university', 'research']

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/detect', methods=['POST'])
def detect_news():
    data = request.get_json()
    text = data.get('text', '').lower()
    
    if not text:
        return jsonify({'error': 'No text provided'}), 400

    fake_score = sum(1 for word in FAKE_KEYWORDS if word in text)
    real_score = sum(1 for word in REAL_KEYWORDS if word in text)
    
    # Basic logic to determine Real or Fake
    if fake_score > real_score:
        prediction = "Fake News"
        confidence = random.randint(75, 99)
    elif real_score > fake_score:
        prediction = "Real News"
        confidence = random.randint(70, 95)
    else:
        # Default fallback depending on random if tied or empty keywords match
        prediction = random.choice(["Real News", "Fake News"])
        confidence = random.randint(50, 70)

    # Dummy related articles
    related_articles = [
        {"title": "Understanding the spread of misinformation in digital age", "link": "#"},
        {"title": "Fact-checking: How to verify news sources effectively", "link": "#"},
        {"title": "The psychological impact of sensational journalism", "link": "#"}
    ]

    return jsonify({
        'prediction': prediction,
        'confidence': confidence,
        'related_articles': related_articles
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)