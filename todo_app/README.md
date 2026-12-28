# Todo App

Runs in the `project` namespace with all configuration values (port, image URL, cache directory, cache duration, API URL, max todo length) injected from ConfigMap `todo-config`.

## Build & Push
```bash
docker build -t ahnafrs/todo-app:2.6 .
docker push ahnafrs/todo-app:2.6
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
kubectl apply -f ../todo_backend/manifests
kubectl get cm,all,ing,pvc -n project
```
Access via `http://localhost:8081/`.