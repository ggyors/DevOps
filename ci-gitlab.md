# Installation du runner Gitlab pour l'intégration continue

Ce ficher décrit l'installaation d'un runner GitLab pour un projet que vous herbergeriez sur gitlab.insa-rennes.fr. 

## 1) Création du runner

Allez sur votre projet dans l'interface INSA puis dans le menu latéral cliquez sur "Settings" ==> "CI/CD" ==> "New project runner" comme sur l'image ci-dessous. 


![Gitlab interface](./ressources/images/runner_1.png "Image de l'interface Gitlab décrivant le chemin dans les menus")

## 2) Paramètrage du runner

Pour paramètrer le runner vous devez obligatoirement donner :
* un tag sur lequel le runner doit se déclencher
* **Cocher la case "Run untagged jobs"** sinon votre CI ne sera pas déclenchée en dehors de des commits mentionnant le ou les tags précédemment donné(s). 
* Cocher la case "Lock to current projects" sinon vous allez partager votre runners avec les autres projets
* Mettre "Maximum jobtime out" à 3600. Votre build s'arretera automatiquement au bout d'une heure s'il est en état bloquant.  
* Cliquez ensuite sur le bouton "Create runner"

**==> Ne fermez pas la page après avoir cliqué sur "Create runner"**

![Gitlab interface](./ressources/images/runner_2.png "Image de l'interface Gitlab décrivant le chemin dans les menus")


## 3) Création du container du runner sur boo.educ.insa

Vous avez créé votre runner, vous allez maintenant le déclarer sur la machine `boo.educ.insa` et créer le conteneur correspondant à votre runner. 
**Depuis une machine connectée en filaire au réseau de l'INSA, par exemple une des machines des salles de TP**, faite un 
```bash
ssh boo.educ.insa
```
Rentrez votre mot de passe INSA. L'interface va ensuite vous demander si vous souhaitez créer un container Gitlab Runner, répondez `y`.

L'interface vous demandera ensuite de rentrer un token. Prenez le token donné par l'interface de Gitlab qui s'appelle le runner authentication token. Copiez ce token dans le terminal puis faîtes "Entrer"

![Gitlab interface](./ressources/images/runner_3.png "Image de l'interface Gitlab décrivant le chemin dans les menus")


## 4) Succès de l'oparation (ou non)

Si votre runner est correctement enregistré, le terminal vous affiche `Runner registered successfully.` Vous devriez normalement avoir également un message dans l'interface de Gitlab "You've registered a new runner". Vous pourrez alors fermer le terminal et reprendre vos activités de développement avec Gitlab.

![Gitlab interface](./ressources/images/runner_4.png "Image de l'interface Gitlab décrivant le chemin dans les menus")
