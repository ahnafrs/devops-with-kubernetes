# Log Output

Generates a random UUID on startup and logs it with a timestamp every 5 seconds.

## Build & Push
```bash
docker build -t ahnafrs/log-output:1.1 .
docker push ahnafrs/log-output:1.1
```

## Deploy to Kubernetes (Declarative)
```bash
kubectl apply -f manifests/deployment.yaml
kubectl get pods
kubectl logs -f deployment/log-output-dep
```