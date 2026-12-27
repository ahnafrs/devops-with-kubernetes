# Log Output

Split into two containers sharing an `emptyDir` volume within a single Pod:
- `log-output-writer`: generates a random UUID on startup and writes `<timestamp>: <uuid>` every 5 seconds to `/usr/src/app/files/log.txt`.
- `log-output-reader`: reads `/usr/src/app/files/log.txt` and serves it on `GET /`.

## Build & Push
```bash
docker build -t ahnafrs/log-output-writer:1.10 ./writer
docker push ahnafrs/log-output-writer:1.10
docker build -t ahnafrs/log-output-reader:1.10 ./reader
docker push ahnafrs/log-output-reader:1.10
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
kubectl get pods
kubectl logs deployment/log-output-dep -c log-output-writer
kubectl logs deployment/log-output-dep -c log-output-reader
```
Access via `http://localhost:8081/`.