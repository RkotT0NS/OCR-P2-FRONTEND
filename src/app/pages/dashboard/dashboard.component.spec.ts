import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Router } from "@angular/router";
import { DashboardComponent } from "./dashboard.component";
import { provideHttpClient } from "@angular/common/http";
import { UserService } from "../../core/service/user.service";
import { UserMockService } from "../../core/service/user-mock.service";
import { removeDecodedTokenValues } from "../../auth.guard";
describe("DashboardComponent", () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  // 1. Create a spy object for the Router
  // We only need to mock the 'navigate' method
  let routerSpy: Pick<Router, "navigate">;

  beforeEach(async () => {
    // 2. Create the spy with the 'navigate' method
    routerSpy = {
      navigate: jest.fn(),
    };
    // ensure we enters test case with a clean localStorage
    removeDecodedTokenValues();
    // routerSpy = jasmine.createSpyObj("Router", ["navigate"]);
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideHttpClient(),
        { provide: UserService, useValue: UserMockService },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    console.log("toto");
  });

  it.todo("display a dashboard page if a valid token exists in localStorage");
  it("redirect to the login page if no token exists in localStorage", () => {
    expect(component).toBeTruthy();
    // 4. Trigger ngOnInit() by running change detection
    fixture.detectChanges();

    // 5. Assert that the spy was called with the correct path
    expect(routerSpy.navigate).toHaveBeenCalledTimes(1);
    expect(routerSpy.navigate).toHaveBeenCalledWith(["/login"]);
  });
  it.todo(
    "redirect to the login page if the token in localStorage has expired and delete it",
  );
  it.only("redirect to the login page if the token in localStorage is invalid and delete it", () => {
    localStorage.setItem("token", "abcdefgh");
    expect(component).toBeTruthy();
    // 4. Trigger ngOnInit() by running change detection
    fixture.detectChanges();

    // 5. Assert that the spy was called with the correct path
    expect(routerSpy.navigate).toHaveBeenCalledTimes(1);
    expect(routerSpy.navigate).toHaveBeenCalledWith(["/login"]);
    expect(localStorage.getItem("token")).toBe(null);
  });
});
