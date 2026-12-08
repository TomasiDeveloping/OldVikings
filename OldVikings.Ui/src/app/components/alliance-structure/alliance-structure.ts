import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { R4Role } from '../../services/r4-role';

interface ApiOfficer {
  id: string;
  roleName: string;
  playerName: string;
  imageUrl: string;
}

interface OfficerConfig {
  name: string;
  icon: string;
  roleKey: string;
  taskKeys: string[];
}

@Component({
  selector: 'app-alliance-structure',
  imports: [TranslatePipe],
  templateUrl: './alliance-structure.html',
  styleUrl: './alliance-structure.scss',
})
export class AllianceStructure implements OnInit {
  private r4RoleService = inject(R4Role);

  private roleConfigs: { [key: string]: { icon: string; roleKey: string; taskKeys: string[] } } = {
    'Supreme Commander': {
      icon: '/images/officers/Supreme.png',
      roleKey: 'AllianceStructure.Officers.SupremeCommander.Role',
      taskKeys: [
        'AllianceStructure.Officers.SupremeCommander.Desc1',
        'AllianceStructure.Officers.SupremeCommander.Desc2',
        'AllianceStructure.Officers.SupremeCommander.Desc3',
      ],
    },
    'Train & VS Chief': {
      icon: '/images/officers/Train.png',
      roleKey: 'AllianceStructure.Officers.TrainChief.Role',
      taskKeys: [
        'AllianceStructure.Officers.TrainChief.Desc1',
        'AllianceStructure.Officers.TrainChief.Desc2',
        'AllianceStructure.Officers.TrainChief.Desc3',
      ],
    },
    'Desert Storm Commander': {
      icon: '/images/officers/Desert.png',
      roleKey: 'AllianceStructure.Officers.DesertStorm.Role',
      taskKeys: [
        'AllianceStructure.Officers.DesertStorm.Desc1',
        'AllianceStructure.Officers.DesertStorm.Desc2',
        'AllianceStructure.Officers.DesertStorm.Desc3',
      ],
    },
    'Canyon Storm Commander': {
      icon: '/images/officers/Canyon.png',
      roleKey: 'AllianceStructure.Officers.CanyonStorm.Role',
      taskKeys: [
        'AllianceStructure.Officers.CanyonStorm.Desc1',
        'AllianceStructure.Officers.CanyonStorm.Desc2',
        'AllianceStructure.Officers.CanyonStorm.Desc3',
      ],
    },
    'War Theater Commander': {
      icon: '/images/officers/War.png',
      roleKey: 'AllianceStructure.Officers.WarTheater.Role',
      taskKeys: [
        'AllianceStructure.Officers.WarTheater.Desc1',
        'AllianceStructure.Officers.WarTheater.Desc2',
        'AllianceStructure.Officers.WarTheater.Desc3',
      ],
    },
    'Season Operations General': {
      icon: '/images/officers/Season.png',
      roleKey: 'AllianceStructure.Officers.SeasonOperations.Role',
      taskKeys: [
        'AllianceStructure.Officers.SeasonOperations.Desc1',
        'AllianceStructure.Officers.SeasonOperations.Desc2',
        'AllianceStructure.Officers.SeasonOperations.Desc3',
      ],
    },
    'Tactical Events Officer': {
      icon: '/images/officers/Tactical.png',
      roleKey: 'AllianceStructure.Officers.TacticalEvents.Role',
      taskKeys: [
        'AllianceStructure.Officers.TacticalEvents.Desc1',
        'AllianceStructure.Officers.TacticalEvents.Desc2',
        'AllianceStructure.Officers.TacticalEvents.Desc3',
      ],
    },
    'Special Ops Officer': {
      icon: '/images/officers/SpecialOps.png',
      roleKey: 'AllianceStructure.Officers.SpecialOps.Role',
      taskKeys: [
        'AllianceStructure.Officers.SpecialOps.Desc1',
        'AllianceStructure.Officers.SpecialOps.Desc2',
        'AllianceStructure.Officers.SpecialOps.Desc3',
      ],
    },
    'Master-at-Arms': {
      icon: '/images/officers/Master-at-Arms.png',
      roleKey: 'AllianceStructure.Officers.MasterAtArms.Role',
      taskKeys: [
        'AllianceStructure.Officers.MasterAtArms.Desc1',
        'AllianceStructure.Officers.MasterAtArms.Desc2',
        'AllianceStructure.Officers.MasterAtArms.Desc3',
      ],
    },
    'Recruitment Officer': {
      icon: '/images/officers/Recruitment.png',
      roleKey: 'AllianceStructure.Officers.Recruitment.Role',
      taskKeys: [
        'AllianceStructure.Officers.Recruitment.Desc1',
        'AllianceStructure.Officers.Recruitment.Desc2',
        'AllianceStructure.Officers.Recruitment.Desc3',
      ],
    },
    'Quartermaster General': {
      icon: '/images/officers/Quartermaster.png',
      roleKey: 'AllianceStructure.Officers.Quartermaster.Role',
      taskKeys: [
        'AllianceStructure.Officers.Quartermaster.Desc1',
        'AllianceStructure.Officers.Quartermaster.Desc2',
        'AllianceStructure.Officers.Quartermaster.Desc3',
      ],
    },
  };

  // Signals für State Management
  officers = signal<OfficerConfig[]>([]);
  isLoading = signal<boolean>(true);
  errorMessage = signal<string | null>(null);

// Computed Signal: Sucht den Marshal direkt anhand der Config-Rolle, unabhängig von der Array-Position
  marshal = computed(() => {
    return this.officers().find(o => o.roleKey === 'AllianceStructure.Officers.SupremeCommander.Role') || null;
  });

  // Computed Signal: Alle anderen Offiziere (schliesst den Marshal aus, damit er im Grid nicht doppelt auftaucht)
  otherOfficers = computed(() => {
    return this.officers().filter(o => o.roleKey !== 'AllianceStructure.Officers.SupremeCommander.Role');
  });

  ngOnInit() {
    this.fetchAllianceStructure();
  }

  fetchAllianceStructure() {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.r4RoleService.getR4Roles().subscribe({
      next: (data) => {
        const mapOfficers = data.map((item) => {
          const cleanRole = item.roleName ? item.roleName.trim() : '';
          const config = this.roleConfigs[cleanRole];

          return {
            name: item.playerName,
            icon: config.icon,
            roleKey: config.roleKey,
            taskKeys: config.taskKeys,
          };
        });
        this.officers.set(mapOfficers);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load alliance structure from API', err);
        this.errorMessage.set('AllianceStructure.Error.LoadFailed');
        this.isLoading.set(false);
      },
    });
  }
}
