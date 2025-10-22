FROM openjdk:17
COPY /target/game-backend-0.0.1.jar /
COPY /back_storage_demo /back_storage_demo
EXPOSE 4445
ENTRYPOINT ["java", "-jar", "game-backend-0.0.1.jar"]