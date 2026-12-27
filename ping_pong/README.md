# Ping-Pong Application

Responds with `pong <counter>` on `GET /pingpong` and increments the in-memory counter on each request. Shares an Ingress with `log_output` (configured in `../log_output/manifests/ingress.yaml`).

## Build & Push
```bash
docker build -t ahnafrs/ping-pong:1.9 .
docker push ahnafrs/ping-pong:1.9
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
kubectl apply -f ../log_output/manifests
kubectl get svc,ing,pods
```
Access via `http://localhost:8081/pingpong` (and `log_output` at `http://localhost:8081/`).