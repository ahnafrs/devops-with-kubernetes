# Log Output (GKE Gateway API)

Exposed on GKE in the `exercises` namespace alongside `ping_pong` using Kubernetes Gateway API (`Gateway` + `HTTPRoute`) with `ClusterIP` services on port 80.

## Deploy to GKE
```bash
gcloud container clusters update dwk-cluster --location=europe-north1-b --gateway-api=standard
kubectl apply -f manifests
kubectl get gateway log-output-gateway -n exercises
```
Access `log_output` at `http://<GATEWAY-IP>/` and `ping_pong` at `http://<GATEWAY-IP>/pingpong`.