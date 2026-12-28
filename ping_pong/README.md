# Ping-Pong Application

Runs in the `exercises` namespace and communicates with `log_output` over HTTP (`GET /pings`).

## Deploy to Kubernetes
```bash
kubectl create namespace exercises
kubectl apply -f manifests
kubectl get all -n exercises
```
Access via `http://localhost:8081/pingpong`.