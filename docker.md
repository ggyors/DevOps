
# Launch your app using Docker only (without K8S)

This documentation implies that you build your docker images using the gitlab-ci.
If your are look for a tutorial on how to design and build docker images, look at this practical session:
https://gitlab.insa-rennes.fr/arnaud-blouin/qlog/-/blob/master/practicalSession-2.md


### Grab the docker images

`docker login gitlab.insa-rennes.fr:5050`

Note that at INSA Rennes, your login is not your INSA login but your gitlab login. Check your gitlab profile by clicking on the top right button.

Similarly, the password is a gitlab token you have to define (no your INSA password).


`docker pull gitlab.insa-rennes.fr:5050/youraccountorgroup/yourproject/game-back:latest`

`docker pull gitlab.insa-rennes.fr:5050/youraccountorgroup/yourproject/game-front:latest`

To get the address of your images, got into the *packages and registries* -> *Container registry* of your project, and copy the URL of the image (use the copy button located on the right of the image name).


### Isolate your docker instances into a dedicated network

`docker network create game-network`


### Instantiate the images

`docker run -it --name gameback-service -d -p 4444:4444 --network game-network game-back:latest`
`docker run -it --name gamefront-service -d -p 8080:8080 --network game-network game-front:latest`

### Cleaning

`docker stop gameback-service gamefront-service && docker rm gameback-service gamefront-service`


## Useful commands

List all the docker images stored on your machine:

`docker image ls -a`

List all the docker instances running (or stopped yet existing) on your machine:

`docker image ps -a`

If some instances have the status `exited` and you want to remove them:

`docker rm -f $(docker ps -a -f "status=exited" -q)`

