from fastapi import FastAPI
from dotenv import load_dotenv
import os
from supabase import create_client

load_dotenv()

app = FastAPI()

from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

@app.get("/")
def read_root():
    return {"message": "Clock system backend is running"}

@app.get("/staff")
def get_staff():
    response = supabase.table("staff").select("*").eq("active", True).execute()
    return response.data

from datetime import datetime

@app.post("/clock-in")
def clock_in(staff_id: str, pin: str):
    # Verify staff exists and PIN matches
    staff = supabase.table("staff").select("*").eq("id", staff_id).eq("pin", pin).execute()
    if not staff.data:
        return {"error": "Invalid staff ID or PIN"}

    # Check if already clocked in (an open log exists)
    existing = supabase.table("time_logs").select("*").eq("staff_id", staff_id).eq("status", "open").execute()
    if existing.data:
        return {"error": "Already clocked in"}

    # Create new open log
    new_log = supabase.table("time_logs").insert({
        "staff_id": staff_id,
        "clock_in": datetime.utcnow().isoformat(),
        "status": "open"
    }).execute()

    return {"message": "Clocked in successfully", "log": new_log.data}


@app.post("/clock-out")
def clock_out(staff_id: str, pin: str):
    # Verify staff exists and PIN matches
    staff = supabase.table("staff").select("*").eq("id", staff_id).eq("pin", pin).execute()
    if not staff.data:
        return {"error": "Invalid staff ID or PIN"}

    # Find their open log
    open_log = supabase.table("time_logs").select("*").eq("staff_id", staff_id).eq("status", "open").execute()
    if not open_log.data:
        return {"error": "No active clock-in found"}

    log_id = open_log.data[0]["id"]

    # Close it
    updated = supabase.table("time_logs").update({
        "clock_out": datetime.utcnow().isoformat(),
        "status": "closed"
    }).eq("id", log_id).execute()

    return {"message": "Clocked out successfully", "log": updated.data}

@app.post("/staff")
def add_staff(name: str, pin: str):
    new_staff = supabase.table("staff").insert({
        "name": name,
        "pin": pin,
        "active": True
    }).execute()
    return {"message": "Staff added successfully", "staff": new_staff.data}


@app.get("/logs")
def get_logs():
    response = supabase.table("time_logs").select("*, staff(name)").order("created_at", desc=True).execute()
    return response.data