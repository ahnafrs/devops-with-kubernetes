# Ping-Pong Application (GKE Gateway API)

Runs in the `exercises` namespace with a `ClusterIP` Service on port 80, routed via the shared `HTTPRoute` (`/pingpong`) on `log-output-gateway`.

## Deploy to GKE
```bash
kubectl apply -f manifests/service.yaml
```