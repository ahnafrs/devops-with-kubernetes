# Log Output

Generates a random UUID on startup, logs it with a timestamp every 5 seconds, and exposes the current status via an HTTP endpoint (`GET /`) through a ClusterIP Service and Ingress.

## Build & Push
```bash
docker build -t ahnafrs/log-output:1.7 .
docker push ahnafrs/log-output:1.7
```

## Deploy with Ingress
```bash
kubectl apply -f manifests
kubectl get svc,ing,pods
```
Access the current status at `http://localhost:8081`.