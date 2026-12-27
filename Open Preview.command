#!/bin/zsh
cd "${0:A:h}"
if ! curl -fsS http://127.0.0.1:9127/ | grep -iq 'Dyes.ca'; then
  runtime="$(command -v node || echo /Applications/ChatGPT.app/Contents/Resources/node)"
  (sleep 1; open http://127.0.0.1:9127/) &
  exec "$runtime" server.mjs
else
  open http://127.0.0.1:9127/
fi
