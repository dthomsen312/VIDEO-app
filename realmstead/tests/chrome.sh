pkill -f remote-debugging-port=9333; sleep 1
nohup google-chrome --headless=new --no-sandbox --remote-debugging-port=9333 --user-data-dir=/home/claude/rs/prof --use-angle=swiftshader --use-gl=angle --enable-unsafe-swiftshader --ignore-gpu-blocklist --window-size=1280,720 --mute-audio --no-proxy-server --js-flags=--max-old-space-size=3000 about:blank >/dev/null 2>&1 &
sleep 3
