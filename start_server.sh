#!/bin/bash
# Start the FastAPI server with virtual environment activated

# Check if venv exists, if not create it and install requirements
if [ ! -d "src/services/venv" ]; then
    echo "Virtual environment not found. Creating and setting up..."
    python3 -m venv src/services/venv
    source src/services/venv/bin/activate
    pip install -r requirements.txt
else
    source src/services/venv/bin/activate
fi

python3 src/services/run_argos_api.py