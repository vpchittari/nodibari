#!/bin/bash
# Double-click this file on a Mac to play.
# It starts a tiny local web server in this folder and opens the game.
# Leave this window open while you play; close it to stop.
cd "$(dirname "$0")"
PORT=8123
echo "Monsoon Trails is running at http://localhost:$PORT"
echo "Close this window to stop the game server."
(sleep 1 && open "http://localhost:$PORT") &
python3 -m http.server $PORT
