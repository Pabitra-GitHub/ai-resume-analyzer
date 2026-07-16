from google import genai

# Replace with your actual key
client = genai.Client(api_key="AQ.Ab8RN6ImgNUK6bNC32eq-_7ApUnyNW1qB9WLks8SkIkgChD6dQ")

print("Available Models for this API Key:")
# The new SDK uses client.models.list()
for model in client.models.list():
    if 'generateContent' in model.supported_actions:
        print(model.name)