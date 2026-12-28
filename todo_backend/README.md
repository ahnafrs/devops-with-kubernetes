# Todo Backend

Runs in the `project` namespace with `PORT` and `MAX_TODO_LENGTH` injected from ConfigMap `todo-config`.

## Build & Push
```bash
docker build -t ahnafrs/todo-backend:2.6 .
docker push ahnafrs/todo-backend:2.6
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
```