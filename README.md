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
- [1.10 Log reader and writer](https://github.com/VedCloud/kubernetes-devops-course/tree/1.10/first-deploy/log-output)
- [1.11 Shared persistent counter](https://github.com/VedCloud/kubernetes-devops-course/tree/1.11/first-deploy/storage)
- [1.12 Persistent image cache](https://github.com/VedCloud/kubernetes-devops-course/tree/1.12/first-deploy/todo)
- [1.13 Todo interface](https://github.com/VedCloud/kubernetes-devops-course/tree/1.13/first-deploy/todo)

Run the following from the repository root with Docker, k3d, and kubectl available.

```sh
docker build -t todo:course-2026 first-deploy/todo
docker build -t log-output:course-2026 first-deploy/log-output
docker build -t ping-pong:course-2026 first-deploy/ping-pong
k3d cluster create course-2026 -p '127.0.0.1:8080:80@loadbalancer'
k3d image import todo:course-2026 log-output:course-2026 ping-pong:course-2026 -c course-2026
kubectl --context k3d-course-2026 apply -f first-deploy/storage/
kubectl --context k3d-course-2026 apply -f first-deploy/todo/manifests/
kubectl --context k3d-course-2026 apply -f first-deploy/log-output/manifests/
kubectl --context k3d-course-2026 apply -f first-deploy/ping-pong/manifests/
kubectl --context k3d-course-2026 apply -f first-deploy/networking/
kubectl --context k3d-course-2026 logs deployment/todo
kubectl --context k3d-course-2026 logs -f deployment/log-output -c writer
```

For exercises 1.5 through 1.9, the [verification workflow](.github/workflows/verify-first-deploy.yml) shows how to expose the services and check all three endpoints. The NodePort manifest is applied separately before switching to Ingress.

The final Chapter 2 configuration serves the Todo UI at `http://localhost:8080/`, the counter at `/pingpong`, and the log status at `/log`. The shared host-path counter volume is for the single-node course cluster.

OpenAI Codex contributed the adaptations for exercises 1.2 through 1.13 and their verification workflow.

## More building blocks

- [2.1 HTTP counter connection](https://github.com/VedCloud/kubernetes-devops-course/tree/2.1/building-blocks/manifests)
- [2.2 Todo backend](https://github.com/VedCloud/kubernetes-devops-course/tree/2.2/building-blocks/todo-backend)
- [2.3 Exercises namespace](https://github.com/VedCloud/kubernetes-devops-course/tree/2.3/building-blocks/manifests)
- [2.4 Project namespace](https://github.com/VedCloud/kubernetes-devops-course/tree/2.4/building-blocks/manifests)
- [2.5 Log settings ConfigMap](https://github.com/VedCloud/kubernetes-devops-course/tree/2.5/building-blocks/manifests)
- [2.6 Project configuration](https://github.com/VedCloud/kubernetes-devops-course/tree/2.6/building-blocks/manifests)

Build the updated images for the three existing apps as above, plus the backend image.

```sh
docker build -t todo-backend:course-2026 building-blocks/todo-backend
k3d image import todo-backend:course-2026 -c course-2026
kubectl --context k3d-course-2026 apply -f building-blocks/manifests/namespaces.yaml
kubectl --context k3d-course-2026 apply -f building-blocks/manifests/exercises.yaml
kubectl --context k3d-course-2026 apply -f building-blocks/manifests/project.yaml
curl -H 'Host: chapter3.local' http://localhost:8080/log
curl -H 'Host: chapter3.local' http://localhost:8080/todos
```

OpenAI Codex contributed the Chapter 3 HTTP connection, Todo backend, namespaces, and configuration manifests.
