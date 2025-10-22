import { Injectable } from '@angular/core';
import {Score} from "../models/score";
import {Game} from "../models/game";
import {HttpClient} from "@angular/common/http";
import {lastValueFrom} from "rxjs";
import {Router} from "@angular/router";


export enum Difficulty { easy, medium, hard, veryhard, insane, inhuman  }
export type TileValue = number|undefined;


@Injectable({
  providedIn: 'root'
})
export class GameServiceService {
  currentGame : Game|undefined
  public ApiPath = "/api/v1/";
  constructor(public http: HttpClient,public router:Router) {
    this.currentGame = undefined
  }


  getNewRandomGrid(difficulty : Difficulty,sugg:boolean,name:string) : void {
    let difficultyString = Difficulty[difficulty];
    if (difficultyString === "veryhard") {
      difficultyString = "very-hard";
    }

    // lastValueFrom(this.http.get("/sudoku-provider/"+difficultyString, {responseType: 'text'})).then((data) => {
    //   console.log("/sudoku-provider/"+difficultyString);
    //   console.log(data);
    //   let grid1D:number[] = data.split("").map((x) => parseInt(x));
    //   let grid2D:TileValue[][] = new Array(9)
    //     .fill(undefined)
    //     .map((_, i) => new Array(9)
    //       .fill(undefined)
    //       .map((tile, j) => grid1D[i*9+j] === 0 ? undefined : grid1D[i*9+j]));
    //   this.currentGame = new Game(grid2D,difficulty,sugg,name,true);
    //   this.router.navigate(['/game']);
    // });

    new Promise<string>(resolve => {
      resolve("346120007085000000927504000002379005870050014603801000031006000708200000000000000");
    }).then((data) => {
      console.log("/sudoku-provider/"+difficultyString);
      console.log(data);
      let grid1D:number[] = data.split("").map((x) => Number.parseInt(x));
      let grid2D:TileValue[][] = new Array(9)
        .fill(undefined)
        .map((_, i) => new Array(9)
          .fill(undefined)
          .map((tile, j) => grid1D[i*9+j] === 0 ? undefined : grid1D[i*9+j]));
      this.currentGame = new Game(grid2D,difficulty,sugg,name,true);
      this.router.navigate(['/game']);
    });

  }

  getNewGrid(mapId:number,sugg:boolean,name:string) : void {
    lastValueFrom(this.http.get(this.ApiPath+"grids/"+mapId.toString(), {responseType: 'json'})).then((data) => {
      let jsondata = data as any;
      console.log(jsondata);
      let grid2D:TileValue[][] = new Array(9)
        .fill(undefined)
        .map((_, i) => new Array(9)
          .fill(undefined)
          .map((tile, j) => jsondata.tiles[i][j] === 0 ? undefined : jsondata.tiles[i][j]));
      let leaderboard:Score[] = jsondata.leaderboard;
      this.currentGame = new Game(grid2D,jsondata.difficulty,sugg,name,false,mapId,leaderboard);
      this.router.navigate(['/game']);
    })
  }
}





