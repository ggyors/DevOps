import {NgModule, Provider} from "@angular/core";
import {BrowserModule} from "@angular/platform-browser";

import {AppRoutingModule} from "./app-routing.module";
import {AppComponent} from "./app.component";
import {HttpClientModule} from "@angular/common/http";
import {MatSelectModule} from "@angular/material/select";
import {BrowserAnimationsModule} from "@angular/platform-browser/animations";
import {MatInputModule} from "@angular/material/input";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatButtonModule} from "@angular/material/button";
import {MatIconModule} from "@angular/material/icon";
import {MatListModule} from "@angular/material/list";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MatCheckboxModule} from "@angular/material/checkbox";
import {RouterModule} from "@angular/router";
import {
  AngularBindings,
  bindingsTreeUndoHistoryFactory,
  InteractoModule,
  undoHistoryFactory
} from "interacto-angular";
import { GridComponent } from './component/grid/grid.component';
import { MenuComponent } from './component/menu/menu.component';
import { GameComponent } from './component/game/game.component';
import {MatButtonToggleModule} from "@angular/material/button-toggle";
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {Bindings, TreeUndoHistory} from "interacto";

@NgModule({
  declarations: [
    AppComponent,
    GridComponent,
    MenuComponent,
    GameComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    InteractoModule,
    MatSelectModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    BrowserAnimationsModule,
    MatIconModule,
    MatListModule,
    FormsModule,
    MatCheckboxModule,
    RouterModule,
    ReactiveFormsModule,
    MatButtonToggleModule,
    NgbModule,
  ],
  providers: [interactoTreeUndoProviders(true)],
  bootstrap: [AppComponent]
})
export class AppModule {}

export function interactoTreeUndoProviders(keepHistoryTraces = false): Provider[] {
  return [
    {provide: AngularBindings, useFactory: () => bindingsTreeUndoHistoryFactory(keepHistoryTraces)},
    {provide: Bindings, useExisting: AngularBindings},
    {provide: TreeUndoHistory, useFactory: undoHistoryFactory, deps: [AngularBindings]}
  ];
}
