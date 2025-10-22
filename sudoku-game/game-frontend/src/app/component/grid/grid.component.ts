import {Component, OnDestroy, OnInit} from '@angular/core';
import { GameServiceService} from "../../service/game-service.service";
import {Router} from "@angular/router";
import {PartialMatSelectBinder} from "interacto-angular";
import {SetValue} from "../../command/set-value";
import {PartialPointBinder, TreeUndoHistory} from "interacto";
import {Subscription} from "rxjs";

export type TileValue = number|undefined


@Component({
  selector: 'app-grid',
  templateUrl: './grid.component.html',
  styleUrls: ['./grid.component.css']
})


export class GridComponent implements OnInit,OnDestroy {

  public grid: TileValue[][] = [
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined],
    [undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined,undefined]
  ];
  public gridSubscription! : Subscription;

  constructor(public gameService: GameServiceService,public router:Router, public tree: TreeUndoHistory) {}





  ngOnInit(): void {
    if (this.gameService.currentGame?.grid) {
      this.gridSubscription = this.gameService.currentGame.valueObservable.subscribe((game) => {
        for (let j = 0; j < 9; j++) {
          for (let i = 0; i < 9; i++) {
            this.grid[i][j] = game[i][j].value;
          }
        }
      });
    } else {
      this.router.navigate(['/menu']);
    }
  }

  SetToString(set : Set<TileValue>) : string {
    let string = "";
    set.forEach((value) => string += value + " ");
    return string;
  }

  public setValue(binder: PartialMatSelectBinder, x: number, y: number) {
    binder.toProduce(i => new SetValue(this.gameService.currentGame!, x, y,i.change?.value))
      .bind();
  }

  public directSet(binder: PartialPointBinder, x: number, y: number) {
    binder
      .toProduce(() =>
        new SetValue(this.gameService.currentGame!, x, y,[...this.gameService.currentGame!.grid[x][y].suggestionMove][0]))
      .when(i => i.button === 2 && this.gameService.currentGame!.grid[x][y].suggestionMove.size > 0 && this.gameService.currentGame!.grid[x][y].value === undefined)
      .bind();
  }




  public ngOnDestroy(): void {
    if (this.gridSubscription) {
      this.gridSubscription.unsubscribe();
    }
    this.tree.clear();
    this.gameService.currentGame = undefined;
  }


}

