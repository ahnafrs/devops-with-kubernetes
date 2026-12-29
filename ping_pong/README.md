# Ping-Pong Application (GKE)

Deployed to Google Kubernetes Engine (GKE) in the `exercises` namespace with a PostgreSQL StatefulSet (default GKE storage class) and exposed externally via a `LoadBalancer` Service on port 80.

## Deploy to GKE
```bash
kubectl create namespace exercises
kubectl apply -f manifests
kubectl get svc -n exercises --watch
```
Access via `http://<EXTERNAL-IP>/pingpong`.