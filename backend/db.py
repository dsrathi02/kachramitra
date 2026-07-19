import os
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()  # reads .env

supabase = create_client(
    os.getenv("SUPABASE_URL"),
    os.getenv("SUPABASE_KEY")
)

def get_material_info(material: str):
    result = supabase.table("material_prices").select("*").eq("material", material).execute()
    return result.data[0] if result.data else None

def get_nearby_buyers(lat: float, lng: float, radius: int = 5000):
    result = supabase.rpc("nearby_buyers", {"lat": lat, "lng": lng, "radius": radius}).execute()
    return result.data

def record_sale(picker_id: str, material: str, weight: float):
    result = supabase.rpc("record_sale", {
        "p_picker_id": picker_id,
        "p_material": material,
        "p_weight": weight
    }).execute()
    return result.data[0] if result.data else None

def get_ledger(picker_id: str):
    result = supabase.table("ledger_entries").select("*").eq("picker_id", picker_id).order("created_at", desc=True).execute()
    return result.data