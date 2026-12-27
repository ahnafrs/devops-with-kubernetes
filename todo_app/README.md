# Todo App

A simple web server that reads the `PORT` environment variable, logs `Server started in port NNNN` on startup, and serves an HTML page at `GET /`.

## Build & Push
```bash
docker build -t ahnafrs/todo-app:1.5 .
docker push ahnafrs/todo-app:1.5
```

## Deploy & Access with Port-Forward
```bash
kubectl apply -f manifests/deployment.yaml
kubectl port-forward deployment/todo-app-dep 3003:3000
```
Then open `http://localhost:3003` in a browser.