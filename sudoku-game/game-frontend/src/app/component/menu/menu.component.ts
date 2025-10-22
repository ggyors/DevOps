import {Component, OnInit, ViewEncapsulation} from '@angular/core';
import {FormControl, FormGroupDirective, NgForm, Validators} from "@angular/forms";
import {ErrorStateMatcher} from "@angular/material/core";
import {Difficulty,GameServiceService} from "../../service/game-service.service";
import {Router} from "@angular/router";
import { DomSanitizer } from '@angular/platform-browser';
import { NgbCarouselConfig } from '@ng-bootstrap/ng-bootstrap';
import {HttpClient} from "@angular/common/http";


/** Error when invalid control is dirty, touched, or submitted. */
export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}


@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css'],
  encapsulation: ViewEncapsulation.None
})
export class MenuComponent implements OnInit {
  playerName = '';
  suggestionsFlip = false;
  maps:any = [];

  randomNames:string[];



  Difficulty = Difficulty;
  difficulties = Object.values(Difficulty).filter(value => typeof value === 'string');
  difficultySelect = Difficulty[Difficulty.easy];

  playerNameControl = new FormControl('', [Validators.required, Validators.maxLength(20), Validators.minLength(3), Validators.pattern('[a-zA-Z0-9_]*')]);
  matcher = new MyErrorStateMatcher()

  constructor(public gameService: GameServiceService, public router: Router,private _sanitizer: DomSanitizer,config: NgbCarouselConfig, public http: HttpClient) {
    config.interval = 3000;
    config.wrap = true;
    config.pauseOnHover = true;
    config.animation = true;

    this.randomNames =  [
      "Dark_Vador",
      "Padme_Amidala",
      "R2_D2",
      "C_3PO",
      "BB_8",
      "Obi_Wan_Kenobi",
      "Jar_Jar_Binks",
      "Yoda",
      "Dark_Maul",
      "Palpatine",
      "Jango_Fett",
      "Boba_Fett",
      "Dooku",
      "Luke_Skywalker",
      "Leia_Organa",
      "Han_Solo",
      "Chewbacca",
      "Jabba_Le_Hutt",
      "Kylo_Renn",
      "Grievous",
      "Qui_Gon_Jinn",
      "Dark_Maul",
      "Rey",
      "Dark_Bane",
      "Gial_Ackbar",
      "Armitage_Hux",
      "Maz_Kanata",
      "Ki_Adi_Mundi",
      "Plo_Koon",
      "Phasma",
      "Kylo_Ren",
      "Wilhuff_Tarkin",
      "Shmi_Skywalker",
      "Kit_Fisto",
      "L3_37",
      "K_2SO"
    ]
  }

  ngOnInit(): void {
    this.setMapCarousel();
    for (let i = 0; i < this.maps.length; i++) {
      this.maps[i] = {id:i,img:""}
    }

  }


  startNewRandomGame():void {
    if (this.playerNameControl.valid) {
      this.gameService.getNewRandomGrid(Difficulty[this.difficultySelect as unknown as keyof typeof Difficulty],this.suggestionsFlip, this.playerName);
    } else {
      if (this.playerNameControl.hasError('required')) {
        this.gameService.getNewRandomGrid(Difficulty[this.difficultySelect as unknown as keyof typeof Difficulty],this.suggestionsFlip, this.randomNames[Math.floor(Math.random() * this.randomNames.length)]);
      }
    }
  }

  startNewGame(mapId:number):void {
    if (this.playerNameControl.valid) {
      this.gameService.getNewGrid(mapId,this.suggestionsFlip, this.playerName);
    } else {
      if (this.playerNameControl.hasError('required')) {
        this.gameService.getNewGrid(mapId,this.suggestionsFlip, this.randomNames[Math.floor(Math.random() * this.randomNames.length)]);
      }
    }
  }

  setMapCarousel():void {
      this.http.get(this.gameService.ApiPath+'grids', {responseType: 'json'}).subscribe((data) => {
        this.maps = data;
        this.maps.forEach((map:any) => {
          map.image = this.base64ToImage(map.image);
        });
      });
    }

  base64ToImage(base64: string): any {
    return this._sanitizer.bypassSecurityTrustUrl('data:image/png;base64,' + base64);
  }

}
