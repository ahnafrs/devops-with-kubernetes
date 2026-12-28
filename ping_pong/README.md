# Ping-Pong Application

Responds with `pong <counter>` on `GET /pingpong` (incrementing an in-memory counter) and returns the current counter on `GET /pings` for inter-pod HTTP communication with `log_output`.

## Build & Push
```bash
docker build -t ahnafrs/ping-pong:2.1 .
docker push ahnafrs/ping-pong:2.1
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
```