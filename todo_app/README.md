# Todo App

Serves an HTML page displaying a random image from Lorem Picsum (`https://picsum.photos/1200`) cached for 10 minutes on a PersistentVolume (`todo-pv` / `todo-image-claim`).

## Build & Push
```bash
docker build -t ahnafrs/todo-app:1.12 .
docker push ahnafrs/todo-app:1.12
```

## Deploy to Kubernetes
```bash
docker exec k3d-k3s-default-agent-0 mkdir -p /tmp/kube-todo
kubectl apply -f ../persistent_volumes/todo-pv.yaml
kubectl apply -f manifests
```
Access via `http://localhost:8081/`.