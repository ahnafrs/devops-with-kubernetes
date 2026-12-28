# Ping-Pong Application

Runs in the `exercises` namespace and persists the request counter in a PostgreSQL StatefulSet (`postgres-ss` with `local-path` storage).

## Build & Push
```bash
docker build -t ahnafrs/ping-pong:2.7 .
docker push ahnafrs/ping-pong:2.7
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
kubectl get sts,pvc,all -n exercises
```
Access via `http://localhost:8081/pingpong` (and `log_output` at `http://localhost:8081/`).