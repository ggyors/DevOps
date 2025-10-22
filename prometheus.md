
Prometheus is a monitoring tool that collects time-series data.
This document details how to install it (and its associated UI Grafana) and how to compute custom metrics in the back-end.

# Installation

`microk8s.enable dashboard prometheus`


# Usage

K8s has a dashboard you can access this way:

`microk8s kubectl proxy &`

and go to

http://localhost:8001/api/v1/namespaces/kube-system/services/https:kubernetes-dashboard:/proxy/#/workloads?namespace=sudoku

to open the k8s dashboard. Will ask for the token:

`microk8s kubectl describe secret`


To open the Prometheus dashboard:

`microk8s kubectl port-forward -n monitoring service/prometheus-k8s --address 0.0.0.0 9090:9090 &`

to forward the port to access prometheus UI on

http://localhost:9090

and

`microk8s kubectl port-forward -n monitoring service/grafana --address 0.0.0.0 3000:3000 &`

to forward the port of Grafana to access the Grafana UI on

http://localhost:3000


(default creds: admin:admin)


# Tutorial for creating specific metrics

Works with Spring Boot back-end only.

https://fabianlee.org/2022/06/29/java-adding-custom-metrics-to-spring-boot-micrometer-prometheus-endpoint/
