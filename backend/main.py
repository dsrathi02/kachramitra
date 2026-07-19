from fastapi import FastAPI, UploadFile, File
from PIL import Image
import io
from clip_service import classify
from db import get_material_info

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/classify")
async def classify_waste(file: UploadFile = File(...)):
    image = Image.open(io.BytesIO(await file.read()))
    result = classify(image)          # {label, confidence}

    info = get_material_info(result["label"])   # price + CO2 for that label
    if info:
        result["price_per_kg"] = info["price_per_kg"]
        result["co2_per_kg"] = info["co2_per_kg"]

    return result

@app.get("/buyers")
def buyers_near(lat: float, lng: float):
    from db import get_nearby_buyers
    return get_nearby_buyers(lat, lng)

from pydantic import BaseModel

class SaleInput(BaseModel):
    picker_id: str
    material: str
    weight: float

@app.post("/sale")
def create_sale(sale: SaleInput):
    from db import record_sale
    return record_sale(sale.picker_id, sale.material, sale.weight)

@app.get("/ledger")
def ledger(picker_id: str):
    from db import get_ledger
    return get_ledger(picker_id)