# Ping-Pong Application (Gateway API URLRewrite)

Handles ping-pong requests directly at `GET /` (with `GET /pings` for `log_output`). The Gateway API `HTTPRoute` rewrites `/pingpong` to `/` before forwarding to `ping-pong-svc`.

## Build & Push
```bash
docker build -t ahnafrs/ping-pong:3.4 .
docker push ahnafrs/ping-pong:3.4
```

## Deploy to GKE
```bash
kubectl apply -f manifests/deployment.yaml
```