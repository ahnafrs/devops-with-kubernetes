# Log Output (GitOps with ArgoCD)

Managed via GitOps using ArgoCD (`argocd/application.yaml`) pointing to `log_output/kustomization.yaml`. Commits to `log_output/writer/**` or `log_output/reader/**` trigger `.github/workflows/log-output-gitops.yaml` to build/push images to Artifact Registry and commit the updated image tags back to `log_output/kustomization.yaml`, which ArgoCD automatically syncs to the `exercises` namespace.

## Register in ArgoCD
```bash
kubectl apply -n argocd -f argocd/application.yaml
kubectl get applications -n argocd
```