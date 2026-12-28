# Log Output

Runs in the `exercises` namespace and reads `information.txt` (mounted as a volume) and `MESSAGE` (env variable) from ConfigMap `log-output-config`.

## Build & Push
```bash
docker build -t ahnafrs/log-output-reader:2.5 ./reader
docker push ahnafrs/log-output-reader:2.5
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
kubectl get cm,all,ing -n exercises
```
Access via `http://localhost:8081/`.