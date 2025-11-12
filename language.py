from flask import Flask, request, jsonify, render_template
from deep_translator import GoogleTranslator
import requests

app = Flask(__name__)

def transliterate_to_gujarati(text):
    """
    Convert English-typed Gujarati (Romanized) into Gujarati script dynamically
    using Google's Input Tools Transliteration API.
    """
    try:
        url = "https://inputtools.google.com/request?text={}&itc=gu-t-i0-und&num=1".format(text)
        resp = requests.get(url)
        data = resp.json()
        # Extract Gujarati suggestion
        if data[0] == "SUCCESS" and len(data[1][0][1]) > 0:
            return data[1][0][1][0]
        return text  # fallback to original if nothing found
    except Exception as e:
        print("Transliteration error:", e)
        return text


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/translate", methods=["POST"])
def translate_text():
    try:
        data = request.get_json()
        text = data.get("text", "").strip().lower()
        target = data.get("target", "sw")

        if not text:
            return jsonify({"error": "No text provided"}), 400

        # 🔠 Dynamically transliterate English Gujarati → Gujarati script
        gujarati_text = transliterate_to_gujarati(text)

        # Translate Gujarati → Swahili
        translated = GoogleTranslator(source="auto", target=target).translate(gujarati_text)

        return jsonify({
            "original": text,
            "transliterated": gujarati_text,
            "translatedText": translated
        })
    except Exception as e:
        print("Error:", e)
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(debug=True)
