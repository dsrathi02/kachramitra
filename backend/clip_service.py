from transformers import CLIPProcessor, CLIPModel
from PIL import Image
import torch

# Load CLIP once when the app starts (not per-request)
model = CLIPModel.from_pretrained("openai/clip-vit-base-patch32")
processor = CLIPProcessor.from_pretrained("openai/clip-vit-base-patch32")

# Our waste categories — these are the text labels CLIP compares the photo against
LABELS = ["PET", "HDPE", "Cardboard", "Paper", "Aluminium", "Steel", "Glass", "E-waste"]
PROMPTS = [f"a photo of {label} waste material" for label in LABELS]

def classify(image: Image.Image):
    inputs = processor(text=PROMPTS, images=image, return_tensors="pt", padding=True)
    with torch.no_grad():
        outputs = model(**inputs)
    probs = outputs.logits_per_image.softmax(dim=1)[0]
    best = torch.argmax(probs).item()
    return {"label": LABELS[best], "confidence": round(probs[best].item(), 3)}