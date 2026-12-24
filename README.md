# DevOps with Kubernetes 2026

- [1.1 Log Output](https://github.com/VedCloud/kubernetes-devops-course/tree/1.1/Log-Output) uses the historical app.
- [1.2 Todo project](https://github.com/VedCloud/kubernetes-devops-course/tree/1.2/first-deploy/todo)
- [1.3 Declarative Log Output](https://github.com/VedCloud/kubernetes-devops-course/tree/1.3/first-deploy/log-output)
- [1.4 Declarative Todo deployment](https://github.com/VedCloud/kubernetes-devops-course/tree/1.4/first-deploy/todo/manifests)
- [1.5 Todo HTTP endpoint](https://github.com/VedCloud/kubernetes-devops-course/tree/1.5/first-deploy/todo)
- [1.6 Todo NodePort](https://github.com/VedCloud/kubernetes-devops-course/tree/1.6/first-deploy/todo/manifests/nodeport)
- [1.7 Log Output Ingress](https://github.com/VedCloud/kubernetes-devops-course/tree/1.7/first-deploy/networking)
- [1.8 Todo Ingress](https://github.com/VedCloud/kubernetes-devops-course/tree/1.8/first-deploy/networking)
- [1.9 Ping-pong](https://github.com/VedCloud/kubernetes-devops-course/tree/1.9/first-deploy/ping-pong)

Run the following from the repository root with Docker, k3d, and kubectl available.

```sh
docker build -t todo:course-2026 first-deploy/todo
docker build -t log-output:course-2026 first-deploy/log-output
k3d cluster create course-2026
k3d image import todo:course-2026 log-output:course-2026 -c course-2026
kubectl --context k3d-course-2026 apply -f first-deploy/todo/manifests/
kubectl --context k3d-course-2026 apply -f first-deploy/log-output/manifests/
kubectl --context k3d-course-2026 logs deployment/todo
kubectl --context k3d-course-2026 logs -f deployment/log-output
```

For exercises 1.5 through 1.9, the [verification workflow](.github/workflows/verify-first-deploy.yml) shows how to expose the services and check all three endpoints. The NodePort manifest is applied separately before switching to Ingress.

OpenAI Codex contributed the adaptations for exercises 1.2 through 1.9 and their verification workflow.
