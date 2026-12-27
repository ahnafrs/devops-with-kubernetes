# Todo App

A simple web server that reads the `PORT` environment variable, logs `Server started in port NNNN` on startup, and serves an HTML page at `GET /`.

## Build & Push
```bash
docker build -t ahnafrs/todo-app:1.5 .
docker push ahnafrs/todo-app:1.5
```

## Deploy with Ingress
```bash
kubectl apply -f manifests
kubectl get svc,ing,pods
```
Access the app at `http://localhost:8081`.