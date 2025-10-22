import { Component } from '@angular/core';
import { GameServiceService} from "./service/game-service.service";

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'sudoku-frontend';
  gameService : GameServiceService;

  constructor(gameService : GameServiceService) {
    this.gameService = gameService;
  }
}
