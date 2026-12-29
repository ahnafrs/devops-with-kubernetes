# Todo App (Kustomize + GKE)

Deployed to GKE in the `project` namespace via Kustomize (`kustomization.yaml` in repository root) and exposed with Kubernetes Gateway API (`todo-app-gateway`).

## Deploy to GKE
```bash
kubectl create namespace project
kubectl apply -k ..
kubectl get gateway todo-app-gateway -n project
```
Access via `http://<GATEWAY-IP>/`.