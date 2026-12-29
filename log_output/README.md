# Log Output (GKE Gateway API + URLRewrite)

Shares `log-output-gateway` with `ping_pong`. The `HTTPRoute` rewrites `/pingpong` to `/` for `ping-pong-svc` and routes `/` to `log-output-svc`.

## Deploy to GKE
```bash
kubectl apply -f manifests/route.yaml
kubectl get gateway log-output-gateway -n exercises
```
Access `log_output` at `http://<GATEWAY-IP>/` and `ping_pong` at `http://<GATEWAY-IP>/pingpong`.