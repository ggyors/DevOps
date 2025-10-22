import {Component, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {Router} from "@angular/router";
import {GameServiceService} from "../../service/game-service.service";
import {NgbModal, NgbOffcanvas} from '@ng-bootstrap/ng-bootstrap';
import {ErrorStateMatcher} from "@angular/material/core";
import {FormControl, FormGroupDirective, NgForm, Validators} from "@angular/forms";
import {lastValueFrom, Subscription} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {UndoableSnapshot} from "interacto";
import {SetValue} from "../../command/set-value";


/** Error when invalid control is dirty, touched, or submitted. */
export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  selector: 'app-game',
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.css']
})
export class GameComponent implements OnInit {
  @ViewChild('contentModal') modal: any;

  public sub : Subscription | undefined;

  constructor(public router: Router, public gameService: GameServiceService, private offcanvasService: NgbOffcanvas, private modalService: NgbModal, private http: HttpClient) {}

  playerNameControl = new FormControl('', [Validators.required, Validators.maxLength(20), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9_]*')]);
  matcher = new MyErrorStateMatcher();

  ngOnInit(): void {
    this.sub = this.gameService.currentGame?.isValidO.subscribe((value) => {
      if (value) {
        this.open(this.modal);

        if (this.gameService.currentGame?.isNewGame) {
          let gridNumbers: Array<Array<number>> = [[], [], [], [], [], [], [], [], []];
          for (let j = 0; j < 9; j++) {
            for (let i = 0; i < 9; i++) {
              if (this.gameService.currentGame!.grid[i][j].locked && this.gameService.currentGame!.grid[i][j].value !== undefined) {
                gridNumbers[i][j] = this.gameService.currentGame!.grid[i][j].value!;
              } else {
                gridNumbers[i][j] = 0;
              }
            }
          }
          const jsonGame = {"tiles": gridNumbers, "image": this.getPreview().src.split(',')[1]};
          lastValueFrom(this.http.post(this.gameService.ApiPath + 'saveGrid', jsonGame)).then((id) => {
            if (!this.gameService.currentGame?.getHintEnabled()) {
              this.http.post(this.gameService.ApiPath + 'submitScore?id=' + id.toString(), {
                playerName: this.gameService.currentGame?.getCurrentName(),
                score: this.gameService.currentGame?.getCurrentScore()
              })
            }
          });
        } else {
          if (!this.gameService.currentGame?.getHintEnabled()) {
            this.http.post(this.gameService.ApiPath + 'submitScore?id=' + this.gameService.currentGame?.id, {
              playerName: this.gameService.currentGame?.getCurrentName(),
              score: this.gameService.currentGame?.getCurrentScore()
            })
          }
        }
        this.gameService.currentGame!.isValidB = false;
      }
    });
  }

  ngOndestroy(): void {
    this.sub?.unsubscribe();
  }

  openEnd(content: TemplateRef<any>) {
    this.offcanvasService.open(content, {position: 'end', backdropClass: 'bg-info'});
  }

  open(content: TemplateRef<any>) {
    this.modalService.open(content, {ariaLabelledBy: 'modal-basic-title'});
  }

  getPreview(): HTMLImageElement {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    const tileSize = 512/9;
    canvas.width = 512;
    canvas.height = 512;
    ctx.font = '40px Bodo';
    ctx.fillStyle = 'black';
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 9; i++) {
        if (this.gameService.currentGame!.grid[i][j].locked && this.gameService.currentGame!.grid[i][j].value !== undefined) {
          ctx.fillText(this.gameService.currentGame!.grid[i][j].value!.toString(), i * tileSize+tileSize*0.32, j * tileSize+tileSize*0.7);
        }}
    }
    let lineWidth = 1;
    for (let i = 0; i <= 9; i++) {
      ctx.beginPath();
      if (i % 3 === 0) {
        lineWidth = 3;
      } else {
        lineWidth = 1;
      }
      ctx.lineWidth = lineWidth;
      ctx.moveTo(i * tileSize, 0);
      ctx.lineTo(i * tileSize, canvas.height);
      ctx.moveTo(0, i * tileSize);
      ctx.lineTo(canvas.width, i * tileSize);
      ctx.stroke()
    }
  ctx.stroke(); // Draw the content
  const imgCache = new Image();
  imgCache.src = canvas.toDataURL("image/png");
  return imgCache;
  }

  public rootRenderer(): UndoableSnapshot {
    if (this.gameService.currentGame) {
      return SetValue.getSnapshot(this.gameService.currentGame);
    } else {
      return undefined;
    }
  }
}
