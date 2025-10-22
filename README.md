Elhaddioui Zakaria, Gyors Gabriel, Le Boulaire Erwan

# DevOps class at INSA Rennes, CS dep

A team is composed of three students.
Each team has to:
 - build a DevOps toolchain for the app

You have to select quality tools, test the front, package, release, deploy, and monitor the app as automatically as possible.

Several points are mandatory.

Following the DevOps steps:

## Code

Mandatory: 
 - Put your code of the project CPOO (front-end and back-end) of the last year (nevermind its quality, the goal is to build a devops toolchain not to improve the game) in a gitlab project you will put in the group `devops-2024`

## Test

### Back-end 

Mandatory:
- code convention (eg checkstyle) (already done I guess thanks to me)
- linters (eg spotbugs) (already done I guess thanks to me but you can activate new rules)
- code coverage (make the projet build fail if coverage < x %)

To do so, complete the Maven configuration file.

Optional:
- security analysis, eg OWASP (https://itnext.io/owasp-dependency-check-maven-vulnerabilities-java-898a9cf99f5e?gi=fa59c2ea799c)
- performance testing
- or any relevant idea

### Front-end 

Mandatory:
- system test (E2E testing) using Cypress https://www.cypress.io/
- code convention and linters (`eslint`, already installed must be customised, same thing in the angular.json file). You can add more eslint plugins such as https://github.com/sindresorhus/eslint-plugin-unicorn/ (see https://github.com/interacto/interacto-ts/blob/master/.eslintrc.json to understand how activating more eslint plugin that you need to install)
- code coverage (make the projet build fail if coverage < x %)
Optional:
- security analysis
- or any relevant idea


## Global security

Optional:
- Git leaks: https://stackoverflow.com/questions/58211902/gitleaks-in-gitlab-ci#58212417

## Build

Mandatory:
- A gitlab-ci file to specify how the back and the front are built (use the one of the previous year and customise it for docker, etc.)
- Launch a build on each commit thanks to gitlab-ci

To create your runner on the Gitlab platform, please follow this tutorial here: [ci-gitlab.md](ci-gitlab.md)

## Release

Mandatory:
- Write two dockerfiles to launch the back and the front as micro-services
- for the front-end, have an nginx configuration file (nginx = web server) that will be used as a reverse proxy (see the doc [nginx.md](nginx.md))
- Continuous delivery: on each build success, the docker images are put on the gitlab INSA Docker instance registry

Some help:

You need to modify the `.gitlab-ci.yml` to add tasks that will build the docker images and store then on your gitlab project.
Adapt the following tasks for your project:

```yaml
docker-back:
  image:
    name: gcr.io/kaniko-project/executor:v1.5.1-debug
    entrypoint: [""]
  stage: deploy
  rules:
    - changes:
      - "*.md"
      - "*.spec.ts"
      - "*/src/test/*"
      when: never
    - changes:
      - "game-backend/**/*"
      - ".gitlab-ci.yml"
      when: always
  dependencies:
    - build-back
  script:
    - mkdir -p /kaniko/.docker
    - echo "{\"auths\":{\"$CI_REGISTRY\":{\"username\":\"$CI_REGISTRY_USER\",\"password\":\"$CI_REGISTRY_PASSWORD\"}}}" > /kaniko/.docker/config.json
    - /kaniko/executor --context $CI_PROJECT_DIR/game-backend --dockerfile $CI_PROJECT_DIR/game-backend/Dockerfile --destination $CI_REGISTRY_IMAGE/game-back:latest


docker-front:
  image: gcr.io/kaniko-project/executor:v1.5.1-debug
  stage: deploy
  dependencies: 
    - build-front
  rules:
    - changes:
      - "*.md"
      - "*.spec.ts"
      - "*/src/test/*"
      when: never
    - changes:
      - "game-frontend/*"
      - ".gitlab-ci.yml"
      when: always
  script:
    - mkdir -p /kaniko/.docker
    - echo "{\"auths\":{\"$CI_REGISTRY\":{\"username\":\"$CI_REGISTRY_USER\",\"password\":\"$CI_REGISTRY_PASSWORD\"}}}" > /kaniko/.docker/config.json
    - /kaniko/executor --context $CI_PROJECT_DIR/game-frontend --dockerfile $CI_PROJECT_DIR/game-frontend/Dockerfile --destination $CI_REGISTRY_IMAGE/game-front:latest
```

- to make the java file executable you have to use the maven-jar and maven-assembly plugins.

Optional:
- Instead of an nginx server proxy, define a K8s Ingress https://kubernetes.io/docs/concepts/services-networking/ingress/ See the doc [k8s.md](k8s.md)

## Deploy

Mandatory:
- Continuous delivery: on each build success, the docker images are deployed on servers. This requires to write Kubernetes (or equivalent) configuration scripts

We can do that locally on your computer using Kubernetes (https://microk8s.io/, read the K8S doc I wrote: [k8s.md](k8s.md))


Optional:
- Authentification with https://www.keycloak.org/ (or something else) https://www.keycloak.org/getting-started/getting-started-docker
- continuous service: how not to lose context? This may require to modify the back.
- shadow deployment: https://stackoverflow.com/questions/14599016/shadow-deployment-for-test-in-production


## Operate

Optional: 
- Canary testing (have another version of your front and another docker image of it on gitlab + changes in the K8s script). This requires to have defined a K8s ingress (see [k8s.md](k8s.md))
- A/B deployment (related to canary)
- Add redundancy to deployed instances thanks to Kubernetes
- Chaos engineering: how to provoke failures to check whether the infa and the app are resilient to failures? (https://github.com/linki/chaoskube, https://github.com/chaos-mesh/chaos-mesh, https://github.com/litmuschaos/litmus, https://github.com/chaosblade-io/chaosblade, https://github.com/powerfulseal/powerfulseal)



## Monitor

Optional:
- Integrate Promotheus (or another similar monitoring tool) and Grafana (or another similar monitoring front-end tool)
- Log information within these tools: response time, log crashes, log front-end usages, etc. (http://www.mastertheboss.com/soa-cloud/quarkus/monitoring-quarkus-with-prometheus) 
- Use logged data to do A/B testing, ie compare several versions on similar inputs

Some other tools: logstash, eliasticsearch, kibana



