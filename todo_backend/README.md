# Todo Backend

Provides an in-memory REST API for todos:
- `GET /todos`: returns the list of todos as JSON
- `POST /todos`: creates a new todo (max 140 characters)

## Build & Push
```bash
docker build -t ahnafrs/todo-backend:2.2 .
docker push ahnafrs/todo-backend:2.2
```

## Deploy to Kubernetes
```bash
kubectl apply -f manifests
```