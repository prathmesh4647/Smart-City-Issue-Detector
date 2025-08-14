#!/usr/bin/env python3
"""
Run script for SCID Civic Engagement Hub Flask Application
"""

from app import app

if __name__ == '__main__':
    print("Starting SCID Civic Engagement Hub...")
    print("Server will be available at: http://localhost:5000")
    print("Press Ctrl+C to stop the server")
    
    app.run(
        debug=True,
        host='0.0.0.0',
        port=5000,
        threaded=True
    )

