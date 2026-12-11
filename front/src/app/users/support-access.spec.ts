import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { ApiService } from '../services/api.service';
import { PermissionService } from '../services/permission.service';
import { UsersComponent } from './users.component';

describe('support shortcut', () => {
  function staff(role: string, mailbox: string | null) {
    TestBed.configureTestingModule({providers: [
      {provide: ApiService, useValue: {getUsers: () => of([]), getCurrentUser: () => ({role}),
        getPublicSupportContact: () => of({support_email: mailbox})}},
      {provide: PermissionService, useValue: {}},
      {provide: TranslateService, useValue: {instant: (s: string) => s}},
    ]});
    const page = TestBed.runInInjectionContext(() => new UsersComponent());
    page.ngOnInit();
    return page;
  }
  it('hides the action when there is no mailbox', () => {
    const page = staff('owner', null);
    expect(page.canManageSupportAccess()).toBeFalse();
    page.openSupportAccessModal();
    expect(page.showModal()).toBeFalse();
  });
  it('prefills only the explicitly configured mailbox', () => {
    const page = staff('admin', 'support@example.org');
    expect(page.canManageSupportAccess()).toBeTrue();
    page.openSupportAccessModal();
    expect(page.formEmail).toBe('support@example.org');
    expect(page.users()).toEqual([]);
  });
  it('does not enable access management for waiters', () => {
    expect(staff('waiter','support@example.org').canManageSupportAccess()).toBeFalse();
  });
});
