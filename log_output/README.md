# Log Output (GKE Ingress)

Deployed to GKE in the `exercises` namespace alongside `ping_pong`, exposed via GKE Ingress with `NodePort` services on port 80.

## Deploy to GKE
```bash
kubectl apply -f manifests
kubectl get svc,ing -n exercises
```
Access `log_output` at `http://<INGRESS-IP>/` and `ping_pong` at `http://<INGRESS-IP>/pingpong`.