import { renderHook, act } from "@testing-library/react";
import { useDevToolsDetector } from "../../hooks/useDevToolsDetector";

// --- Mocking the Worker API ---
// We need a reference to the latest worker instance to simulate its behavior.
let mockWorkerInstance: MockWorker | null = null;

class MockWorker {
  onmessage: ((event: { data: string }) => void) | null = null;
  postMessage: jest.Mock;
  terminate: jest.Mock;

  constructor() {
    this.postMessage = jest.fn();
    this.terminate = jest.fn();
    // Set the global instance to this new instance
    mockWorkerInstance = this;
  }
}

// Mock global browser APIs before each test
beforeAll(() => {
  // @ts-ignore
  global.Worker = MockWorker;
  // @ts-ignore
  global.URL.createObjectURL = jest.fn(() => "mock-worker-url");
  // @ts-ignore
  global.URL.revokeObjectURL = jest.fn();
});

// Use fake timers to control setTimeout and clearTimeout
beforeEach(() => {
  jest.useFakeTimers();
  // Clear any previous instance
  mockWorkerInstance = null;
});

afterEach(() => {
  // Restore real timers after each test
  jest.useRealTimers();
});

// --- The Tests ---

describe("useDevToolsDetector", () => {
  it("should return false and warn if Web Workers are not supported", () => {
    const consoleWarnSpy = jest
      .spyOn(console, "warn")
      .mockImplementation(() => {});

    // Temporarily disable the Worker mock
    // @ts-ignore
    delete global.Worker;

    const { result } = renderHook(() => useDevToolsDetector());

    expect(result.current).toBe(false);
    expect(consoleWarnSpy).toHaveBeenCalledWith(
      "Web Workers are not supported. DevTools detector cannot run."
    );

    // @ts-ignore
    global.Worker = MockWorker; // Restore for other tests
    consoleWarnSpy.mockRestore();
  });

  it("should return false when the worker responds in time (DevTools closed)", () => {
    const { result } = renderHook(() => useDevToolsDetector());

    // Initial state should be false
    expect(result.current).toBe(false);

    // Simulate the worker responding successfully to the 'ping'
    act(() => {
      // The hook's useEffect has set up the onmessage listener on our mock instance
      if (mockWorkerInstance && mockWorkerInstance.onmessage) {
        mockWorkerInstance.onmessage({ data: "pong" });
      }
    });

    // Fast-forward time to trigger the next check cycle, but the state should not have changed
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(result.current).toBe(false);
  });

  it("should return true when the worker does not respond in time (DevTools open)", () => {
    const { result } = renderHook(() => useDevToolsDetector());

    // Initial state
    expect(result.current).toBe(false);

    // Don't simulate a response. Instead, let the timer expire.
    // The state update from the timeout needs to be wrapped in act()
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    // The timeout should have fired, setting isDevToolsOpen to true
    expect(result.current).toBe(true);
  });

  it("should clean up and terminate the worker on unmount", () => {
    const { unmount } = renderHook(() => useDevToolsDetector());

    expect(mockWorkerInstance).not.toBeNull();
    const terminateSpy = mockWorkerInstance?.terminate;

    // Unmount the component, which should trigger the cleanup function in useEffect
    unmount();

    expect(terminateSpy).toHaveBeenCalledTimes(1);
    // @ts-ignore
    expect(global.URL.revokeObjectURL).toHaveBeenCalledWith("mock-worker-url");
  });

  it("should use custom ping-pong messages if provided", () => {
    const options = {
      pingMessage: "custom-ping",
      pongMessage: "custom-pong",
    };
    renderHook(() => useDevToolsDetector(options));

    expect(mockWorkerInstance).not.toBeNull();
    // The hook should have sent the custom ping
    expect(mockWorkerInstance?.postMessage).toHaveBeenCalledWith("custom-ping");

    act(() => {
      // We must simulate the custom pong to keep the state `false`
      if (mockWorkerInstance && mockWorkerInstance.onmessage) {
        mockWorkerInstance.onmessage({ data: "custom-pong" });
      }
    });
  });
});
