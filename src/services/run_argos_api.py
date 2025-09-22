#!/usr/bin/env python3
"""
Run Argos Translate FastAPI server for local translation.
"""
import uvicorn

if __name__ == "__main__":
    uvicorn.run("argosApi:app", host="127.0.0.1", port=8000, reload=True)

