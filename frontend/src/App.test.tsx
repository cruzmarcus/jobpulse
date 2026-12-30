import { create } from "@bufbuild/protobuf";
import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { Code, ConnectError, createRouterTransport } from "@connectrpc/connect";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import {
  CheckResponseSchema,
  HealthService,
  ServingStatus,
} from "./gen/jobpulse/v1/health_pb";

describe("App HealthService connectivity", () => {
  it("displays a loading indicator while HealthService.Check is pending", () => {
    const pendingTransport = createRouterTransport(({ service }) => {
      service(HealthService, {
        check: () => new Promise(() => {}),
      });
    });

    render(<App transport={pendingTransport} />);

    expect(screen.getByText(/checking api/i)).toBeInTheDocument();
  });

  it("displays live serving status when HealthService.Check succeeds", async () => {
    const healthyTransport = createRouterTransport(({ service }) => {
      service(HealthService, {
        check: () =>
          create(CheckResponseSchema, {
            status: ServingStatus.SERVING,
            service: "jobpulse-api",
            timestamp: timestampFromDate(new Date("2026-12-30T20:00:00Z")),
          }),
      });
    });

    render(<App transport={healthyTransport} />);

    expect(await screen.findByText(/connected/i)).toBeInTheDocument();
    expect(screen.getByText("jobpulse-api")).toBeInTheDocument();
  });

  it("displays an unavailable state when HealthService.Check fails", async () => {
    const failingTransport = createRouterTransport(({ service }) => {
      service(HealthService, {
        check: () => {
          throw new ConnectError("backend unreachable", Code.Unavailable);
        },
      });
    });

    render(<App transport={failingTransport} />);

    expect(await screen.findByText(/api unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/backend unreachable/i)).toBeInTheDocument();
  });

  it("displays an unavailable state when HealthService returns NOT_SERVING", async () => {
    const notServingTransport = createRouterTransport(({ service }) => {
      service(HealthService, {
        check: () =>
          create(CheckResponseSchema, {
            status: ServingStatus.NOT_SERVING,
            service: "jobpulse-api",
            timestamp: timestampFromDate(new Date("2026-12-30T20:00:00Z")),
          }),
      });
    });

    render(<App transport={notServingTransport} />);

    expect(await screen.findByText(/api unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/not_serving/i)).toBeInTheDocument();
  });

  it("surfaces failure when Recheck fails after an earlier healthy response", async () => {
    let calls = 0;
    const flakyTransport = createRouterTransport(({ service }) => {
      service(HealthService, {
        check: () => {
          calls += 1;
          if (calls === 1) {
            return create(CheckResponseSchema, {
              status: ServingStatus.SERVING,
              service: "jobpulse-api",
              timestamp: timestampFromDate(new Date("2026-12-30T20:00:00Z")),
            });
          }
          throw new ConnectError("connection reset", Code.Unavailable);
        },
      });
    });

    const user = userEvent.setup();
    render(<App transport={flakyTransport} />);

    expect(await screen.findByText(/connected/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /recheck/i }));

    expect(await screen.findByText(/api unavailable/i)).toBeInTheDocument();
    expect(screen.getByText(/connection reset/i)).toBeInTheDocument();
  });
});
