import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home';
import { RulesComponent } from './components/rules/rules';
import { GuestbookComponent } from './components/guestbook/guestbook';
import { BasicsComponent } from './components/basics/basics';
import { SquadsComponent } from './components/squads/squads';
import { WaterfallComponent } from './components/waterfall/waterfall';
import { WantedBoss } from './components/wanted-boss/wanted-boss';
import { PresidentialBuffs } from './components/presidential-buffs/presidential-buffs';
import { Combat } from './components/combat/combat';
import { Pvp } from './components/pvp/pvp';
import { DecorationsTier } from './components/decorations-tier/decorations-tier';
import { ArmsRace } from './components/arms-race/arms-race';
import { ExclusiveWeapons } from './components/exclusive-weapons/exclusive-weapons';
import { MythicGearUpgrade } from './components/mythic-gear-upgrade/mythic-gear-upgrade';
import { VsDuel } from './components/vs-duel/vs-duel';
import { DesertStorm } from './components/desert-storm/desert-storm';
import { MarshalGuard } from './components/marshal-guard/marshal-guard';
import { Seasons } from './components/seasons/seasons';
import { Legal } from './components/legal/legal';
import { PlayerManager } from './components/player-manager/player-manager';
import { Memorial } from './components/memorial/memorial';
import { WallOfHonor } from './components/wall-of-honor/wall-of-honor';
import { Hero } from './components/hero/hero';
import { TankSquad } from './components/tank-squad/tank-squad';
import { AircraftSquad } from './components/aircraft-squad/aircraft-squad';
import { MissileSquad } from './components/missile-squad/missile-squad';
import { Alliance } from './components/alliance/alliance';
import { BountyHunter } from './components/bounty-hunter/bounty-hunter';
import { GlitteringMarket } from './components/glittering-market/glittering-market';
import { AmmoBonanza } from './components/ammo-bonanza/ammo-bonanza';
import { TotalMobilization } from './components/total-mobilization/total-mobilization';
import { PlayerMvp } from './components/player-mvp/player-mvp';
import { Train } from './components/train/train';
import { TrainHistory } from './components/train/train-history/train-history';
import { Feedback } from './components/feedback/feedback';
import { FeedbackDetail } from './components/feedback/feedback-detail/feedback-detail';
import { SeasonLeaderboard } from './components/season-leaderboard/season-leaderboard';
import { SeasonMap } from './components/season-map/season-map';
import { Login } from './shared/login/login';
import { allianceAuthGuard } from './guards/alliance-auth-guard';
import { R4Login } from './shared/r4-login/r4-login';
import { r4Guard } from './guards/r4-guard';
import { Member } from './components/r4/member/member';
import { Settings } from './components/r4/settings/settings';
import { TrainService } from './services/train';
import { TrainSettings } from './components/r4/train-settings/train-settings';
import { AllianceStructure } from './components/alliance-structure/alliance-structure';

export const routes: Routes = [
  { path: '', component: HomeComponent },

  { path: 'rules', component: RulesComponent },
  { path: 'guestbook', component: GuestbookComponent },
  { path: 'basics', component: BasicsComponent },
  { path: 'squads', component: SquadsComponent},
  { path: 'waterfall', component: WaterfallComponent },
  { path: 'wanted-boss', component: WantedBoss},
  { path: 'presidential-buff', component: PresidentialBuffs},
  { path: 'combat', component: Combat},
  {path: 'pvp', component: Pvp},
  { path: 'decoration-tier', component: DecorationsTier},
  {path: 'arms-race', component: ArmsRace},
  {path: 'exclusive-weapons', component: ExclusiveWeapons},
  {path: 'mythic-gear-upgrade', component: MythicGearUpgrade},

  { path: 'desert-storm', component: DesertStorm},
  {path: 'marshal-guard', component: MarshalGuard},
  {path: 'seasons', component: Seasons},
  {path: 'legal', component: Legal},
  {path: 'player-manager', component: PlayerManager},
  {path: 'memorial', component: Memorial},
  {path: 'wall-of-honor', component: WallOfHonor},
  {path: 'hero', component: Hero},
  {path: 'tank-squad', component: TankSquad},
  {path: 'aircraft-squad', component: AircraftSquad},
  {path: 'missile-squad', component: MissileSquad},

  {path: 'login', component: Login},
  {path: 'r4-login', component: R4Login},

  {path: 'alliance', component: Alliance, canActivate: [allianceAuthGuard]},
  {path: 'alliance-mvp', component: PlayerMvp, canActivate: [allianceAuthGuard]},
  {path: 'train-system', component: Train, canActivate: [allianceAuthGuard]},
  {path: 'train-history', component: TrainHistory, canActivate: [allianceAuthGuard]},
  {path: 'feedback', component: Feedback, canActivate: [allianceAuthGuard]},
  {path: 'feedback/:id', component: FeedbackDetail, canActivate: [allianceAuthGuard]},
  {path: 'vs-duel', component: VsDuel, canActivate: [allianceAuthGuard]},
  {path: 'season-leaderboard', component: SeasonLeaderboard, canActivate: [allianceAuthGuard]},
  {path: 'season-map', component: SeasonMap, canActivate: [allianceAuthGuard]},
  {path: 'alliance-structure', component: AllianceStructure, canActivate: [allianceAuthGuard]},

  {path: 'train-settings', component: TrainSettings, canActivate: [r4Guard]},
  {path: 'members', component: Member, canActivate: [r4Guard]},
  {path: 'settings', component: Settings, canActivate: [r4Guard]},

  {path: 'bounty-hunter', component: BountyHunter},
  {path: 'glittering-market', component: GlitteringMarket},
  {path: 'ammo-bonanza', component: AmmoBonanza},
  {path: 'total-mobilization', component: TotalMobilization},

   { path: '**', redirectTo: '' }
];
