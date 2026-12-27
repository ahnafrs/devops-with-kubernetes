# Todo App

A simple web server that reads the `PORT` environment variable (default `3000`) and logs `Server started in port NNNN` on startup.

## Build & Push
```bash
docker build -t ahnafrs/todo-app:1.2 .
docker push ahnafrs/todo-app:1.2
```

## Deploy to Kubernetes
```bash
kubectl create deployment todo-app --image=ahnafrs/todo-app:1.2
kubectl get pods
kubectl logs <pod-name>
```