
# nginx

`nginx` is a Web server. You put HTML/JS/CSS files in it and it serves it (http/https) on given ports.
You can also use `nginx` as a reverse proxy: when from your front-end you want to send a REST query to your back, you can tell `nginx` to dispatch queries on specific adresses and ports.

**In the first step, I ask you to configure nginx as a reverse proxy.
In a next and optional step, nginx does not do that job: this is the role of k8s using that they call an `Ingress` (see the k8s.md doc for more info on Ingress).


## nginx as a reverse proxy

The command `ng build` compiles your front-end in the folder `dist`. At run time, an Angular app is composed of HTML, JS, and CSS files.

You will use `nginx` to serve your application (i.e. to serve the files contained in `dist`). nginx is a Web server.
You have to configure nginx: create a `nginx.conf` file in the folder of your front-end.
This file must contains something like this:

```nginx
upstream backend {
  server gameback-service:4444;
}

server {
  listen       8080;

  root   /usr/share/nginx/html;
  index  index.html;
  include /etc/nginx/mime.types;

  location /api {
    proxy_pass http://backend;
  }

  location / {
    try_files $uri /index.html;
  }
}
```

`gameback-service` **must** refers to either: the create docker network; the name of the k8s service of your front-end.
Check the ports.

Adapt `/api` to your needs. This corresponds to the reverse proxy: on REST queries starting with `/api` nginx will redirect the query to `backend`. Check the file `proxy.conf.json` (used in dev mode only) in your front-end to identify the correct URI pattern.


Then the docker file of your front-end must copy this configuration file (example to adapt):

```docker
FROM registry.gitlab.inria.fr/diverse/docker/docker-image/insa-nginx:latest

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY dist/game-frontend /usr/share/nginx/html

EXPOSE 8080
```


## nginx not as a reverse proxy (as a simple Web server)

In this version, your nginx configuration is much more simple: it does not contain any `location` and `upstream`.


