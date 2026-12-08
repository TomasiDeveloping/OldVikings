import { Component, computed, inject, signal } from '@angular/core';
import { NotificationService } from '../../../services/notification';
import { R4Role } from '../../../services/r4-role';
import { rxResource } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { R4RoleModel } from '../../../models/r4Role.model';
import { FormsModule } from '@angular/forms';

export interface RoleDefinition {
  title: string;
  description: string;
  imageUrl: string;
}

@Component({
  selector: 'app-member',
  imports: [FormsModule],
  templateUrl: './member.html',
  styleUrl: './member.scss',
})
export class Member {
  private notificationService = inject(NotificationService);
  private r4RoleService = inject(R4Role);


  readonly fixedRoleDefinitions: RoleDefinition[] = [
    {
      title: 'Supreme Commander',
      description: 'Responsible for leading the alliance\'s strategic decisions, managing external diplomatic relations, and overseeing internal member management.',
      imageUrl: '/images/officers/Supreme.png'
    },
    {
      title: 'Train & VS Chief',
      description: 'Responsible for publishing the weekly train schedule and VS duel status every Sunday while coordinating train conductors and VIP assignments on time.',
      imageUrl: '/images/officers/Train.png'
    },
    {
      title: 'Desert Storm Commander',
      description: 'Responsible for managing Monday team activations and player assignments for Desert Storm, publishing timely event announcements, and providing participants with advance tactical strategies.',
      imageUrl: '/images/officers/Desert.png'
    },
    {
      title: 'Canyon Storm Commander',
      description: 'Responsible for managing Saturday team activations and player assignments for Canyon Storm, publishing structured event announcements, and providing optimized tactical guidance for participants.',
      imageUrl:  '/images/officers/Canyon.png'
    },
    {
      title: 'War Theater Commander',
      description: 'Responsible for planning and coordinating major server warfare events like the Capitol War, ensuring event leadership attendance, and directing combat troop deployment while motivating member participation.',
      imageUrl: '/images/officers/War.png'
    },
    {
      title: 'Season Operations General',
      description: 'Responsible for planning and coordinating upcoming Season Wars, setting the alliance\'s tactical direction during active phases, and managing inter-alliance communications.',
      imageUrl: '/images/officers/Season.png'
    },
    {
      title: 'Tactical Events Officer',
      description: 'Responsible for scheduling and configuring regular Marshal and Zombie Siege events, publishing timely community announcements, and ensuring their smooth execution.',
      imageUrl: '/images/officers/Tactical.png'
    },
    {
      title: 'Special Ops Officer',
      description: 'Responsible for planning and managing special temporary events like Glacieradon and Sky Predator, explaining new mechanics in advance, and ensuring their timely and smooth execution.',
      imageUrl: '/images/officers/SpecialOps.png'
    },
    {
      title: 'Master-at-Arms',
      description: 'Responsible for overseeing monthly player registrations and troop strength logs, publishing timely reminders and announcements, and monitoring compliance to ensure military discipline.',
      imageUrl: '/images/officers/Master-at-Arms.png'
    },
    {
      title: 'Recruitment Officer',
      description: 'Responsible for actively recruiting and vetting new players, welcoming recruits with essential guidelines, and managing member departures in an orderly manner.',
      imageUrl: '/images/officers/Recruitment.png'
    },
    {
      title: 'Quartermaster General',
      description: 'Responsible for monitoring daily alliance donations and major event participation, and conducting friendly check-ins with inactive members.',
      imageUrl:  '/images/officers/Quartermaster.png'
    }
  ];


  rolesResource = rxResource({
    stream: () =>
      this.r4RoleService.getR4Roles().pipe(
        catchError((err) => {
          console.error('Failed to load R4 roles', err);
          this.notificationService.show('Failed to retrieve R4 roles from server.', 'error', 5000);
          return of([]);
        }),
      ),
  });

  roles = computed<R4RoleModel[]>(() => {
    const backendData = (this.rolesResource.value() as R4RoleModel[]) ?? [];

    return this.fixedRoleDefinitions.map((def, index) => {
      const existing = backendData.find(r => r.roleName.toLowerCase() === def.title.toLowerCase());
      return {
        id: existing?.id ?? `fixed-${index}`,
        roleName: def.title,
        playerName: existing?.playerName ?? '',
        imageUrl: def.imageUrl
      };
    });
  });

  isLoading = computed(() => this.rolesResource.isLoading());
  hasLoadError = computed(() => this.rolesResource.error() !== undefined);

  selectedRole = signal<R4RoleModel | null>(null);
  inputPlayerName = signal<string>('');
  isSaving = signal<boolean>(false);

  retryLoading() {
    this.rolesResource.reload();
  }

  getRoleDescription(roleName: string): string {
    const found = this.fixedRoleDefinitions.find(d => d.title.toLowerCase() === roleName.toLowerCase());
    return found?.description ?? 'Assigned R4 leadership portfolio.';
  }

  getRoleImageUrl(roleName: string): string {
    const found = this.fixedRoleDefinitions.find(d => d.title.toLowerCase() === roleName.toLowerCase());
    return found?.imageUrl ?? 'assets/icons/default.png';
  }

  openEditModal(role: R4RoleModel) {
    this.selectedRole.set(role);
    this.inputPlayerName.set(role.playerName);
  }

  closeModal() {
    this.selectedRole.set(null);
    this.inputPlayerName.set('');
  }

  saveAssignment() {
    const currentRole = this.selectedRole();
    if (!currentRole) return;

    const assignedPlayer = this.inputPlayerName().trim();
    this.isSaving.set(true);

    const payload: R4RoleModel = {
      id: currentRole.id,
      roleName: currentRole.roleName,
      playerName: assignedPlayer,
      imageUrl: currentRole.imageUrl,
    };

    this.r4RoleService.updateRole(payload).subscribe({
      next: () => {
        this.rolesResource.reload();
        this.isSaving.set(false);
        this.closeModal();
        this.notificationService.show(`Successfully updated "${currentRole.roleName}"`, 'success');
      },
      error: err => {
        console.error('Failed to update R4 role', err);
        this.isSaving.set(false);
        this.notificationService.show('Failed to save R4 assignment', 'error');
      }
    });
  }

}
