#!/bin/bash
curl -s -m ${T:-100} --data-binary @- http://127.0.0.1:8920/ | cut -c1-${C:-3000}
