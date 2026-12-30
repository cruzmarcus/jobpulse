import { create } from "@bufbuild/protobuf";
import { timestampFromDate } from "@bufbuild/protobuf/wkt";
import { Code, ConnectError, createRouterTransport } from "@connectrpc/connect";
import { render, screen } from "@testing-library/react";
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
});
