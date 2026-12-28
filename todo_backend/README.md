# Todo Backend

Runs in the `project` namespace and serves `GET /todos` and `POST /todos`.

## Deploy to Kubernetes
```bash
kubectl create namespace project
kubectl apply -f manifests
kubectl get all -n project
```