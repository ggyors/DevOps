import {ComponentFixture, TestBed} from '@angular/core/testing';
import {HttpClientTestingModule} from "@angular/common/http/testing";
import {TreeUndoHistory, TreeUndoHistoryImpl} from "interacto";

import {GridComponent} from './grid.component';
import {RouterTestingModule} from "@angular/router/testing";
import {MenuComponent} from "../menu/menu.component";
import {Difficulty, GameServiceService, TileValue} from "../../service/game-service.service";
import {Game} from "../../models/game";

import {GameComponent} from "../game/game.component";


describe('GridComponent', () => {
  let component: GridComponent;
  let tree: TreeUndoHistory;
  let fixture: ComponentFixture<GridComponent>;

  //let httpTestingController: HttpTestingController;
  let gameServiceSpy : jasmine.SpyObj<GameServiceService>;





  beforeEach(async () => {

    gameServiceSpy = jasmine.createSpyObj('GameServiceService', ['getNewRandomGrid']);

    gameServiceSpy.getNewRandomGrid.and.callFake((difficulty:Difficulty,sugg:boolean,name:string) => {
      let difficultyString = Difficulty[difficulty];
      if (difficultyString == "veryhard") {
        difficultyString = "very-hard";
      }

      let grid1D: number[] = "827649513001275894945183726000726139296318457713954268102007005079031602000002071".split("").map((x) => parseInt(x));
      let grid2D: TileValue[][] = new Array(9)
        .fill(undefined)
        .map((_, i) => new Array(9)
          .fill(undefined)
          .map((tile, j) => grid1D[i * 9 + j] === 0 ? undefined : grid1D[i * 9 + j]));
      gameServiceSpy.currentGame = new Game(grid2D, difficulty, sugg, name, true);
      component.router.navigate(['/game']);
    });

    tree = new TreeUndoHistoryImpl();
    await TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule,
        RouterTestingModule.withRoutes([{
          path: 'menu',component: MenuComponent
        },{
          path: 'game',component: GridComponent
        }]),
      ],
      providers: [
        {provide: TreeUndoHistory, useValue: tree},
        {provide: GameServiceService, useValue: gameServiceSpy}
      ],
      declarations: [ GridComponent, GameComponent ]
    })
    .compileComponents();

    //httpTestingController = TestBed.inject(HttpTestingController);


    fixture = TestBed.createComponent(GridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

  });

  afterEach(() => {
    fixture.destroy();
  });



  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it("should navigate to menu if no grid in game service", () => {

    component.ngOnInit();
    expect(component.router.url).toBe("/menu");
  });

  it("should subscribe to game service if there is a grid in game service", () => {
    gameServiceSpy.getNewRandomGrid(Difficulty.easy,false,"test");
    component.ngOnInit();


    expect(component.gridSubscription).toBeTruthy();
    expect(component.gridSubscription.closed).toBeFalse();
    expect(component.grid).toBeTruthy();
  });

  it("should unsubscribe and clear tree on destroy", () => {
    gameServiceSpy.getNewRandomGrid(Difficulty.easy,false,"test");
    component.ngOnInit();
    component.ngOnDestroy();

    expect(component.gridSubscription.closed).toBeTrue();
    expect(tree.root.children.length).toBe(0);
  });

});
