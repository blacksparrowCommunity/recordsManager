import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserScreen } from './user-screen';

describe('UserScreen', () => {
  let component: UserScreen;
  let fixture: ComponentFixture<UserScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserScreen]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserScreen);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
