# Ping-Pong Application (GKE Ingress)

Responds with `200 OK` on `GET /` (for GKE Ingress health checks), `pong <n>` on `GET /pingpong`, and `<n>` on `GET /pings`. Exposed via GKE Ingress with a `NodePort` Service.

## Build & Push
```bash
docker build -t ahnafrs/ping-pong:3.2 .
docker push ahnafrs/ping-pong:3.2
```

## Deploy to GKE
```bash
kubectl apply -f manifests
```