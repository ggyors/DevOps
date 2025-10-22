
You may have to adapt a little bit the following commands depending on your OS and how you install microk8s. 


# Kubernetes with Microk8s

Microk8s is a lightweight k8s implementation, developed by Canonical (Ubuntu, https://microk8s.io/).

We will use Microk8s to orchestrate your docker images: your write a deployment description file (e.g. `k8s-deployment.yml`) in the k8s format, and then you apply this deployment script in Microk8s that will deploy your app.

We will work locally for the moment (ie the docker instances are deployed locally, not on remote servers).



On Linux I installed microk8s using `snap`:

`sudo snap install microk8s --classic --channel=latest/stable`

(I installed version 1.25)


To remove and purge:

`sudo snap remove microk8s --purge`


**You must activate this add-on**:

`microk8s.enable dns`


**First check your installation is ok:**

`microk8s.kubectl get all --all-namespaces`

All the pods must be `Running` (coredns, etc). On errors, you can access the system log of these core pods, example:

`microk8s.kubectl -n kube-system logs pod/coredns-7f9c69c78c-6p8qp`


Start and stop microk8s:

`microk8s.start`

`microk8s.stop`


You can also run:

`sudo microk8s inspect`



**When you do not use Microk8s, I suggest you to stop it to avoid any conflict with other apps (I sometimes have issues with my VPN).**




# Deploying your application

A possible procedure for deploying your app is:
- login to gitlab `docker login gitlab.insa-rennes.fr:5050` first
- apply your k8s script: `microk8s.kubectl apply -f k8s-deployment.yml`
- create the secret.

Details:

Because your gitlab project is private, you have to give microk8s a 'secret', i.e. a kind of authorisation based on your logged-in credentials. The following command creates a secret called `secret-insa`. Be careful, you may have to change the path to `auth.json` (usually `${HOME}/.docker/config.json` on Linux) since mince is based on `podman` and not `docker`.

**Warning with Docker**: DOcker does not store the hashed password in the `config.json` file any more for security reasons.
For the project, we can add it manually:

`echo -n 'username:password' | base64`

and put the results in the config.json file:

```json
{
        "auths": {
                "your.docker.registry": {
                        "auth": "<your hash here>"
                }
        }
}
```


`microk8s.kubectl create secret generic secret-insa --from-file=.dockerconfigjson=${XDG_RUNTIME_DIR}/containers/auth.json --type=kubernetes.io/dockerconfigjson --namespace=game`

Note the option `--namespace`: secrets are accessible in their namespace only. If you put all your pods and services in a specific namespace (e.g. `game`), you must create the secret in this namespace. So, if your deployment script creates the namespace, you have to create the secret after the deployment.


Note that cleaning the k8s deployment (be careful not to change your deployment file between the deployment and the removal) will remove the namespace and thus the secret:


`microk8s.kubectl delete -f k8s-deployment.yml`



# Some useful microk8s commands

To list the running pods:

`microk8s.kubectl get pod --all-namespaces`

To list the running services:

`microk8s.kubectl get service --all-namespaces`

You can also use the option `-n` to specific a given namespace instead of using `--all-namespaces`.


To list all your secrets of a given namespace (here `game`):

`microk8s.kubectl -n game get secrets`

To list everything:

`microk8s.kubectl get all`


Then you can get the log of a given pod, for example:<br/>

`microk8s.kubectl -n game logs game-backend-7c9b5b594-d5dbw`

To get more information and log concerning a given pod:

`microk8s.kubectl -n game describe pod game-backend-7c9b5b594-d5dbw`


To show details of a given service (here `frontend-service`):

`microk8s.kubectl -n game get service game-frontend-service`


The previous command is useful to identify the port on which you can access your running application:

`http://localhost:<node port>`

where `<node port>` is the port to use (e.g. 32550). This port changes on each deployment.



You can also delete services, pods, etc. directly, for example:

`microk8s.kubectl -n game delete service frontend-service backend-service`

`microk8s.kubectl -n game delete deployment frontend backend`


List the docker images that Microk8s has:

`microk8s ctr images ls`

To remove a docker image from the Microk8s cache:

`microk8s ctr images rm gitlab.insa-rennes.fr:5050/arnaud-blouin/myproj/front:latest`


To see all the namespaces (https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/):

`microk8s.kubectl get namespace`




# How to write a deployment

You can write your deployment in a single file or in multiple ones. In this example I used a single `k8s-deployment.yml` file.
To write several elements (`Deployment` and `Service` for examples) in the same file, use the line separator `---`.

Example: 

```yml
apiVersion: apps/v1
kind: Deployment
...
---
apiVersion: v1
kind: Service
...
```

We will handle four concepts: `Namespace`, `Deployment` (`Pod`), `Service`, and `Ingress` (this last concept concerns an optional step of the project).

The following diagram depicts the relation between a service and pods.
A deployment details how to deply pods, i.e. instances of your docker images in our case. In our example, the deployment deploys three replicas of the same image.
But a client (i.e. an object that want to use these pods) do not directly uses these pods: pods can be stopped, movd, etc. so that the client accesses a **service** instead.
In OOP, the separation between interfaces and implementations (aka the bridge pattern) allows to replace implementations without changing the code that is based on their interfaces. This is the same goal here: a service is stable while pods are volatile. So clients access service that then uses its current pods.

```mermaid
flowchart TD
    C[Service Client] --> S[Service]
    S --> P1[Pod instance 1]
    S --> P2[Pod instance 2]
    S --> P3[Pod instance 3]
```


## k8s `Namespace`


The goal of a namespace is to isolate your pods, services, secrets, and Ingresses.
https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/

```yml
kind: Namespace
apiVersion: v1
metadata:
  name: game
  labels:
    name: game
```

You will then use the metadata `namespace: game` in all the pods, services, and ingresses of your deployment script to put them in this namespace.


## k8s `Deployment`

In our context, a k8s `Deployment` will pull a docker image to deploy it n-times on a given port.
An example with some documentation:
https://kubernetes.io/fr/docs/concepts/workloads/controllers/deployment/

An example to fill:

```yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: theLabelOfYourDeployment1
  namespace: game
spec:
  selector:
    matchLabels:
      app: theLabelOfYourDeployment1
  replicas: TheNumberOfReplicasYouWant
  template:
    metadata:
      labels:
        app: theLabelOfYourDeployment1
    spec:
      imagePullSecrets:
        - name: theNameOfYourSecret
      containers:
        - name: theNameOfYouDockerImage
          image: theURLToYourDockerRepoOfYourImage
          imagePullPolicy: Always
          ports:
            - containerPort: thePortonWhichYourImageWillBeDeployed
```

You can thus create two deployments: one for the docker image of your back-end; one for the docker image of your front-end. The replicas field refers to the number of pods the deployment will create. A pod is a k8s element that contains one or several container instances (eg docker instances).



## k8s service

A k8s service comes on the top of k8s pods deployed by a `Deployment`. It is a facade that 'clients' can access and that masks pods:
https://kubernetes.io/fr/docs/concepts/services-networking/service/

Here is a example to fill:

```yml
apiVersion: v1
kind: Service
metadata:
  name: theNameOfYourService
  namespace: game
spec:
  type: ClusterIP
  ports:
    - port: ThePortToListen
      targetPort: ThePortToTarget
  selector:
    app: theLabelOfYourDeployment1
```

Note the `selector` selects the pods to consider based on the key `app`, where `theLabelOfYourDeployment1` refers to our previous deployment. So this service is the network facade for the pods which key `app` is `theLabelOfYourDeployment1`. I use the same port for `ThePortToListen` and for `ThePortToTarget` (the one defined in your `Deployment`).

You should have two services: one for the pods of your back-end; one for the pods of your front-ends.
The service of your back-end should by a `ClusterIP` while the one of your front should be a `NodePort`:

https://stackoverflow.com/questions/41509439/whats-the-difference-between-clusterip-nodeport-and-loadbalancer-service-types

To run the front-end of your app, look at the `node port` of your front-end service by running for example:

`microk8s.kubectl describe service frontend-service`


## Nginx within k8s

Your front and back pods are not running together (not in the same `Deployment`). So the front must access your back through the network.

You can configure that easily in your `nginx.conf` file of your front-end:

```
upstream backend {
  server gameback-service:4444;
}

server {
  listen       8080;

  root   /usr/share/nginx/html;
  index  index.html;
  include /etc/nginx/mime.types;

  location / {
    try_files $uri /index.html;
  }

  location /api {
    proxy_pass http://backend;
  }
```

In this example, `gameback-service` refers to the k8s `Service` of the back-end and `4444` to the targeted port. 
Similarly `listen 8080` refers to the port used by your front-end service. Adapt to your needs.

Do not forget that Angular does not use nginx at development time. It is your docker instances of your front that are in fact nginx Web server and that thus use this configuration file.



## Ingress

https://kubernetes.io/docs/concepts/services-networking/ingress/


```mermaid
flowchart TD
    Client -- get https://foo.io --> I{Ingress}
    I --> M{Matching URI?}
    M -- /  --> F[Front-end]
    M -- /api/* --> B[Back-end service S1]
    M -- /stat/* --> S[Another serivce S2]
    F -- get /api/foo/1 --> I
```

This picture illustrates the goal of an ingress. K8S receives a query from a client.
The ingress treats it by working as a reverse proxy: to which K8s element this query is sent?
If the URI matches the regex `/stat/*` then the query is rerouted to the service *S2*.
If the URI matches the regex `api/*` the ingress reroutes it to the service *B1*.
Otherwise, on `/` the ingress sends the query to the front-end.

In this layout, the front-end and its web server nginx is not used as a reverse proxy. This is the goal of the K8S ingress on which we can configure various options.
This is normally the good practice to follow (compared to out initial version).

In the K8s deployment script, this required to move the front-end service from a `NodePort` (visible) to a `ClusterIP` (invisible, since the ingress will now captures the queries to dispatch them).

This also requires to modify the nginx.conf file to remove the reverse proxy.

**You must:**

`microk8s enable ingress`


An example of ingress:

```yml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: game-ingress
  annotations:
      # kubernetes.io/ingress.class: nginx # if k8s <1.19 I think
  namespace: game
spec:
  ingressClassName: public # 'public' for microk8s > 1.20 I think, for other tools 'nginx'
  defaultBackend:
    service:
      name: yourfrontendservice
      port:
        number: frontendservicePort
  rules:
  - host: localhost
  -  http:
      paths: # you define here your reverse proxy (replaces nginx one)
      - path: /api
        pathType: Prefix
        backend:
          service:
            name: yourBackEndService
            port:
              number: backEndServicePort
      - path: /
        pathType: Prefix
        backend:
          service:
            name: yourfrontendservice
            port:
              number: frontendservicePort
```

You can access your app (throught this ingress) at `127.0.0.1`


On my computer, this did not work directly. I had to change two things:
1. as explained in the previous code example, recent versions of microk8s requires `public` instead of `nginx` in the `ingressClassName`;
2. I had to modify the ingress controller template of microk8s to listen on port 80 (see https://github.com/kubernetes/ingress-nginx/issues/4799#issuecomment-560406420).
To do so, run `microk8s kubectl edit -n  ingress daemonset.apps/nginx-ingress-microk8s-controller`, and add the lines commented with `# ADD`:
```yml
spec: 
  template:
    spec: # ADD
      hostNetwork: true #ADD
```




**Some useful commands related to ingresses:**

To identify the running ingress controller pod:

`microk8s kubectl get pods --all-namespaces | grep ingress`

Then, to show its log:

`microk8s.kubectl -n ingress logs <ingree-pod-name-here>`

Other commands:

`microk8s kubectl describe ingresses -n game`

`microk8s kubectl -n ingress describe daemonset.apps/nginx-ingress-microk8s-controller`

`microk8s.kubectl get ingress --all-namespaces`


