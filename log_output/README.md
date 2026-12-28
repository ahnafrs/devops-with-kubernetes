# Log Output

- `log-output-writer`: writes `<timestamp>: <uuid>` every 5 seconds to an `emptyDir` volume.
- `log-output-reader`: reads the timestamp/UUID and fetches the pong count over HTTP from `http://ping-pong-svc:2345/pings`.

## Build & Push
```bash
docker build -t ahnafrs/log-output-reader:2.1 ./reader
docker push ahnafrs/log-output-reader:2.1
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
```
Access via `http://localhost:8081/`.