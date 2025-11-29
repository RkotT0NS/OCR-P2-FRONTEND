import { ComponentFixture, TestBed } from "@angular/core/testing";
import { LoginComponent, LoginApiError } from "./login.component";
import { UserService } from "../../core/service/user.service";
import { Router } from "@angular/router";
import { ReactiveFormsModule } from "@angular/forms";
import { of, throwError } from "rxjs";
import { HttpErrorResponse } from "@angular/common/http";

describe("LoginComponent", () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let userService: jest.Mocked<UserService>;
  let router: jest.Mocked<Router>;

  beforeEach(async () => {
    const userServiceMock = {
      login: jest.fn(),
      register: jest.fn(),
      getUsers: jest.fn(),
      getUser: jest.fn(),
      getEditableUser: jest.fn(),
      saveEditableUser: jest.fn(),
      deleteEditableUser: jest.fn(),
      saveUser: jest.fn(),
      getCurrentUser: jest.fn(),
      deleteCurrentUser: jest.fn(),
    };

    const routerMock = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    }).compileComponents();

    userService = TestBed.inject(UserService) as jest.Mocked<UserService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe("Component Initialization", () => {
    it("should create the component", () => {
      expect(component).toBeTruthy();
    });

    it("should initialize the login form with empty values", () => {
      expect(component.loginForm).toBeDefined();
      expect(component.loginForm.get("login")?.value).toBe("");
      expect(component.loginForm.get("password")?.value).toBe("");
    });

    it("should initialize with isLoading as false", () => {
      expect(component.isLoading).toBe(false);
    });

    it("should initialize with submitted as false", () => {
      expect(component.submitted).toBe(false);
    });

    it("should initialize with no error message", () => {
      expect(component.errorMessage).toBeUndefined();
    });
  });

  describe("Form Validation", () => {
    it("should have login field with required validator", () => {
      const loginControl = component.loginForm.get("login");
      expect(loginControl?.hasError("required")).toBe(true);

      loginControl?.setValue("testuser");
      expect(loginControl?.hasError("required")).toBe(false);
    });

    it("should have password field with required validator", () => {
      const passwordControl = component.loginForm.get("password");
      expect(passwordControl?.hasError("required")).toBe(true);

      passwordControl?.setValue("password123");
      expect(passwordControl?.hasError("required")).toBe(false);
    });

    it("should be invalid when fields are empty", () => {
      expect(component.loginForm.valid).toBe(false);
    });

    it("should be valid when all required fields are filled", () => {
      component.loginForm.get("login")?.setValue("testuser");
      component.loginForm.get("password")?.setValue("password123");
      expect(component.loginForm.valid).toBe(true);
    });

    it("should provide access to form controls via form getter", () => {
      const controls = component.form;
      expect(controls["login"]).toBe(component.loginForm.get("login"));
      expect(controls["password"]).toBe(component.loginForm.get("password"));
    });
  });

  describe("onSubmit - Success", () => {
    beforeEach(() => {
      component.loginForm.get("login")?.setValue("testuser");
      component.loginForm.get("password")?.setValue("password123");
    });

    it("should set submitted to true when form is submitted", () => {
      userService.login.mockReturnValue(of("mock-token"));
      component.onSubmit();
      expect(component.submitted).toBe(true);
    });

    it("should set isLoading to true when submitting valid form", () => {
      userService.login.mockReturnValue(of("mock-token"));
      component.onSubmit();
      expect(component.isLoading).toBe(true);
    });

    it("should call userService.login with correct credentials", () => {
      userService.login.mockReturnValue(of("mock-token"));
      component.onSubmit();

      expect(userService.login).toHaveBeenCalledWith({
        login: "testuser",
        password: "password123",
      });
    });

    it("should store token in localStorage on successful login", () => {
      const mockToken =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.test";
      userService.login.mockReturnValue(of(mockToken));

      component.onSubmit();

      expect(localStorage.getItem("token")).toBe(mockToken);
    });

    it("should navigate to dashboard on successful login", () => {
      userService.login.mockReturnValue(of("mock-token"));
      component.onSubmit();

      expect(router.navigate).toHaveBeenCalledWith(["/dashboard"]);
    });
  });

  describe("onSubmit - Invalid Form", () => {
    it("should not call userService.login when form is invalid", () => {
      component.loginForm.get("login")?.setValue("");
      component.loginForm.get("password")?.setValue("");

      component.onSubmit();

      expect(userService.login).not.toHaveBeenCalled();
    });

    it("should set isLoading to false when form is invalid", () => {
      component.loginForm.get("login")?.setValue("");
      component.loginForm.get("password")?.setValue("");

      component.onSubmit();

      expect(component.isLoading).toBe(false);
    });

    it("should set submitted to true even when form is invalid", () => {
      component.loginForm.get("login")?.setValue("");
      component.loginForm.get("password")?.setValue("");

      component.onSubmit();

      expect(component.submitted).toBe(true);
    });
  });

  describe("onSubmit - Error Handling", () => {
    beforeEach(() => {
      component.loginForm.get("login")?.setValue("testuser");
      component.loginForm.get("password")?.setValue("password123");
    });

    it("should handle API error with valid JSON message", () => {
      const apiError: LoginApiError = {
        timestamp: "2024-01-01T00:00:00Z",
        details: "Invalid credentials",
        message: "Login failed",
      };
      const errorResponse = new HttpErrorResponse({
        error: JSON.stringify(apiError),
        status: 401,
        statusText: "Unauthorized",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(component.errorMessage).toBe("Login failed");
      expect(component.isLoading).toBe(false);
    });

    it("should handle API error with empty message", () => {
      const apiError: LoginApiError = {
        timestamp: "2024-01-01T00:00:00Z",
        details: "Invalid credentials",
        message: "",
      };
      const errorResponse = new HttpErrorResponse({
        error: JSON.stringify(apiError),
        status: 401,
        statusText: "Unauthorized",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(component.errorMessage).toBe("Missing error message.");
      expect(component.isLoading).toBe(false);
    });

    it("should handle API error with invalid JSON", () => {
      const errorResponse = new HttpErrorResponse({
        error: "Invalid JSON {",
        status: 400,
        statusText: "Bad Request",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(component.errorMessage).toBe("Failed to parse error message.");
      expect(component.isLoading).toBe(false);
    });

    it("should handle network errors (status 0)", () => {
      const errorResponse = new HttpErrorResponse({
        error: null,
        status: 0,
        statusText: "Unknown Error",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(component.errorMessage).toBe("Could not connect to the server.");
      expect(component.isLoading).toBe(false);
    });

    it("should handle 404 error", () => {
      const errorResponse = new HttpErrorResponse({
        error: {},
        status: 404,
        statusText: "Not Found",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(component.errorMessage).toBe("Error 404: Not Found");
      expect(component.isLoading).toBe(false);
    });

    it("should handle 500 internal server error", () => {
      const errorResponse = new HttpErrorResponse({
        error: {},
        status: 500,
        statusText: "Internal Server Error",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(component.errorMessage).toBe("Error 500: Internal Server Error");
      expect(component.isLoading).toBe(false);
    });

    it("should not navigate to dashboard on error", () => {
      const errorResponse = new HttpErrorResponse({
        error: "Error",
        status: 401,
        statusText: "Unauthorized",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(router.navigate).not.toHaveBeenCalled();
    });

    it("should not store token in localStorage on error", () => {
      const errorResponse = new HttpErrorResponse({
        error: "Error",
        status: 401,
        statusText: "Unauthorized",
      });

      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(localStorage.getItem("token")).toBeNull();
    });
  });

  describe("onReset", () => {
    it("should reset the form", () => {
      component.loginForm.get("login")?.setValue("testuser");
      component.loginForm.get("password")?.setValue("password123");

      component.onReset();

      expect(component.loginForm.get("login")?.value).toBeNull();
      expect(component.loginForm.get("password")?.value).toBeNull();
    });

    it("should set isLoading to false", () => {
      component.isLoading = true;
      component.onReset();

      expect(component.isLoading).toBe(false);
    });

    it("should set submitted to false", () => {
      component.submitted = true;
      component.onReset();

      expect(component.submitted).toBe(false);
    });

    it("should reset form validity", () => {
      component.loginForm.get("login")?.setValue("testuser");
      component.loginForm.get("password")?.setValue("password123");
      expect(component.loginForm.valid).toBe(true);

      component.onReset();

      expect(component.loginForm.valid).toBe(false);
    });
  });

  describe("Integration Scenarios", () => {
    it("should handle complete successful login flow", () => {
      // Start with empty form
      expect(component.loginForm.valid).toBe(false);
      expect(component.submitted).toBe(false);

      // Fill form
      component.loginForm.get("login")?.setValue("admin");
      component.loginForm.get("password")?.setValue("admin123");
      expect(component.loginForm.valid).toBe(true);

      // Submit
      userService.login.mockReturnValue(of("token-12345"));
      component.onSubmit();

      // Verify
      expect(component.submitted).toBe(true);
      expect(localStorage.getItem("token")).toBe("token-12345");
      expect(router.navigate).toHaveBeenCalledWith(["/dashboard"]);
    });

    it("should handle login failure and retry flow", () => {
      // First attempt - fails
      component.loginForm.get("login")?.setValue("wronguser");
      component.loginForm.get("password")?.setValue("wrongpass");

      const errorResponse = new HttpErrorResponse({
        error: JSON.stringify({
          message: "Invalid credentials",
          timestamp: "",
          details: "",
        }),
        status: 401,
        statusText: "Unauthorized",
      });
      userService.login.mockReturnValue(throwError(() => errorResponse));
      component.onSubmit();

      expect(component.errorMessage).toBe("Invalid credentials");
      expect(component.isLoading).toBe(false);
      expect(router.navigate).not.toHaveBeenCalled();

      // Reset form
      component.onReset();
      expect(component.submitted).toBe(false);
      expect(component.isLoading).toBe(false);

      // Second attempt - succeeds
      component.loginForm.get("login")?.setValue("correctuser");
      component.loginForm.get("password")?.setValue("correctpass");

      userService.login.mockReturnValue(of("valid-token"));
      component.onSubmit();

      expect(router.navigate).toHaveBeenCalledWith(["/dashboard"]);
      expect(localStorage.getItem("token")).toBe("valid-token");
    });
  });
});
