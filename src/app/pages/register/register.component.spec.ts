import { ComponentFixture, TestBed } from "@angular/core/testing";
import { RegisterComponent } from "./register.component";
import { UserService } from "../../core/service/user.service";
import { Router } from "@angular/router";
import { ReactiveFormsModule } from "@angular/forms";
import { of, throwError } from "rxjs";
import { Register } from "../../core/models/Register";
import { provideHttpClient } from "@angular/common/http";
import { provideHttpClientTesting } from "@angular/common/http/testing";

describe("RegisterComponent", () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let userService: jest.Mocked<UserService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    const userServiceMock = {
      register: jest.fn(),
    } as any;

    const routerMock = {
      navigate: jest.fn(),
    } as any;

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, ReactiveFormsModule],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: UserService, useValue: userServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    userService = TestBed.inject(UserService) as jest.Mocked<UserService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  describe("ngOnInit", () => {
    it("should initialize the register form with all fields", () => {
      fixture.detectChanges();

      expect(component.registerForm).toBeDefined();
      expect(component.registerForm.get("firstName")).toBeDefined();
      expect(component.registerForm.get("lastName")).toBeDefined();
      expect(component.registerForm.get("login")).toBeDefined();
      expect(component.registerForm.get("password")).toBeDefined();
    });

    it("should set all fields as required", () => {
      fixture.detectChanges();

      const firstNameControl = component.registerForm.get("firstName");
      const lastNameControl = component.registerForm.get("lastName");
      const loginControl = component.registerForm.get("login");
      const passwordControl = component.registerForm.get("password");

      expect(firstNameControl?.hasError("required")).toBe(true);
      expect(lastNameControl?.hasError("required")).toBe(true);
      expect(loginControl?.hasError("required")).toBe(true);
      expect(passwordControl?.hasError("required")).toBe(true);
    });

    it("should initialize all fields with empty values", () => {
      fixture.detectChanges();

      expect(component.registerForm.get("firstName")?.value).toBe("");
      expect(component.registerForm.get("lastName")?.value).toBe("");
      expect(component.registerForm.get("login")?.value).toBe("");
      expect(component.registerForm.get("password")?.value).toBe("");
    });
  });

  describe("form getter", () => {
    it("should return form controls", () => {
      fixture.detectChanges();

      const controls = component.form;

      expect(controls["firstName"]).toBe(
        component.registerForm.get("firstName"),
      );
      expect(controls["lastName"]).toBe(component.registerForm.get("lastName"));
      expect(controls["login"]).toBe(component.registerForm.get("login"));
      expect(controls["password"]).toBe(component.registerForm.get("password"));
    });
  });

  describe("form validation", () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it("should be invalid when empty", () => {
      expect(component.registerForm.valid).toBe(false);
    });

    it("should be invalid when firstName is missing", () => {
      component.registerForm.patchValue({
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      });

      expect(component.registerForm.valid).toBe(false);
      expect(
        component.registerForm.get("firstName")?.hasError("required"),
      ).toBe(true);
    });

    it("should be invalid when lastName is missing", () => {
      component.registerForm.patchValue({
        firstName: "John",
        login: "johndoe",
        password: "password123",
      });

      expect(component.registerForm.valid).toBe(false);
      expect(component.registerForm.get("lastName")?.hasError("required")).toBe(
        true,
      );
    });

    it("should be invalid when login is missing", () => {
      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        password: "password123",
      });

      expect(component.registerForm.valid).toBe(false);
      expect(component.registerForm.get("login")?.hasError("required")).toBe(
        true,
      );
    });

    it("should be invalid when password is missing", () => {
      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
      });

      expect(component.registerForm.valid).toBe(false);
      expect(component.registerForm.get("password")?.hasError("required")).toBe(
        true,
      );
    });

    it("should be valid when all fields are filled", () => {
      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      });

      expect(component.registerForm.valid).toBe(true);
    });
  });

  describe("onSubmit", () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it("should set submitted to true", () => {
      component.onSubmit();

      expect(component.submitted).toBe(true);
    });

    it("should not call userService.register when form is invalid", () => {
      component.onSubmit();

      expect(userService.register).not.toHaveBeenCalled();
    });

    it("should call userService.register with correct data when form is valid", () => {
      const mockResponse = {};
      userService.register.mockReturnValue(of(mockResponse));

      const registerData: Register = {
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      };

      component.registerForm.patchValue(registerData);
      component.onSubmit();

      expect(userService.register).toHaveBeenCalledWith(registerData);
    });

    it("should navigate to /login on successful registration", () => {
      const mockResponse = { success: true };
      userService.register.mockReturnValue(of(mockResponse));

      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      });

      component.onSubmit();

      expect(router.navigate).toHaveBeenCalledWith(["/login"]);
    });

    it("should handle error when registration fails", () => {
      const mockError = { error: "Registration failed" };
      userService.register.mockReturnValue(throwError(() => mockError));
      jest.spyOn(console, "error").mockImplementation();

      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      });

      component.onSubmit();

      expect(console.error).toHaveBeenCalledWith(mockError);
      expect(router.navigate).not.toHaveBeenCalled();
    });

    it("should log response on successful registration", () => {
      const mockResponse = { success: true, userId: 123 };
      userService.register.mockReturnValue(of(mockResponse));
      jest.spyOn(console, "log").mockImplementation();

      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      });

      component.onSubmit();

      expect(console.log).toHaveBeenCalledWith(mockResponse);
    });

    it("should return early if form is invalid", () => {
      component.registerForm.patchValue({
        firstName: "",
        lastName: "",
        login: "",
        password: "",
      });

      component.onSubmit();

      expect(component.submitted).toBe(true);
      expect(userService.register).not.toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  describe("onReset", () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it("should set submitted to false", () => {
      component.submitted = true;
      component.onReset();

      expect(component.submitted).toBe(false);
    });

    it("should reset the form", () => {
      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      });

      component.onReset();

      expect(component.registerForm.get("firstName")?.value).toBeNull();
      expect(component.registerForm.get("lastName")?.value).toBeNull();
      expect(component.registerForm.get("login")?.value).toBeNull();
      expect(component.registerForm.get("password")?.value).toBeNull();
    });

    it("should reset form validation state", () => {
      component.registerForm.patchValue({
        firstName: "John",
        lastName: "Doe",
        login: "johndoe",
        password: "password123",
      });
      component.registerForm.markAllAsTouched();

      component.onReset();

      expect(component.registerForm.get("firstName")?.touched).toBe(false);
      expect(component.registerForm.get("lastName")?.touched).toBe(false);
      expect(component.registerForm.get("login")?.touched).toBe(false);
      expect(component.registerForm.get("password")?.touched).toBe(false);
    });
  });

  describe("submitted flag", () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it("should initialize submitted as false", () => {
      expect(component.submitted).toBe(false);
    });

    it("should change submitted state through form lifecycle", () => {
      expect(component.submitted).toBe(false);

      component.onSubmit();
      expect(component.submitted).toBe(true);

      component.onReset();
      expect(component.submitted).toBe(false);
    });
  });
});
