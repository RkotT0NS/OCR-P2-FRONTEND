import { ComponentFixture, TestBed } from "@angular/core/testing";
import { signal } from "@angular/core";
import { FieldComponent, eventToSignal, eventToValue } from "./field.component";
import { ValidatorResult } from "../../../core/models/ValidatorResult";

describe("FieldComponent", () => {
  let component: FieldComponent;
  let fixture: ComponentFixture<FieldComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FieldComponent],
      imports: [],
    }).compileComponents();

    fixture = TestBed.createComponent(FieldComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeTruthy();
  });

  describe("Initialization", () => {
    it("should initialize with editView as false", () => {
      expect(component.editView).toBe(false);
    });

    it("should initialize with default signals", () => {
      expect(component.hasValidValue()).toBe(false);
      expect(component.hasEditedValue()).toBe(false);
    });

    it("should initialize with empty initialValue", () => {
      expect(component.initialValue).toBe("");
    });

    it("should initialize with null intro and outro", () => {
      expect(component.intro).toBeNull();
      expect(component.outro).toBeNull();
    });
  });

  describe("edit()", () => {
    it("should set editView to true", () => {
      component.editView = false;
      component.edit();
      expect(component.editView).toBe(true);
    });

    it("should prevent default when event is provided", () => {
      const mockEvent = {
        preventDefault: jest.fn(),
      } as unknown as MouseEvent;

      component.edit(mockEvent);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it("should not throw error when event is not provided", () => {
      expect(() => component.edit()).not.toThrow();
    });

    it("should call intro.pre before setting editView", () => {
      const preSpy = jest.fn();
      component.intro = { pre: preSpy };
      component.editView = false;

      component.edit();

      expect(preSpy).toHaveBeenCalledWith(false);
    });

    it("should call intro.post after setting editView", () => {
      const postSpy = jest.fn();
      component.intro = { post: postSpy };
      component.editView = false;

      component.edit();

      expect(postSpy).toHaveBeenCalledWith(true);
    });

    it("should call both intro.pre and intro.post in correct order", () => {
      const callOrder: string[] = [];
      component.intro = {
        pre: () => callOrder.push("pre"),
        post: () => callOrder.push("post"),
      };

      component.edit();

      expect(callOrder).toEqual(["pre", "post"]);
    });

    it("should not throw error when intro is null", () => {
      component.intro = null;
      expect(() => component.edit()).not.toThrow();
    });

    it("should not throw error when intro.pre is undefined", () => {
      component.intro = { post: jest.fn() };
      expect(() => component.edit()).not.toThrow();
    });

    it("should not throw error when intro.post is undefined", () => {
      component.intro = { pre: jest.fn() };
      expect(() => component.edit()).not.toThrow();
    });
  });

  describe("cancel()", () => {
    it("should set editView to false", () => {
      component.editView = true;
      component.cancel();
      expect(component.editView).toBe(false);
    });

    it("should prevent default when event is provided", () => {
      const mockEvent = {
        preventDefault: jest.fn(),
      } as unknown as MouseEvent;

      component.cancel(mockEvent);
      expect(mockEvent.preventDefault).toHaveBeenCalled();
    });

    it("should not throw error when event is not provided", () => {
      expect(() => component.cancel()).not.toThrow();
    });

    it("should call outro.pre before setting editView", () => {
      const preSpy = jest.fn();
      component.outro = { pre: preSpy };
      component.editView = true;

      component.cancel();

      expect(preSpy).toHaveBeenCalledWith(true);
    });

    it("should call outro.post after setting editView", () => {
      const postSpy = jest.fn();
      component.outro = { post: postSpy };
      component.editView = true;

      component.cancel();

      expect(postSpy).toHaveBeenCalledWith(false);
    });

    it("should call both outro.pre and outro.post in correct order", () => {
      const callOrder: string[] = [];
      component.outro = {
        pre: () => callOrder.push("pre"),
        post: () => callOrder.push("post"),
      };

      component.cancel();

      expect(callOrder).toEqual(["pre", "post"]);
    });

    it("should not throw error when outro is null", () => {
      component.outro = null;
      expect(() => component.cancel()).not.toThrow();
    });

    it("should not throw error when outro.pre is undefined", () => {
      component.outro = { post: jest.fn() };
      expect(() => component.cancel()).not.toThrow();
    });

    it("should not throw error when outro.post is undefined", () => {
      component.outro = { pre: jest.fn() };
      expect(() => component.cancel()).not.toThrow();
    });
  });

  describe("Input properties", () => {
    it("should accept custom hasValidValue signal", () => {
      const customSignal = signal(true);
      component.hasValidValue = customSignal;
      expect(component.hasValidValue()).toBe(true);
    });

    it("should accept custom hasEditedValue signal", () => {
      const customSignal = signal(true);
      component.hasEditedValue = customSignal;
      expect(component.hasEditedValue()).toBe(true);
    });

    it("should accept custom initialValue", () => {
      component.initialValue = "test value";
      expect(component.initialValue).toBe("test value");
    });
  });
});

describe("eventToSignal", () => {
  it("should return a function", () => {
    const validator = jest.fn();
    const validSignal = signal(false);
    const result = eventToSignal(validator, validSignal);
    expect(typeof result).toBe("function");
  });

  it("should update signal based on validator result when event is provided", () => {
    const validator = jest
      .fn()
      .mockReturnValue({ success: true } as ValidatorResult);
    const validSignal = signal(false);
    const valueChange = eventToSignal(validator, validSignal);

    const mockEvent = {
      target: { value: "test input" } as HTMLInputElement,
    } as InputEvent;

    valueChange(mockEvent);

    expect(validator).toHaveBeenCalledWith("test input");
    expect(validSignal()).toBe(true);
  });

  it("should set signal to false when validator returns failure", () => {
    const validator = jest
      .fn()
      .mockReturnValue({ success: false } as ValidatorResult);
    const validSignal = signal(true);
    const valueChange = eventToSignal(validator, validSignal);

    const mockEvent = {
      target: { value: "invalid input" } as HTMLInputElement,
    } as InputEvent;

    valueChange(mockEvent);

    expect(validator).toHaveBeenCalledWith("invalid input");
    expect(validSignal()).toBe(false);
  });

  it("should not update signal when event is undefined", () => {
    const validator = jest.fn();
    const validSignal = signal(false);
    const valueChange = eventToSignal(validator, validSignal);

    valueChange(undefined);

    expect(validator).not.toHaveBeenCalled();
    expect(validSignal()).toBe(false);
  });

  it("should handle Event type", () => {
    const validator = jest
      .fn()
      .mockReturnValue({ success: true } as ValidatorResult);
    const validSignal = signal(false);
    const valueChange = eventToSignal(validator, validSignal);

    const mockEvent = {
      target: { value: "test" } as HTMLInputElement,
    } as Event;

    valueChange(mockEvent);

    expect(validator).toHaveBeenCalledWith("test");
    expect(validSignal()).toBe(true);
  });
});

describe("eventToValue", () => {
  it("should return a function", () => {
    const valueMapping = {};
    const result = eventToValue(valueMapping);
    expect(typeof result).toBe("function");
  });

  it("should update mapped signal when event is provided", () => {
    const testSignal = signal("");
    const valueMapping = { testInput: testSignal };
    const valueChange = eventToValue(valueMapping);

    const mockEvent = {
      target: {
        name: "testInput",
        value: "new value",
      } as HTMLInputElement,
    } as InputEvent;

    valueChange(mockEvent);

    expect(testSignal()).toBe("new value");
  });

  it("should handle multiple mapped signals", () => {
    const firstSignal = signal("");
    const secondSignal = signal("");
    const valueMapping = {
      first: firstSignal,
      second: secondSignal,
    };
    const valueChange = eventToValue(valueMapping);

    const mockEvent1 = {
      target: { name: "first", value: "value1" } as HTMLInputElement,
    } as InputEvent;

    const mockEvent2 = {
      target: { name: "second", value: "value2" } as HTMLInputElement,
    } as InputEvent;

    valueChange(mockEvent1);
    valueChange(mockEvent2);

    expect(firstSignal()).toBe("value1");
    expect(secondSignal()).toBe("value2");
  });

  it("should log error when signal is not mapped", () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    const valueMapping = {};
    const valueChange = eventToValue(valueMapping);

    const mockEvent = {
      target: {
        name: "unmappedInput",
        value: "test",
      } as HTMLInputElement,
    } as InputEvent;

    valueChange(mockEvent);

    expect(consoleErrorSpy).toHaveBeenCalledWith("unmappedInput is not mapped");
    consoleErrorSpy.mockRestore();
  });

  it("should log error when mapped value does not have set function", () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    const valueMapping = { testInput: {} as any };
    const valueChange = eventToValue(valueMapping);

    const mockEvent = {
      target: {
        name: "testInput",
        value: "test",
      } as HTMLInputElement,
    } as InputEvent;

    valueChange(mockEvent);

    expect(consoleErrorSpy).toHaveBeenCalledWith("testInput is not mapped");
    consoleErrorSpy.mockRestore();
  });

  it("should not update signal when event is undefined", () => {
    const testSignal = signal("initial");
    const valueMapping = { testInput: testSignal };
    const valueChange = eventToValue(valueMapping);

    valueChange(undefined);

    expect(testSignal()).toBe("initial");
  });

  it("should handle Event type", () => {
    const testSignal = signal("");
    const valueMapping = { testInput: testSignal };
    const valueChange = eventToValue(valueMapping);

    const mockEvent = {
      target: {
        name: "testInput",
        value: "from event",
      } as HTMLInputElement,
    } as Event;

    valueChange(mockEvent);

    expect(testSignal()).toBe("from event");
  });
});
