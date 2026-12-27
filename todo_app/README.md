# Todo App

Serves a Todo App UI with a 10-minute cached image from Lorem Picsum on a PersistentVolume, a 140-character max todo input field, a Send button, and a hardcoded list of todos.

## Build & Push
```bash
docker build -t ahnafrs/todo-app:1.13 .
docker push ahnafrs/todo-app:1.13
```

## Deploy to Kubernetes
```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/kube-todo
kubectl apply -f ../persistent_volumes/todo-pv.yaml
kubectl apply -f manifests
```
Access via `http://localhost:8081/`.