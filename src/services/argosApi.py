"""
Argos Translate FastAPI Service
Exposes a /translate endpoint for local translation using Argos Translate.
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import Optional
import argostranslate.package
import argostranslate.translate
import os

app = FastAPI(title="Argos Translate API", description="Local translation API using Argos Translate.")

class TranslationRequest(BaseModel):
    source_text: str = Field(..., description="Text to translate.")
    source_lang: str = Field(..., description="Source language code (e.g., 'en').")
    target_lang: str = Field(..., description="Target language code (e.g., 'fr').")

class TranslationResponse(BaseModel):
    translated_text: str

@app.get("/health", tags=["Health"])
def health_check():
    """Health check endpoint."""
    return {"status": "ok"}

@app.post("/translate", response_model=TranslationResponse, tags=["Translation"])
def translate(req: TranslationRequest):
    """
    Translate text using Argos Translate.
    """
    if not req.source_text.strip():
        raise HTTPException(status_code=400, detail="Source text is empty.")
    try:
        installed_packages = argostranslate.package.get_installed_packages()
        found = False
        for pkg in installed_packages:
            print(f"Installed package: {pkg.from_code} -> {pkg.to_code}")
            if pkg.from_code == req.source_lang and pkg.to_code == req.target_lang:
                found = True
                break
        if not found:
            raise HTTPException(status_code=404, detail=f"No translation package for {req.source_lang}->{req.target_lang}.")
        translated = argostranslate.translate.translate(req.source_text, req.source_lang, req.target_lang)
        if not translated.strip():
            raise HTTPException(status_code=500, detail="Empty translation result.")
        return TranslationResponse(translated_text=translated)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Translation error: {str(e)}")

MODEL_PATH = os.path.join(os.path.dirname(__file__), './model.argosmodel')

# Load moder.argosmodel if present and not already installed
if os.path.exists(MODEL_PATH):
    try:
        # Check if model is already installed
        installed = False
        for pkg in argostranslate.package.get_installed_packages():
            if hasattr(pkg, 'model_path') and pkg.model_path == MODEL_PATH:
                installed = True
                break
        if not installed:
            argostranslate.package.install_from_path(MODEL_PATH)
    except Exception as e:
        print(f"Warning: Failed to load moder.argosmodel: {e}")

# --- Argos Translate Language Package Installation Instructions ---
# To install a language package, download the .argos file from https://www.argosopentech.com/argospm/
# Then run:
#   argos-translate-cli --install-package /path/to/package.argos
# Example for English-French:
#   wget https://www.argosopentech.com/argospm/packages/translate-en_fr.argos
#   argos-translate-cli --install-package translate-en_fr.argos
# You can list installed packages with:
#   argos-translate-cli --list-packages
# ---------------------------------------------------------------

"""
Usage:
1. Install dependencies:
   pip install fastapi uvicorn argostranslate
2. Run the API:
   uvicorn argosApi:app --reload
3. POST to /translate with JSON:
   {
     "source_text": "Hello world",
     "source_lang": "en",
     "target_lang": "fr"
   }
"""
