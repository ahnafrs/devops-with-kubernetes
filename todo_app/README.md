# Todo App

Frontend service serving the Todo App UI and 10-minute cached image on a PersistentVolume. Fetches and creates todos via `todo_backend` (`/todos`) routed through the shared Ingress.

## Build & Push
```bash
docker build -t ahnafrs/todo-app:2.2 .
docker push ahnafrs/todo-app:2.2
```

## Deploy to Kubernetes
```bash
kubectl apply -f ../todo_backend/manifests
kubectl apply -f manifests
```
Access via `http://localhost:8081/`.