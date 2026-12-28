# Todo App

Runs in the `project` namespace alongside `todo_backend`.

## Deploy to Kubernetes
```bash
kubectl create namespace project
kubectl apply -f ../persistent_volumes/todo-pv.yaml
kubectl apply -f ../todo_backend/manifests
kubectl apply -f manifests
kubectl get all,ing,pvc -n project
```
Access via `http://localhost:8081/`.