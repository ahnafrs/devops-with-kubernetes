# Ping-Pong Application

Responds with `pong <counter>` on `GET /pingpong`, increments the counter, and persists it to `/usr/src/app/files/pongs.txt` on the shared PersistentVolume.

## Build & Push
```bash
docker build -t ahnafrs/ping-pong:1.11 .
docker push ahnafrs/ping-pong:1.11
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
```
Access via `http://localhost:8081/pingpong`.