# Log Output

Shares a PersistentVolume (`shared-pv` / `shared-claim`) with `ping_pong`.
- `log-output-writer`: writes `<timestamp>: <uuid>` every 5 seconds to `/usr/src/app/files/log.txt`.
- `log-output-reader`: reads `log.txt` and `pongs.txt` and serves both on `GET /`.

## Build & Push
```bash
docker build -t ahnafrs/log-output-reader:1.11 ./reader
docker push ahnafrs/log-output-reader:1.11
```

## Deploy to Kubernetes
```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/kube
kubectl apply -f ../persistent_volumes/persistentvolume.yaml
kubectl apply -f manifests
```
Access via `http://localhost:8081/`.