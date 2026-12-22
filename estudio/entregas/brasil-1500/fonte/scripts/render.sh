cd ./; export CHROMIUM_WEBGL_RENDERER=lavapipe; rm -f seg/*.lock seg/*.tmp.mkv
for k in 1 2 3 4; do node src/render.mjs wwwR seg > seg/log$k 2>&1 & done; wait
