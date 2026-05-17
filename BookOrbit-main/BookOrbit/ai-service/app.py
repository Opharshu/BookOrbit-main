from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Try to import OpenAI
try:
    from openai import OpenAI
    client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))
    HAS_OPENAI = True
except Exception:
    HAS_OPENAI = False
    client = None

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'openai': HAS_OPENAI})

@app.route('/api/summarize', methods=['POST'])
def summarize():
    """Generate AI summary for a book"""
    data = request.json
    title = data.get('title', '')
    description = data.get('description', '')
    author = data.get('author', '')
    
    if not HAS_OPENAI:
        return jsonify({'summary': f'{title} by {author} — {description[:200]}...'})
    
    try:
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[{'role': 'user', 'content': f'Write a 2-3 sentence engaging summary for: "{title}" by {author}. Description: {description}. Return only the summary.'}],
            max_tokens=150, temperature=0.7
        )
        summary = response.choices[0].message.content.strip()
        return jsonify({'summary': summary})
    except Exception as e:
        return jsonify({'error': str(e), 'summary': description[:300]}), 500

@app.route('/api/recommend', methods=['POST'])
def recommend():
    """Get recommendation reason"""
    data = request.json
    book_title = data.get('bookTitle', '')
    interests = data.get('interests', [])
    
    if not HAS_OPENAI or not interests:
        return jsonify({'reason': 'Recommended based on your reading history'})
    
    try:
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[{'role': 'user', 'content': f'In one sentence, why would someone interested in {", ".join(interests)} enjoy "{book_title}"?'}],
            max_tokens=60, temperature=0.7
        )
        return jsonify({'reason': response.choices[0].message.content.strip()})
    except Exception as e:
        return jsonify({'reason': 'Recommended for you', 'error': str(e)})

@app.route('/api/search', methods=['POST'])
def smart_search():
    """Natural language search query enhancement"""
    data = request.json
    query = data.get('query', '')
    
    if not HAS_OPENAI:
        return jsonify({'enhanced': query, 'keywords': query.split()})
    
    try:
        response = client.chat.completions.create(
            model='gpt-3.5-turbo',
            messages=[{'role': 'user', 'content': f'Extract search keywords from: "{query}". Return comma-separated keywords only.'}],
            max_tokens=50, temperature=0.3
        )
        keywords_str = response.choices[0].message.content.strip()
        keywords = [k.strip() for k in keywords_str.split(',') if k.strip()]
        return jsonify({'enhanced': ' '.join(keywords), 'keywords': keywords})
    except Exception as e:
        return jsonify({'enhanced': query, 'keywords': query.split()})

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=os.getenv('FLASK_ENV') == 'development')
