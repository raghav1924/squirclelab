from typing import List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="SquircleLab Shape API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class ShapePreset(BaseModel):
    id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)
    shape: str = Field(..., pattern="^(squircle|superellipse|round|bevel|scoop|notch)$")
    radius: int = Field(..., ge=0, le=200)
    exponent: float = Field(..., ge=-5.0, le=10.0)
    width: int = Field(..., ge=60, le=1200)
    height: int = Field(..., ge=60, le=1200)
    surfaceColor: str = "#2563EB"


SHAPES: List[ShapePreset] = [
    ShapePreset(
        id="ios-squircle-icon",
        name="Apple App Icon Squircle",
        shape="squircle",
        radius=56,
        exponent=2.0,
        width=300,
        height=220,
        surfaceColor="#2563EB",
    ),
    ShapePreset(
        id="superellipse-card",
        name="Superellipse (2.6) Bento",
        shape="superellipse",
        radius=44,
        exponent=2.6,
        width=340,
        height=220,
        surfaceColor="#EA580C",
    ),
]


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "squirclelab-api", "shapes": len(SHAPES)}


@app.get("/api/shapes", response_model=List[ShapePreset])
def list_shapes():
    return SHAPES


@app.post("/api/shapes", response_model=ShapePreset, status_code=201)
def create_shape(preset: ShapePreset):
    SHAPES.insert(0, preset)
    return preset


@app.delete("/api/shapes/{shape_id}")
def delete_shape(shape_id: str):
    for idx, item in enumerate(SHAPES):
        if item.id == shape_id:
            SHAPES.pop(idx)
            return {"deleted": shape_id}
    raise HTTPException(status_code=404, detail="Shape preset not found")
