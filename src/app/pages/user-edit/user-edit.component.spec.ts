import { ComponentFixture, TestBed } from "@angular/core/testing";
import { Router, ActivatedRoute, ParamMap } from "@angular/router";
import { of, throwError, BehaviorSubject } from "rxjs";
import { UserEditComponent } from "./user-edit.component";
import { provideHttpClient } from "@angular/common/http";
import { UserService } from "../../core/service/user.service";
import { CurrentUserDetails } from "../../core/models/CurrentUserDetails";
import * as jwtDecodeModule from "jwt-decode";

// Mock jwt-decode
jest.mock("jwt-decode");

function buildTestContext() {
  const mockFormData = new FormData();
  const mockForm = document.createElement("form");

  const mockEvent = {
    preventDefault: jest.fn(),
    target: mockForm,
  } as any;

  jest.spyOn(window, "FormData").mockImplementation(() => mockFormData);
  return {
    mockEvent,
    mockFormData,
    // mockForm,
  };
}
describe("UserEditComponent", () => {
  let component: UserEditComponent;
  let fixture: ComponentFixture<UserEditComponent>;
  let mockRouter: jest.Mocked<Router>;
  let mockActivatedRoute: any;
  let mockUserService: jest.Mocked<UserService>;
  let jwtDecodeSpy: jest.MockedFunction<typeof jwtDecodeModule.jwtDecode>;
  let paramMapSubject: BehaviorSubject<ParamMap>;

  const mockUserUuid = "user-uuid-456";
  const mockToken = "valid-jwt-token";
  const mockTokenPayload = {
    exp: Math.floor(Date.now() / 1000) + 3600, // expires in 1 hour
    sub: "user-uuid-123",
  };

  const mockUserDetails: CurrentUserDetails = {
    firstName: "Jane",
    lastName: "Smith",
    login: "janesmith",
    created_at: "2023-01-01T00:00:00Z",
    updated_at: "2023-06-01T00:00:00Z",
    isAdmin: false,
  };

  beforeEach(async () => {
    // Create param map observable
    paramMapSubject = new BehaviorSubject<ParamMap>({
      get: (key: string) => (key === "uuid" ? mockUserUuid : null),
      has: (key: string) => key === "uuid",
      getAll: () => [],
      keys: ["uuid"],
    });

    // Create mocks
    mockRouter = {
      navigate: jest.fn(),
    } as any;

    mockActivatedRoute = {
      snapshot: {
        params: { uuid: mockUserUuid },
      },
      paramMap: paramMapSubject.asObservable(),
    };

    mockUserService = {
      getEditableUser: jest.fn(),
      saveEditableUser: jest.fn(),
    } as any;

    jwtDecodeSpy = jwtDecodeModule.jwtDecode as jest.MockedFunction<
      typeof jwtDecodeModule.jwtDecode
    >;

    await TestBed.configureTestingModule({
      imports: [UserEditComponent],
      providers: [
        provideHttpClient(),
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
        { provide: UserService, useValue: mockUserService },
      ],
    }).compileComponents();

    // Setup localStorage mock
    Storage.prototype.getItem = jest.fn();
    Storage.prototype.setItem = jest.fn();
    Storage.prototype.removeItem = jest.fn();

    fixture = TestBed.createComponent(UserEditComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe("Component Initialization", () => {
    it("should create the component", () => {
      expect(component).toBeTruthy();
    });

    it("should extract uuid from route snapshot in constructor", () => {
      expect(component.userUuid).toBe(mockUserUuid);
    });

    it("should initialize all signals with default values", () => {
      expect(component.firstNameUpdate()).toBe(false);
      expect(component.firstNameValid()).toBe(false);
      expect(component.lastNameUpdate()).toBe(false);
      expect(component.lastNameValid()).toBe(false);
      expect(component.passwordUpdate()).toBe(false);
      expect(component.passwordValid()).toBe(false);
      expect(component.loginUpdate()).toBe(false);
      expect(component.loginValid()).toBe(false);
    });

    it("should initialize computed signals correctly", () => {
      expect(component.isUncommittedUpdateValid()).toBe(true);
      expect(component.hasUncommittedUpdate()).toBe(false);
      expect(component.isUpdatable()).toBe(false);
    });

    it("should initialize userEditionUnavailable as false", () => {
      expect(component.userEditionUnavailable).toBe(false);
    });
  });

  describe("ngOnInit", () => {
    it("should redirect to login when token is null", async () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(null);

      await component.ngOnInit();

      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(mockUserService.getEditableUser).not.toHaveBeenCalled();
    });

    it("should redirect to login when token is empty string", async () => {
      (localStorage.getItem as jest.Mock).mockReturnValue("");

      await component.ngOnInit();

      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(mockUserService.getEditableUser).not.toHaveBeenCalled();
    });

    it("should redirect to login with expired flag when token is expired", async () => {
      const expiredTokenPayload = {
        exp: Math.floor(Date.now() / 1000) - 3600, // expired 1 hour ago
        sub: "user-uuid-123",
      };
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(expiredTokenPayload as any);

      await component.ngOnInit();

      expect(localStorage.removeItem).toHaveBeenCalledWith("token");
      expect(mockRouter.navigate).toHaveBeenCalledWith([
        "/login?token-expired",
      ]);
      expect(mockUserService.getEditableUser).not.toHaveBeenCalled();
    });

    it("should load user details when token is valid", async () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockUserService.getEditableUser.mockReturnValue(of(mockUserDetails));

      await component.ngOnInit();

      expect(jwtDecodeSpy).toHaveBeenCalledWith(mockToken);
      expect(mockUserService.getEditableUser).toHaveBeenCalledWith(
        mockToken,
        mockUserUuid,
      );
      expect(component.userDetails).toEqual(mockUserDetails);
    });

    it("should handle error when loading user details fails", async () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockUserService.getEditableUser.mockReturnValue(
        throwError(() => new Error("Not found")),
      );

      await component.ngOnInit();

      expect(component.userEditionUnavailable).toBe(true);
      expect(component.userDetails).toBeUndefined();
    });

    it("should subscribe to route param changes", async () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockUserService.getEditableUser.mockReturnValue(of(mockUserDetails));

      await component.ngOnInit();

      // Change the param
      const newUuid = "new-uuid-789";
      const newMockUserDetails = { ...mockUserDetails, firstName: "John" };
      mockUserService.getEditableUser.mockReturnValue(of(newMockUserDetails));

      paramMapSubject.next({
        get: (key: string) => (key === "uuid" ? newUuid : null),
        has: (key: string) => key === "uuid",
        getAll: () => [],
        keys: ["uuid"],
      });

      expect(mockUserService.getEditableUser).toHaveBeenCalledWith(
        mockToken,
        newUuid,
      );
    });

    it("should handle unknown uuid from params", async () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockUserService.getEditableUser.mockReturnValue(of(mockUserDetails));

      paramMapSubject.next({
        get: () => null,
        has: () => false,
        getAll: () => [],
        keys: [],
      });

      await component.ngOnInit();

      expect(mockUserService.getEditableUser).toHaveBeenCalledWith(
        mockToken,
        "unknown",
      );
    });
  });

  describe("update method", () => {
    let mockEvent: SubmitEvent;
    let mockFormData: FormData;
    let mockForm: HTMLFormElement;

    beforeEach(() => {
      mockFormData = new FormData();
      mockForm = document.createElement("form");

      mockEvent = {
        preventDefault: jest.fn(),
        target: mockForm,
      } as any;

      jest.spyOn(window, "FormData").mockImplementation(() => mockFormData);
    });

    it("should prevent default form submission", () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(null);

      component.update(mockEvent);

      expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it("should redirect to login when token is null", () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(null);

      component.update(mockEvent);

      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(mockUserService.saveEditableUser).not.toHaveBeenCalled();
    });

    it("should redirect to login when token is empty", () => {
      (localStorage.getItem as jest.Mock).mockReturnValue("");

      component.update(mockEvent);

      expect(mockRouter.navigate).toHaveBeenCalledWith(["/login"]);
      expect(mockUserService.saveEditableUser).not.toHaveBeenCalled();
    });

    it("should redirect to login with expired flag when token is expired", () => {
      const expiredTokenPayload = {
        exp: Math.floor(Date.now() / 1000) - 3600,
        sub: "user-uuid-123",
      };
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(expiredTokenPayload as any);

      component.update(mockEvent);

      expect(localStorage.removeItem).toHaveBeenCalledWith("token");
      expect(mockRouter.navigate).toHaveBeenCalledWith([
        "/login?token-expired",
      ]);
      expect(mockUserService.saveEditableUser).not.toHaveBeenCalled();
    });
    // The two following tests ordering is needed to avoid remnant FormData values
    it("should handle partial form data", () => {
      const { mockEvent, mockFormData } = buildTestContext();
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockFormData.set("firstName", "Jane");
      mockFormData.set("login", "janesmith");
      // lastName and password not set
      mockUserService.saveEditableUser.mockReturnValue(of({} as any));
      component.userUuid = mockUserUuid;

      component.update(mockEvent);

      expect(mockUserService.saveEditableUser).toHaveBeenCalledWith(
        mockToken,
        mockUserUuid,
        {
          firstName: "Jane",
          lastName: undefined,
          login: "janesmith",
          password: undefined,
        },
      );
    });

    it("should extract form data and call saveEditableUser with all fields", () => {
      const { mockEvent, mockFormData } = buildTestContext();
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockFormData.set("firstName", "Jane");
      mockFormData.set("lastName", "Smith");
      mockFormData.set("login", "janesmith");
      mockFormData.set("password", "newpass123");
      mockUserService.saveEditableUser.mockReturnValue(of({} as any));
      component.userUuid = mockUserUuid;

      component.update(mockEvent);

      expect(mockUserService.saveEditableUser).toHaveBeenCalledWith(
        mockToken,
        mockUserUuid,
        {
          firstName: "Jane",
          lastName: "Smith",
          login: "janesmith",
          password: "newpass123",
        },
      );
    });
    // This form is especially designed to avoid unnecessary updates of unchanged data
    it.skip("should handle empty form data", () => {
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockUserService.saveEditableUser.mockReturnValue(of({} as any));
      component.userUuid = mockUserUuid;

      component.update(mockEvent);

      expect(mockUserService.saveEditableUser).toHaveBeenCalledWith(
        mockToken,
        mockUserUuid,
        {
          firstName: undefined,
          lastName: undefined,
          login: undefined,
          password: undefined,
        },
      );
    });
    // this test needs to be rewritten to match designed expectations
    it.skip("should display a disabled update button on successful update", () => {
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();
      (localStorage.getItem as jest.Mock).mockReturnValue(mockToken);
      jwtDecodeSpy.mockReturnValue(mockTokenPayload as any);
      mockUserService.saveEditableUser.mockReturnValue(of({} as any));
      component.userUuid = mockUserUuid;

      component.update(mockEvent);

      expect(consoleSpy).toHaveBeenCalledWith("it works !");
      consoleSpy.mockRestore();
    });
  });

  describe("Computed Signals", () => {
    describe("isUncommittedUpdateValid", () => {
      it("should return true when no updates are pending", () => {
        expect(component.isUncommittedUpdateValid()).toBe(true);
      });

      it("should return false when firstName is updated but invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(false);

        expect(component.isUncommittedUpdateValid()).toBe(false);
      });

      it("should return true when firstName is updated and valid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);

        expect(component.isUncommittedUpdateValid()).toBe(true);
      });

      it("should return false when any field is updated but invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(false);

        expect(component.isUncommittedUpdateValid()).toBe(false);
      });

      it("should return true when all updated fields are valid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(true);
        component.passwordUpdate.set(true);
        component.passwordValid.set(true);
        component.loginUpdate.set(true);
        component.loginValid.set(true);

        expect(component.isUncommittedUpdateValid()).toBe(true);
      });

      it("should return false when password is invalid", () => {
        component.passwordUpdate.set(true);
        component.passwordValid.set(false);

        expect(component.isUncommittedUpdateValid()).toBe(false);
      });

      it("should return false when login is invalid", () => {
        component.loginUpdate.set(true);
        component.loginValid.set(false);

        expect(component.isUncommittedUpdateValid()).toBe(false);
      });
    });

    describe("hasUncommittedUpdate", () => {
      it("should return false when no updates are pending", () => {
        expect(component.hasUncommittedUpdate()).toBe(false);
      });

      it("should return true when firstName has update", () => {
        component.firstNameUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });

      it("should return true when lastName has update", () => {
        component.lastNameUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });

      it("should return true when password has update", () => {
        component.passwordUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });

      it("should return true when login has update", () => {
        component.loginUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });

      it("should return true when multiple fields have updates", () => {
        component.firstNameUpdate.set(true);
        component.loginUpdate.set(true);
        component.passwordUpdate.set(true);

        expect(component.hasUncommittedUpdate()).toBe(true);
      });
    });

    describe("isUpdatable", () => {
      it("should return false when no updates are pending", () => {
        expect(component.isUpdatable()).toBe(false);
      });

      it("should return false when updates exist but are invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(false);

        expect(component.isUpdatable()).toBe(false);
      });

      it("should return true when updates exist and are valid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);

        expect(component.isUpdatable()).toBe(true);
      });

      it("should return true when multiple valid updates exist", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(true);

        expect(component.isUpdatable()).toBe(true);
      });

      it("should return false when some updates are invalid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(false);

        expect(component.isUpdatable()).toBe(false);
      });

      it("should return true when all fields are updated and valid", () => {
        component.firstNameUpdate.set(true);
        component.firstNameValid.set(true);
        component.lastNameUpdate.set(true);
        component.lastNameValid.set(true);
        component.passwordUpdate.set(true);
        component.passwordValid.set(true);
        component.loginUpdate.set(true);
        component.loginValid.set(true);

        expect(component.isUpdatable()).toBe(true);
      });
    });
  });

  describe("Signal State Management", () => {
    it("should update firstName signals independently", () => {
      component.firstNameUpdate.set(true);
      component.firstNameValid.set(true);

      expect(component.firstNameUpdate()).toBe(true);
      expect(component.firstNameValid()).toBe(true);
      expect(component.lastNameUpdate()).toBe(false);
      expect(component.lastNameValid()).toBe(false);
    });

    it("should update all signals independently", () => {
      component.firstNameUpdate.set(true);
      component.lastNameUpdate.set(true);
      component.passwordUpdate.set(true);
      component.loginUpdate.set(true);

      expect(component.firstNameUpdate()).toBe(true);
      expect(component.lastNameUpdate()).toBe(true);
      expect(component.passwordUpdate()).toBe(true);
      expect(component.loginUpdate()).toBe(true);
    });

    it("should update validity signals independently from update signals", () => {
      component.firstNameUpdate.set(true);
      component.firstNameValid.set(false);

      expect(component.firstNameUpdate()).toBe(true);
      expect(component.firstNameValid()).toBe(false);
    });

    it("should allow resetting signals", () => {
      component.firstNameUpdate.set(true);
      component.firstNameValid.set(true);
      component.lastNameUpdate.set(true);

      component.firstNameUpdate.set(false);
      component.firstNameValid.set(false);
      component.lastNameUpdate.set(false);

      expect(component.firstNameUpdate()).toBe(false);
      expect(component.firstNameValid()).toBe(false);
      expect(component.lastNameUpdate()).toBe(false);
    });
  });
});
